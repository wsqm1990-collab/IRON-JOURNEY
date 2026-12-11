// Swordbell server, on Cloudflare Workers.
//
// The app's AI coach talks to Claude through here when the person has no Anthropic key of their own:
// Swordbell Pro subscribers (checked with RevenueCat) and the family (familia.js or the FAMILIA secret).
// The owner's Anthropic key never leaves the server. Every answer is metered, and each person has a
// monthly limit in dollars, so a subscriber always costs less than they pay.
//
//   GET  /v1/status     who this phone is (Pro, family, owner) and how much of this month is used
//   POST /v1/messages   the coach: the same streaming answer as the Claude API
//
// A phone identifies itself with the random code it made on its first start (x-swordbell-device).
// Nothing the person writes is stored here: only the month's spending per phone (as a hash of its code).

import FAMILIA from './familia.js';

export const VERSAO = 1;
export const MODELOS = { quick: 'claude-haiku-5-5', default: 'claude-sonnet-5-5', complex: 'claude-sonnet-5-5' };
export const MAX_TOKENS = { quick: 2000, default: 4000, complex: 16000 };
/* Dollars per million tokens, from platform.claude.com/docs/en/about-claude/pricing (December 2026).
   cw: writing to the prompt cache, cr: reading from it. Haiku 5.5 costs more above 100,000 prompt tokens. */
export const PRECOS = {
  'claude-haiku-5-5': { in: 0.10, out: 0.50, cw: 0.125, cr: 0.01, acima: 100000, longo: { in: 0.50, out: 2.50, cw: 0.625, cr: 0.05 } },
  'claude-sonnet-5-5': { in: 2, out: 10, cw: 2.50, cr: 0.10 },
};
const ANTHROPIC = 'https://api.anthropic.com/v1/messages';
const REVENUECAT = 'https://api.revenuecat.com/v1/subscribers/';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const MAX_CORPO = 8 * 1024 * 1024; /* the form check sends a few photos */
const MAX_IMAGENS = 16;
const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, POST, OPTIONS',
  'access-control-allow-headers': 'content-type, x-swordbell-device',
  'access-control-max-age': '86400',
};

const json = (status, obj, extra) => new Response(JSON.stringify(obj), {
  status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...CORS, ...(extra || {}) },
});
const erro = (status, type, message, mais) => json(status, { error: { type, message: message || type, ...(mais || {}) } });

export async function sha256(s) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join('');
}
export const mesDe = (d = new Date()) => d.toISOString().slice(0, 7); /* months in UTC */
export const renovaEm = (d = new Date()) => new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1)).toISOString();

/* ---------- who is this phone ---------- */
/* the FAMILIA secret: codes separated by commas, spaces or lines; "dono:CODE" marks the owner */
function familiaSecreta(env, id) {
  for (const item of String(env.FAMILIA || '').toLowerCase().split(/[\s,;]+/)) {
    if (!item) continue;
    const [a, b] = item.includes(':') ? item.split(':', 2) : ['familia', item];
    if (b === id) return a === 'dono' ? 'dono' : 'familia';
  }
  return null;
}
function papelDaFamilia(env, id, hash) {
  const f = FAMILIA.find(x => x && x.h === hash);
  if (f) return f.papel === 'dono' ? 'dono' : 'familia';
  return familiaSecreta(env, id);
}

/* RevenueCat answers are kept a few minutes: in this copy of the server (memory) and, when they say
   "Pro", in KV for the other copies. A "no" is never written to KV, so strangers can't use up its writes. */
const assinaturas = new Map();
export async function assinante(env, id, hash, novo) {
  if (!env.REVENUECAT_SECRET_KEY) return false;
  const agora = Date.now(), m = assinaturas.get(hash);
  if (!novo && m && m.ate > agora) return m.pro;
  if (!novo && env.USO) {
    const k = await env.USO.get('e:' + hash, 'json').catch(() => null);
    if (k && k.ate > agora) { assinaturas.set(hash, k); return k.pro; }
  }
  let pro = false, valido = 10 * 60000;
  try {
    const r = await fetch(REVENUECAT + encodeURIComponent(id), { headers: { authorization: 'Bearer ' + env.REVENUECAT_SECRET_KEY, accept: 'application/json' } });
    if (!r.ok) throw new Error('RevenueCat ' + r.status);
    const j = await r.json();
    const ent = j && j.subscriber && j.subscriber.entitlements && j.subscriber.entitlements[env.ENTITLEMENT || 'pro'];
    if (ent) {
      const fim = ent.expires_date ? Date.parse(ent.expires_date) : Infinity;
      const graca = ent.grace_period_expires_date ? Date.parse(ent.grace_period_expires_date) : 0;
      pro = fim > agora || graca > agora;
      if (pro && Number.isFinite(fim)) valido = Math.min(valido, Math.max(60000, Math.max(fim, graca) - agora));
    }
  } catch (e) {
    console.log('revenuecat: ' + (e && e.message));
    return m ? m.pro : false; /* RevenueCat unreachable: keep what this copy knew */
  }
  const v = { pro, ate: agora + valido };
  assinaturas.set(hash, v);
  if (assinaturas.size > 20000) assinaturas.clear();
  if (pro && env.USO) await env.USO.put('e:' + hash, JSON.stringify(v), { expirationTtl: Math.max(60, Math.round(valido / 1000)) }).catch(() => {});
  return pro;
}
export async function quem(env, id, hash, { rc = true, novo = false } = {}) {
  const f = papelDaFamilia(env, id, hash);
  if (f) return f;
  if (rc && await assinante(env, id, hash, novo)) return 'assinante';
  return null;
}

/* ---------- the month's spending, per phone ---------- */
export const limiteDe = (env, papel) => Number(
  papel === 'dono' ? env.LIMITE_DONO_USD || 50 : papel === 'familia' ? env.LIMITE_FAMILIA_USD || 20 : env.LIMITE_ASSINANTE_USD || 1.5);
export async function usoDoMes(env, hash) {
  if (!env.USO) return { usd: 0, n: 0 };
  return (await env.USO.get(`m:${hash}:${mesDe()}`, 'json').catch(() => null)) || { usd: 0, n: 0 };
}
export async function somarUso(env, hash, usd) {
  if (!env.USO || !(usd > 0)) return;
  const k = `m:${hash}:${mesDe()}`;
  const u = (await env.USO.get(k, 'json').catch(() => null)) || { usd: 0, n: 0 };
  u.usd = Math.round((u.usd + usd) * 1e6) / 1e6;
  u.n += 1;
  await env.USO.put(k, JSON.stringify(u), { expirationTtl: 70 * 86400 });
}
export function custo(model, u) {
  const p = PRECOS[model];
  if (!p || !u) return 0;
  const inp = u.input_tokens || 0, cw = u.cache_creation_input_tokens || 0, cr = u.cache_read_input_tokens || 0, out = u.output_tokens || 0;
  const r = p.acima && inp + cw + cr > p.acima ? p.longo : p;
  return (inp * r.in + cw * r.cw + cr * r.cr + out * r.out) / 1e6;
}

/* too many questions in a minute from one phone (kept by this copy of the server) */
const ritmo = new Map();
export function rapidoDemais(chave, max) {
  const agora = Date.now(), l = (ritmo.get(chave) || []).filter(x => agora - x < 60000);
  l.push(agora);
  ritmo.set(chave, l);
  if (ritmo.size > 20000) ritmo.clear();
  return l.length > max;
}

/* ---------- what goes to Claude: only these fields, with the server's model and limits ---------- */
export function montarPedido(b) {
  const tier = Object.prototype.hasOwnProperty.call(MODELOS, b && b.tier) ? b.tier : 'default';
  const model = MODELOS[tier];
  const max_tokens = Math.max(1, Math.min(MAX_TOKENS[tier], Math.round(Number(b && b.max_tokens) || MAX_TOKENS[tier])));
  if (!b || !Array.isArray(b.messages) || !b.messages.length || b.messages.length > 100) throw new Error('messages');
  let imagens = 0;
  const messages = b.messages.map(m => {
    if (!m || (m.role !== 'user' && m.role !== 'assistant')) throw new Error('role');
    if (typeof m.content === 'string') return { role: m.role, content: m.content };
    if (!Array.isArray(m.content) || !m.content.length || m.content.length > 40) throw new Error('content');
    return {
      role: m.role,
      content: m.content.map(c => {
        if (c && c.type === 'text' && typeof c.text === 'string') return { type: 'text', text: c.text };
        if (c && c.type === 'image' && c.source && c.source.type === 'base64' && typeof c.source.data === 'string'
          && /^image\/(jpeg|png|webp|gif)$/.test(c.source.media_type)) {
          if (++imagens > MAX_IMAGENS) throw new Error('images');
          return { type: 'image', source: { type: 'base64', media_type: c.source.media_type, data: c.source.data } };
        }
        throw new Error('block');
      }),
    };
  });
  const pedido = { model, max_tokens, stream: true, messages };
  if (typeof b.system === 'string' && b.system) pedido.system = b.system;
  return pedido;
}

/* Passes Claude's answer to the phone as it arrives, and reads the token counts on the way.
   Only the two events that carry them are parsed, which keeps the server's work small. */
export function medir(corpo, aoFim) {
  const reader = corpo.getReader(), dec = new TextDecoder();
  let buf = '', fechado = false;
  const uso = {};
  const fim = () => { if (!fechado) { fechado = true; aoFim(uso); } };
  const olhar = bytes => {
    buf += dec.decode(bytes, { stream: true }).replace(/\r/g, '');
    let i;
    while ((i = buf.indexOf('\n\n')) >= 0) {
      const bloco = buf.slice(0, i);
      buf = buf.slice(i + 2);
      if (!bloco.includes('message_start') && !bloco.includes('message_delta')) continue;
      const linha = bloco.split('\n').find(l => l.startsWith('data:'));
      if (!linha) continue;
      try {
        const ev = JSON.parse(linha.slice(5));
        const u = ev.type === 'message_start' ? ev.message && ev.message.usage : ev.type === 'message_delta' ? ev.usage : null;
        if (u) for (const [k, v] of Object.entries(u)) if (typeof v === 'number') uso[k] = Math.max(uso[k] || 0, v);
      } catch { /* not JSON */ }
    }
    if (buf.length > 1e6) buf = buf.slice(-1e5);
  };
  return new ReadableStream({
    async pull(ctrl) {
      try {
        const { value, done } = await reader.read();
        if (done) { fim(); ctrl.close(); return; }
        olhar(value);
        ctrl.enqueue(value);
      } catch (e) { fim(); ctrl.error(e); }
    },
    cancel(motivo) { fim(); return reader.cancel(motivo).catch(() => {}); },
  });
}

/* Claude's errors, said the way the app understands them. The owner's account problems (no credit,
   spend limit, bad key) get their own types: the app tells the owner, and tells others "busy". */
async function erroDoClaude(r) {
  let msg = '';
  try { const j = await r.json(); msg = (j && j.error && j.error.message) || ''; } catch { /* no body */ }
  console.log('anthropic ' + r.status + ': ' + msg.slice(0, 200));
  if (/credit balance|billing|purchase credits/i.test(msg)) return erro(503, 'no_credit', 'the server\'s Anthropic account is out of credit');
  if (/spend limit|usage limit|reached your specified/i.test(msg)) return erro(503, 'server_limit', 'the server reached its monthly spend limit');
  if (r.status === 401 || r.status === 403) return erro(503, 'server_key', 'the server\'s Anthropic key was not accepted');
  if (r.status === 413) return erro(413, 'prompt_too_large');
  if (r.status === 429 || r.status === 529 || r.status >= 500) return erro(503, 'busy');
  return erro(400, 'refused', msg.slice(0, 300));
}

/* ---------- the two addresses ---------- */
const lerAparelho = req => (req.headers.get('x-swordbell-device') || '').trim().toLowerCase();

async function status(req, env, url) {
  const id = lerAparelho(req);
  if (!UUID.test(id)) return erro(400, 'no_device', 'this phone sent no valid code');
  const hash = await sha256(id);
  const novo = url.searchParams.get('novo') === '1' && !rapidoDemais('s:' + hash, 6);
  const papel = await quem(env, id, hash, { rc: url.searchParams.get('rc') === '1' || novo, novo });
  const corpo = { pro: !!papel, papel: papel || null, renova: renovaEm(), servidor: VERSAO, ia: !!env.ANTHROPIC_API_KEY };
  if (papel) {
    const u = await usoDoMes(env, hash), lim = limiteDe(env, papel);
    corpo.uso = Math.min(100, Math.round((u.usd / lim) * 100));
    if (papel === 'dono') { corpo.usd = u.usd; corpo.limite = lim; }
  }
  return json(200, corpo);
}

async function mensagens(req, env, ctx) {
  const id = lerAparelho(req);
  if (!UUID.test(id)) return erro(400, 'no_device', 'this phone sent no valid code');
  if (Number(req.headers.get('content-length') || 0) > MAX_CORPO) return erro(413, 'prompt_too_large');
  const hash = await sha256(id);
  const papel = await quem(env, id, hash);
  if (!papel) return erro(402, 'not_pro', 'the AI coach is part of Swordbell Pro');
  if (!env.ANTHROPIC_API_KEY) return erro(503, 'server_key', 'the server has no Anthropic key yet');
  if (rapidoDemais('m:' + hash, Number(env.POR_MINUTO || 15))) return erro(429, 'rate_limited');
  const usado = await usoDoMes(env, hash), lim = limiteDe(env, papel);
  if (usado.usd >= lim) return erro(429, 'pro_limit', 'this month\'s AI coach is used up', { renova: renovaEm() });
  let pedido;
  try {
    const txt = await req.text();
    if (txt.length > MAX_CORPO) return erro(413, 'prompt_too_large');
    pedido = montarPedido(JSON.parse(txt));
  } catch (e) { return erro(400, 'bad_request', 'the request was not understood (' + ((e && e.message) || 'json') + ')'); }
  let r;
  try {
    r = await fetch(ANTHROPIC, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify(pedido),
    });
  } catch { return erro(503, 'busy'); }
  if (!r.ok || !r.body) return erroDoClaude(r);
  /* the spending is written when the answer ends (or the phone stops reading it) */
  let terminou;
  const pronto = new Promise(res => { terminou = res; });
  ctx.waitUntil(pronto.then(uso => somarUso(env, hash, custo(pedido.model, uso))).catch(e => console.log('usage: ' + (e && e.message))));
  return new Response(medir(r.body, terminou), {
    status: 200, headers: { 'content-type': 'text/event-stream; charset=utf-8', 'cache-control': 'no-cache', ...CORS },
  });
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    try {
      if (url.pathname === '/' || url.pathname === '/v1' || url.pathname === '/v1/') return json(200, { ok: true, app: 'swordbell', servidor: VERSAO, ia: !!env.ANTHROPIC_API_KEY });
      if (url.pathname === '/v1/status' && req.method === 'GET') return await status(req, env, url);
      if (url.pathname === '/v1/messages' && req.method === 'POST') return await mensagens(req, env, ctx);
      return erro(404, 'not_found');
    } catch (e) {
      console.log('error: ' + ((e && e.stack) || e));
      return erro(500, 'busy');
    }
  },
};

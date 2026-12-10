// Tests for the Swordbell server, with a fake Claude API, a fake RevenueCat and a fake KV.
// Run: node server/test.mjs   (Node 22; no packages needed)
import assert from 'node:assert/strict';
import worker, { sha256, montarPedido, custo, renovaEm, MODELOS } from './worker.js';
import FAMILIA from './familia.js';

let falhas = 0, ok = 0;
async function caso(nome, fn) {
  try { await fn(); ok++; console.log('ok   ' + nome); }
  catch (e) { falhas++; console.log('FAIL ' + nome + '\n     ' + ((e && e.stack) || e).split('\n').slice(0, 4).join('\n     ')); }
}

/* ---------- fakes ---------- */
function kv() {
  const m = new Map();
  return {
    m, writes: 0,
    async get(k, tipo) { const v = m.get(k); return v == null ? null : tipo === 'json' ? JSON.parse(v) : v; },
    async put(k, v, o) { this.writes++; m.set(k, String(v)); this.ttl = o && o.expirationTtl; },
  };
}
const enc = new TextEncoder();
function sse(texto, uso) {
  const ev = [
    { type: 'message_start', message: { id: 'm', type: 'message', role: 'assistant', content: [], usage: { input_tokens: uso.in, cache_read_input_tokens: uso.cr || 0, cache_creation_input_tokens: 0, output_tokens: 1 } } },
    { type: 'content_block_start', index: 0, content_block: { type: 'text', text: '' } },
  ];
  for (let i = 0; i < texto.length; i += 7) ev.push({ type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text: texto.slice(i, i + 7) } });
  ev.push({ type: 'content_block_stop', index: 0 }, { type: 'message_delta', delta: { stop_reason: 'end_turn' }, usage: { output_tokens: uso.out } }, { type: 'message_stop' });
  return ev.map(e => `event: ${e.type}\ndata: ${JSON.stringify(e)}\n\n`).join('');
}
/* a body that arrives in small pieces, like the real network */
function pedacos(s, n = 37) {
  const b = enc.encode(s);
  let i = 0;
  return new ReadableStream({ pull(c) { if (i >= b.length) { c.close(); return; } c.enqueue(b.slice(i, i + n)); i += n; } });
}
const rede = { anthropic: null, rc: {}, chamadas: [] };
globalThis.fetch = async (url, o = {}) => {
  url = String(url);
  rede.chamadas.push({ url, o });
  if (url.startsWith('https://api.anthropic.com/')) return rede.anthropic(JSON.parse(o.body), o);
  if (url.startsWith('https://api.revenuecat.com/v1/subscribers/')) {
    const id = decodeURIComponent(url.split('/').pop());
    const ent = rede.rc[id];
    return new Response(JSON.stringify({ subscriber: { entitlements: ent ? { pro: ent } : {} } }), { status: 200, headers: { 'content-type': 'application/json' } });
  }
  throw new Error('unexpected fetch ' + url);
};
function ambiente(mais) {
  return { USO: kv(), ANTHROPIC_API_KEY: 'sk-ant-test', LIMITE_ASSINANTE_USD: '1.50', LIMITE_FAMILIA_USD: '20', LIMITE_DONO_USD: '50', POR_MINUTO: '15', ENTITLEMENT: 'pro', ...(mais || {}) };
}
function contexto() { const ps = []; return { ps, waitUntil(p) { ps.push(p); }, async fim() { await Promise.all(ps); } }; }
const codigo = () => crypto.randomUUID();
const chamar = (env, ctx, caminho, { metodo = 'GET', aparelho, corpo, cabecalhos } = {}) => worker.fetch(new Request('https://swordbell-api.test' + caminho, {
  method: metodo,
  headers: { ...(aparelho ? { 'x-swordbell-device': aparelho } : {}), ...(corpo ? { 'content-type': 'application/json' } : {}), ...(cabecalhos || {}) },
  body: corpo ? JSON.stringify(corpo) : undefined,
}), env, ctx);
const textoDe = sse => sse.split('\n').filter(l => l.startsWith('data:')).map(l => JSON.parse(l.slice(5))).filter(e => e.type === 'content_block_delta').map(e => e.delta.text).join('');
const pergunta = (extra) => ({ tier: 'default', messages: [{ role: 'user', content: 'How do I squat?' }], ...(extra || {}) });

/* ---------- pieces ---------- */
await caso('sha256 and the renewal date', async () => {
  assert.equal(await sha256('abc'), 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  assert.equal(renovaEm(new Date('2026-12-10T12:00:00Z')), '2027-01-01T00:00:00.000Z');
});
await caso('the request keeps only what Claude needs, with the server\'s model and limits', async () => {
  const p = montarPedido({ tier: 'complex', model: 'claude-opus-5-5', max_tokens: 999999, tools: [{ name: 'x' }], system: 'be kind', messages: [{ role: 'user', content: 'hi', extra: 1 }] });
  assert.deepEqual(p, { model: MODELOS.complex, max_tokens: 16000, stream: true, messages: [{ role: 'user', content: 'hi' }], system: 'be kind' });
  assert.equal(montarPedido({ tier: 'nope', messages: [{ role: 'user', content: 'x' }] }).model, MODELOS.default);
  assert.equal(montarPedido({ tier: 'quick', max_tokens: 10, messages: [{ role: 'user', content: 'x' }] }).max_tokens, 10);
  const img = { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: 'AAAA' } };
  assert.equal(montarPedido({ messages: [{ role: 'user', content: [img, { type: 'text', text: 'form?' }] }] }).messages[0].content.length, 2);
  assert.throws(() => montarPedido({ messages: [{ role: 'system', content: 'x' }] }));
  assert.throws(() => montarPedido({ messages: [{ role: 'user', content: [{ type: 'tool_use', id: 'a', name: 'b', input: {} }] }] }));
  assert.throws(() => montarPedido({ messages: [{ role: 'user', content: Array(17).fill(img) }] }));
  assert.throws(() => montarPedido({ messages: [] }));
});
await caso('the cost of an answer, in dollars', async () => {
  assert.equal(custo('claude-sonnet-5-5', { input_tokens: 1000, output_tokens: 500 }), 0.007);
  assert.equal(Math.round(custo('claude-haiku-5-5', { input_tokens: 2000, output_tokens: 1000 }) * 1e6), 700);
  assert.equal(Math.round(custo('claude-haiku-5-5', { input_tokens: 150000, output_tokens: 1000 }) * 1e6), 77500); /* above 100k: the higher prices */
  assert.equal(custo('claude-sonnet-5-5', { input_tokens: 100, cache_read_input_tokens: 10000, output_tokens: 0 }), 0.0012);
});

/* ---------- the server ---------- */
await caso('answers the preflight and the health check', async () => {
  const env = ambiente(), ctx = contexto();
  let r = await worker.fetch(new Request('https://x.test/v1/messages', { method: 'OPTIONS' }), env, ctx);
  assert.equal(r.status, 204);
  assert.match(r.headers.get('access-control-allow-headers'), /x-swordbell-device/);
  r = await chamar(env, ctx, '/');
  assert.equal((await r.json()).ok, true);
  r = await chamar(env, ctx, '/nada');
  assert.equal(r.status, 404);
});
await caso('status: a phone with no valid code is refused; a stranger is not Pro', async () => {
  const env = ambiente(), ctx = contexto();
  let r = await chamar(env, ctx, '/v1/status');
  assert.equal(r.status, 400);
  r = await chamar(env, ctx, '/v1/status', { aparelho: 'not-a-code' });
  assert.equal(r.status, 400);
  r = await chamar(env, ctx, '/v1/status', { aparelho: codigo() });
  const j = await r.json();
  assert.equal(r.status, 200);
  assert.equal(j.pro, false);
  assert.equal(j.papel, null);
  assert.equal(env.USO.writes, 0);
});
await caso('status: the owner and the family (secret list and familia.js)', async () => {
  const dono = codigo(), esposa = codigo(), sogro = codigo();
  const env = ambiente({ FAMILIA: `dono:${dono}, ${esposa.toUpperCase()}` }), ctx = contexto();
  let j = await (await chamar(env, ctx, '/v1/status', { aparelho: dono })).json();
  assert.equal(j.papel, 'dono'); assert.equal(j.limite, 50); assert.equal(j.usd, 0);
  j = await (await chamar(env, ctx, '/v1/status', { aparelho: esposa })).json();
  assert.equal(j.papel, 'familia'); assert.equal(j.usd, undefined);
  FAMILIA.push({ h: await sha256(sogro), papel: 'familia' });
  j = await (await chamar(env, ctx, '/v1/status', { aparelho: sogro.toUpperCase() })).json();
  assert.equal(j.papel, 'familia');
  FAMILIA.pop();
});
await caso('the coach: a stranger is told it is part of Pro', async () => {
  const env = ambiente(), ctx = contexto();
  rede.anthropic = () => { throw new Error('should not reach Claude'); };
  const r = await chamar(env, ctx, '/v1/messages', { metodo: 'POST', aparelho: codigo(), corpo: pergunta() });
  assert.equal(r.status, 402);
  assert.equal((await r.json()).error.type, 'not_pro');
});
await caso('the coach: the owner gets the streamed answer and the month\'s spending is written', async () => {
  const dono = codigo(), env = ambiente({ FAMILIA: 'dono:' + dono }), ctx = contexto();
  let enviado = null, cabecalhos = null;
  rede.anthropic = (corpo, o) => { enviado = corpo; cabecalhos = o.headers; return new Response(pedacos(sse('Keep your chest up and push the floor away.', { in: 1200, out: 300 })), { status: 200, headers: { 'content-type': 'text/event-stream' } }); };
  const r = await chamar(env, ctx, '/v1/messages', { metodo: 'POST', aparelho: dono, corpo: pergunta({ tier: 'quick', model: 'claude-opus-5-5', system: 'You are a coach.' }) });
  assert.equal(r.status, 200);
  assert.match(r.headers.get('content-type'), /text\/event-stream/);
  const texto = await r.text();
  assert.equal(textoDe(texto), 'Keep your chest up and push the floor away.');
  assert.match(texto, /message_stop/);
  assert.equal(enviado.model, 'claude-haiku-5-5');
  assert.equal(enviado.system, 'You are a coach.');
  assert.equal(cabecalhos['x-api-key'], 'sk-ant-test');
  await ctx.fim();
  const uso = await env.USO.get(`m:${await sha256(dono)}:${new Date().toISOString().slice(0, 7)}`, 'json');
  assert.equal(uso.n, 1);
  assert.equal(Math.round(uso.usd * 1e6), Math.round(custo('claude-haiku-5-5', { input_tokens: 1200, output_tokens: 300 }) * 1e6));
  const j = await (await chamar(env, ctx, '/v1/status', { aparelho: dono })).json();
  assert.ok(j.usd > 0);
});
await caso('the coach: a subscriber is checked with RevenueCat; an expired one is not Pro', async () => {
  const ativo = codigo(), vencido = codigo(), env = ambiente({ REVENUECAT_SECRET_KEY: 'sk_rc' }), ctx = contexto();
  rede.rc[ativo] = { expires_date: new Date(Date.now() + 30 * 86400000).toISOString() };
  rede.rc[vencido] = { expires_date: new Date(Date.now() - 86400000).toISOString() };
  rede.anthropic = () => new Response(pedacos(sse('Fine.', { in: 10, out: 2 })), { status: 200 });
  let r = await chamar(env, ctx, '/v1/messages', { metodo: 'POST', aparelho: ativo, corpo: pergunta() });
  assert.equal(r.status, 200); await r.text();
  r = await chamar(env, ctx, '/v1/messages', { metodo: 'POST', aparelho: vencido, corpo: pergunta() });
  assert.equal(r.status, 402); await r.text();
  const rc = rede.chamadas.filter(c => c.url.includes('revenuecat'));
  assert.equal(rc[0].o.headers.authorization, 'Bearer sk_rc');
  /* the "yes" is kept in KV for other copies of the server; the "no" isn't */
  assert.ok(await env.USO.get('e:' + await sha256(ativo), 'json'));
  assert.equal(await env.USO.get('e:' + await sha256(vencido), 'json'), null);
  /* status only asks RevenueCat when the app says it can buy (rc=1) or wants a fresh answer */
  const antes = rede.chamadas.length, outro = codigo();
  let j = await (await chamar(env, ctx, '/v1/status', { aparelho: outro })).json();
  assert.equal(j.pro, false); assert.equal(rede.chamadas.length, antes);
  rede.rc[outro] = { expires_date: null }; /* lifetime */
  j = await (await chamar(env, ctx, '/v1/status?rc=1', { aparelho: outro })).json();
  assert.equal(j.papel, 'assinante'); assert.equal(typeof j.uso, 'number');
  await ctx.fim();
});
await caso('the coach: a subscriber who used the month is told when it comes back', async () => {
  const id = codigo(), env = ambiente({ REVENUECAT_SECRET_KEY: 'sk_rc' }), ctx = contexto();
  rede.rc[id] = { expires_date: new Date(Date.now() + 86400000).toISOString() };
  await env.USO.put(`m:${await sha256(id)}:${new Date().toISOString().slice(0, 7)}`, JSON.stringify({ usd: 1.51, n: 80 }));
  rede.anthropic = () => { throw new Error('should not reach Claude'); };
  const r = await chamar(env, ctx, '/v1/messages', { metodo: 'POST', aparelho: id, corpo: pergunta() });
  assert.equal(r.status, 429);
  const j = await r.json();
  assert.equal(j.error.type, 'pro_limit');
  assert.equal(j.error.renova, renovaEm());
  const st = await (await chamar(env, ctx, '/v1/status?rc=1', { aparelho: id })).json();
  assert.equal(st.uso, 100);
});
await caso('the coach: Claude\'s errors become the app\'s', async () => {
  const dono = codigo(), env = ambiente({ FAMILIA: 'dono:' + dono }), ctx = contexto();
  const casos = [
    [400, 'Your credit balance is too low to access the Anthropic API. Please go to Plans & Billing to upgrade or purchase credits.', 503, 'no_credit'],
    [400, 'You have reached your specified workspace API usage limits.', 503, 'server_limit'],
    [401, 'invalid x-api-key', 503, 'server_key'],
    [529, 'Overloaded', 503, 'busy'],
    [413, 'Request too large', 413, 'prompt_too_large'],
    [400, 'messages: roles must alternate', 400, 'refused'],
  ];
  for (const [st, msg, esperado, tipo] of casos) {
    rede.anthropic = () => new Response(JSON.stringify({ type: 'error', error: { type: 'x', message: msg } }), { status: st });
    const r = await chamar(env, ctx, '/v1/messages', { metodo: 'POST', aparelho: dono, corpo: pergunta() });
    assert.equal(r.status, esperado, msg);
    assert.equal((await r.json()).error.type, tipo, msg);
  }
  const semChave = ambiente({ FAMILIA: 'dono:' + dono, ANTHROPIC_API_KEY: '' });
  const r = await chamar(semChave, ctx, '/v1/messages', { metodo: 'POST', aparelho: dono, corpo: pergunta() });
  assert.equal((await r.json()).error.type, 'server_key');
});
await caso('the coach: a broken request, too many images and too many questions a minute', async () => {
  const dono = codigo(), env = ambiente({ FAMILIA: 'dono:' + dono, POR_MINUTO: '3' }), ctx = contexto();
  rede.anthropic = () => new Response(pedacos(sse('ok', { in: 5, out: 1 })), { status: 200 });
  let r = await worker.fetch(new Request('https://x.test/v1/messages', { method: 'POST', headers: { 'x-swordbell-device': dono }, body: '{not json' }), env, ctx);
  assert.equal(r.status, 400); assert.equal((await r.json()).error.type, 'bad_request');
  const img = { type: 'image', source: { type: 'base64', media_type: 'image/png', data: 'AA' } };
  r = await chamar(env, ctx, '/v1/messages', { metodo: 'POST', aparelho: dono, corpo: { messages: [{ role: 'user', content: Array(17).fill(img) }] } });
  assert.equal(r.status, 400);
  r = await chamar(env, ctx, '/v1/messages', { metodo: 'POST', aparelho: dono, corpo: pergunta() });
  assert.equal(r.status, 200); await r.text(); /* the third question this minute is fine (limit 3) */
  r = await chamar(env, ctx, '/v1/messages', { metodo: 'POST', aparelho: dono, corpo: pergunta() });
  assert.equal(r.status, 429); assert.equal((await r.json()).error.type, 'rate_limited');
  r = await chamar(env, ctx, '/v1/messages', { metodo: 'POST', aparelho: dono, corpo: pergunta(), cabecalhos: { 'content-length': String(9 * 1024 * 1024) } }).catch(() => null);
  if (r) assert.ok(r.status === 413 || r.status === 429);
});
await caso('the coach: when the phone stops reading, what was used is still counted', async () => {
  const dono = codigo(), env = ambiente({ FAMILIA: 'dono:' + dono }), ctx = contexto();
  rede.anthropic = () => new Response(pedacos(sse('A long answer that the person stops reading halfway through. '.repeat(20), { in: 3000, out: 800 }), 50), { status: 200 });
  const r = await chamar(env, ctx, '/v1/messages', { metodo: 'POST', aparelho: dono, corpo: pergunta() });
  const leitor = r.body.getReader();
  await leitor.read(); await leitor.read(); await leitor.read(); await leitor.read(); await leitor.read();
  await leitor.cancel();
  await ctx.fim();
  const uso = await env.USO.get(`m:${await sha256(dono)}:${new Date().toISOString().slice(0, 7)}`, 'json');
  assert.equal(uso.n, 1);
  assert.ok(uso.usd >= custo('claude-sonnet-5-5', { input_tokens: 3000, output_tokens: 1 }));
});

console.log(`\n${ok} passed, ${falhas} failed`);
process.exit(falhas ? 1 : 0);

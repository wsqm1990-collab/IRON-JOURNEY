/* ---------- Swordbell Pro ----------
   Without an Anthropic key of their own, Pro subscribers and the family use the AI coach through the
   Swordbell server (server/worker.js): it holds the owner's key, checks who is Pro and keeps a monthly
   limit per subscriber. Subscriptions are bought in the Play Store and App Store builds, through RevenueCat.
   The phone is known only by a random code it makes on its first start. Everything without AI stays free.
   Settings live in config/app.json (the server's address and RevenueCat's public keys). */
const CFG = window.IJ_CFG || {};
const API = () => String(CFG.api || '').trim().replace(/\/+$/, '');
const ENT = () => CFG.entitlement || 'pro';
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
function novoUUID() {
  const b = new Uint8Array(16);
  crypto.getRandomValues(b);
  b[6] = (b[6] & 0x0f) | 0x40; b[8] = (b[8] & 0x3f) | 0x80;
  const h = Array.from(b, x => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}
/* this phone's code: also RevenueCat's customer id, so a subscription follows the code (and a restored backup) */
const APARELHO = {
  get id() {
    let v = LS.get('ij_device');
    if (typeof v !== 'string' || !UUID_RE.test(v)) { v = novoUUID(); LS.set('ij_device', v); }
    return v;
  },
};
/* the month turns in UTC on the server: say that day, not the evening before in Brazil */
const dataRenova = iso => { try { return new Date(iso).toLocaleDateString(LOC(), { day: 'numeric', month: 'long', timeZone: 'UTC' }); } catch { return ''; } };

Object.assign(STR, {
  pro_name: ['Swordbell Pro', 'Swordbell Pro', 'Swordbell Pro'],
  pro_lead: ['Your AI personal trainer, in your pocket.', 'O seu personal de IA, no bolso.', 'Tu entrenador personal de IA, en el bolsillo.'],
  pro_b1: ['Ask mid-set: technique, setting up the machine, pain, a weight too heavy or too light.', 'Pergunte no meio da série: técnica, ajuste do aparelho, dor, peso pesado ou leve demais.', 'Pregunta en plena serie: técnica, ajuste de la máquina, dolor, un peso muy pesado o muy ligero.'],
  pro_b2: ['Form check from a video of your set.', 'Análise da sua execução por vídeo.', 'Análisis de tu técnica con un vídeo de tu serie.'],
  pro_b3: ['A plan tailored by AI, changed whenever you ask in your own words.', 'Plano feito sob medida pela IA, que muda quando você pede com as suas palavras.', 'Un plan a tu medida hecho por IA, que cambia cuando lo pides con tus palabras.'],
  pro_b4: ['Step-by-step lessons for every exercise and a full reading of your assessments.', 'Aulas passo a passo de cada exercício e a leitura completa das suas avaliações.', 'Lecciones paso a paso de cada ejercicio y la lectura completa de tus evaluaciones.'],
  pro_free_stays: ['Everything else stays free: plan, workouts, cardio, voice and the journey.', 'Todo o resto continua grátis: plano, treinos, cardio, voz e a jornada.', 'Todo lo demás sigue gratis: plan, entrenamientos, cardio, voz y la jornada.'],
  pro_see: ['See Swordbell Pro', 'Conhecer o Pro', 'Conocer Pro'],
  pro_details: ['Swordbell Pro details', 'Detalhes do Swordbell Pro', 'Detalles de Swordbell Pro'],
  pro_have_assinante: ['You have Swordbell Pro.', 'Você tem o Swordbell Pro.', 'Tienes Swordbell Pro.'],
  pro_have_familia: ['Swordbell Pro, family access.', 'Swordbell Pro da família.', 'Swordbell Pro de la familia.'],
  pro_have_dono: ['Swordbell Pro, owner\'s access.', 'Swordbell Pro do dono.', 'Swordbell Pro del dueño.'],
  pro_use: ['This month\'s AI coach: {p}% used · renews on {d}', 'Treinador de IA deste mês: {p}% usado · renova em {d}', 'Entrenador de IA de este mes: {p}% usado · se renueva el {d}'],
  pro_use_owner: ['The server spent US$ {usd} on your phone this month (limit US$ {lim}).', 'O servidor gastou US$ {usd} com o seu celular neste mês (limite de US$ {lim}).', 'El servidor gastó US$ {usd} en tu móvil este mes (límite de US$ {lim}).'],
  pro_manage: ['Manage subscription', 'Gerenciar assinatura', 'Gestionar suscripción'],
  pro_restore: ['Restore purchases', 'Restaurar compras', 'Restaurar compras'],
  pro_soon: ['Swordbell Pro is coming soon.', 'O Swordbell Pro chega em breve.', 'Swordbell Pro llega pronto.'],
  pro_store_only: ['Subscriptions are in the Play Store and App Store versions of Swordbell.', 'As assinaturas ficam nas versões do Swordbell da Play Store e da App Store.', 'Las suscripciones están en las versiones de Swordbell de Play Store y App Store.'],
  pro_loading: ['Loading the plans…', 'Carregando os planos…', 'Cargando los planes…'],
  pro_no_offers: ['Couldn\'t load the plans. Check your internet and try again.', 'Não deu para carregar os planos. Confira a internet e tente de novo.', 'No se pudieron cargar los planes. Revisa tu internet e inténtalo de nuevo.'],
  pro_monthly: ['Monthly', 'Mensal', 'Mensual'], pro_annual: ['Yearly', 'Anual', 'Anual'],
  pro_per_month: ['/month', '/mês', '/mes'], pro_per_year: ['/year', '/ano', '/año'],
  pro_trial_d: ['{n} days free', '{n} dias grátis', '{n} días gratis'], pro_trial_d1: ['1 day free', '1 dia grátis', '1 día gratis'],
  pro_trial_w: ['{n} weeks free', '{n} semanas grátis', '{n} semanas gratis'], pro_trial_w1: ['1 week free', '1 semana grátis', '1 semana gratis'],
  pro_trial_m: ['{n} months free', '{n} meses grátis', '{n} meses gratis'], pro_trial_m1: ['1 month free', '1 mês grátis', '1 mes gratis'],
  pro_then: ['then {p}', 'depois {p}', 'después {p}'],
  pro_fine: ['The subscription renews by itself until you cancel it. Cancel any time, at least 24 hours before the period ends, in the store: Play Store › Payments & subscriptions, or Settings › Apple ID › Subscriptions on the iPhone. It is charged to your store account.',
    'A assinatura renova sozinha até você cancelar. Cancele quando quiser, até 24 horas antes do fim do período, na loja: Play Store › Pagamentos e assinaturas, ou Ajustes › Apple ID › Assinaturas no iPhone. O valor é cobrado na sua conta da loja.',
    'La suscripción se renueva sola hasta que la canceles. Cancélala cuando quieras, al menos 24 horas antes de que termine el período, en la tienda: Play Store › Pagos y suscripciones, o Ajustes › ID de Apple › Suscripciones en el iPhone. Se cobra en tu cuenta de la tienda.'],
  pro_buying: ['Opening the store…', 'Abrindo a loja…', 'Abriendo la tienda…'],
  pro_welcome: ['Welcome to Swordbell Pro! The AI coach is on.', 'Bem-vindo ao Swordbell Pro! O treinador de IA está ligado.', '¡Bienvenido a Swordbell Pro! El entrenador de IA está activo.'],
  pro_wait: ['Payment received. The AI coach turns on in a moment.', 'Pagamento recebido. O treinador de IA liga em instantes.', 'Pago recibido. El entrenador de IA se activa en un momento.'],
  pro_buy_fail: ['The purchase wasn\'t completed. Try again in a moment.', 'A compra não foi concluída. Tente de novo daqui a pouco.', 'La compra no se completó. Inténtalo de nuevo en un momento.'],
  pro_restored: ['Swordbell Pro restored.', 'Swordbell Pro restaurado.', 'Swordbell Pro restaurado.'],
  pro_restore_none: ['No Swordbell Pro subscription was found for this store account.', 'Não encontramos assinatura do Swordbell Pro nesta conta da loja.', 'No encontramos una suscripción a Swordbell Pro en esta cuenta de la tienda.'],
  pro_restore_fail: ['Couldn\'t restore now. Check your internet and try again.', 'Não deu para restaurar agora. Confira a internet e tente de novo.', 'No se pudo restaurar ahora. Revisa tu internet e inténtalo de nuevo.'],
  device_code: ['This phone\'s code', 'Código deste aparelho', 'Código de este móvil'],
  device_code_note: ['Send it to get the family\'s Pro, or when support asks for it.', 'Mande este código para liberar o Pro da família, ou quando o suporte pedir.', 'Envíalo para activar el Pro de la familia, o cuando soporte lo pida.'],
  copy: ['Copy', 'Copiar', 'Copiar'], copied: ['Code copied.', 'Código copiado.', 'Código copiado.'],
  own_key: ['Advanced: use your own Anthropic key', 'Avançado: usar a sua própria chave da Anthropic', 'Avanzado: usar tu propia clave de Anthropic'],
  ai_not_pro: ['The AI coach is part of Swordbell Pro.', 'O treinador de IA faz parte do Swordbell Pro.', 'El entrenador de IA es parte de Swordbell Pro.'],
  ai_pro_limit: ['You\'ve used this month\'s AI coach. It comes back on {d}.', 'Você já usou o treinador de IA deste mês. Ele volta em {d}.', 'Ya usaste el entrenador de IA de este mes. Vuelve el {d}.'],
  ai_srv_credit: ['The server\'s Anthropic account is out of credit. Add credit at platform.claude.com (or turn on auto-reload there).', 'A conta da Anthropic do servidor está sem crédito. Coloque crédito em platform.claude.com (ou ligue a recarga automática lá).', 'La cuenta de Anthropic del servidor no tiene crédito. Añade crédito en platform.claude.com (o activa la recarga automática allí).'],
  ai_srv_limit: ['The server reached the monthly spend limit set at platform.claude.com.', 'O servidor chegou ao limite mensal de gastos definido em platform.claude.com.', 'El servidor llegó al límite mensual de gasto definido en platform.claude.com.'],
  ai_srv_key: ['The server\'s Anthropic key isn\'t working. Check the SWORDBELL_ANTHROPIC_KEY secret on GitHub and run the Server workflow again.', 'A chave da Anthropic do servidor não está funcionando. Confira o segredo SWORDBELL_ANTHROPIC_KEY no GitHub e rode o workflow Server de novo.', 'La clave de Anthropic del servidor no funciona. Revisa el secreto SWORDBELL_ANTHROPIC_KEY en GitHub y vuelve a ejecutar el workflow Server.'],
  owner_title: ['Owner options', 'Opções do dono', 'Opciones del dueño'],
  owner_on: ['Owner options on.', 'Opções do dono ligadas.', 'Opciones del dueño activadas.'],
  owner_taps: ['{n} more taps for the owner options', 'Mais {n} toques para as opções do dono', '{n} toques más para las opciones del dueño'],
  beta_label: ['Get new versions first', 'Receber as novidades primeiro', 'Recibir las novedades primero'],
  beta_note_on: ['This phone gets every new version as soon as it\'s ready. Everyone else gets it only after you release it: ask Claude, or run "Release to everyone" in GitHub › Actions.', 'Este celular recebe cada versão nova assim que fica pronta. Os outros só recebem depois que você liberar: peça ao Claude, ou rode "Release to everyone" no GitHub › Actions.', 'Este móvil recibe cada versión nueva en cuanto está lista. Los demás la reciben solo cuando la liberes: pídeselo a Claude, o ejecuta "Release to everyone" en GitHub › Actions.'],
  beta_note_off: ['This phone gets new versions together with everyone else.', 'Este celular recebe as versões novas junto com todo mundo.', 'Este móvil recibe las versiones nuevas junto con todos.'],
});

/* ---------- who this phone is: the server says, and the phone remembers it ---------- */
const PRO = {
  st: LS.get('ij_pro'),
  busy: null,
  /* 'dono', 'familia', 'assinante' or null. A subscriber not checked for 10 days waits for the next check. */
  get papel() {
    const s = this.st;
    if (!API() || !s || !s.papel) return null;
    if (s.papel === 'assinante' && Date.now() - (s.em || 0) > 10 * 86400000) return null;
    return s.papel;
  },
  get ativo() { return !!this.papel; },
  get dono() { return this.papel === 'dono'; },
  guardar(st) {
    const antes = this.ativo;
    this.st = st;
    LS.set('ij_pro', st);
    if (antes !== this.ativo) aoMudarPro(); else redesenharPro();
  },
  perdeu() { if (this.st && this.st.papel) this.guardar({ ...this.st, papel: null, em: Date.now() }); },
  atualizar(novo) {
    if (!API()) return Promise.resolve(null);
    if (this.busy) return this.busy;
    const q = new URLSearchParams();
    if (novo) q.set('novo', '1');
    if (COMPRA.disponivel || (this.st && this.st.papel === 'assinante')) q.set('rc', '1');
    const qs = q.toString();
    this.busy = (async () => {
      try {
        const r = await fetch(`${API()}/v1/status${qs ? '?' + qs : ''}`, { headers: { 'x-swordbell-device': APARELHO.id }, credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store' });
        if (!r.ok) return null;
        const j = await r.json();
        this.guardar({ papel: j.papel || null, uso: j.uso, renova: j.renova, usd: j.usd, limite: j.limite, ia: j.ia, em: Date.now() });
        return this.st;
      } catch { return null; } finally { this.busy = null; }
    })();
    return this.busy;
  },
};
function aoMudarPro() {
  /* inside Claude (the artifact) the AI comes from there: leave it */
  if (!AI.fn || AI.fn === iaComChave) { AI.fn = CHAVE.get() || PRO.ativo ? iaComChave : null; AI.off = false; }
  render();
  if (S.ajustes) { sheetBody(ajustesHTML()); statusSegundoPlano(); }
  redesenharPro();
}

/* the coach through the Swordbell server: same request and answer as Claude's, minus the model, which the server picks */
async function servidorStream({ system, messages, tier = 'default', signal, onText, maxTokens }) {
  let resp;
  try {
    resp = await fetch(`${API()}/v1/messages`, {
      method: 'POST', signal, credentials: 'omit', referrerPolicy: 'no-referrer',
      headers: { 'content-type': 'application/json', 'x-swordbell-device': APARELHO.id },
      body: JSON.stringify({ tier, ...(maxTokens ? { max_tokens: maxTokens } : {}), ...(system ? { system } : {}), messages }),
    });
  } catch (e) {
    if (e && e.name === 'AbortError') throw erroIA('cancelled');
    throw erroIA(navigator.onLine === false ? 'offline' : 'net');
  }
  if (!resp.ok) {
    let j = null;
    try { j = await resp.json(); } catch { /* no body */ }
    const e = (j && j.error) || {}, tipo = e.type;
    if (tipo === 'not_pro') { PRO.perdeu(); throw erroIA('not_pro'); }
    if (tipo === 'pro_limit') { if (PRO.st) PRO.guardar({ ...PRO.st, uso: 100, renova: e.renova || PRO.st.renova }); throw erroIA('pro_limit', { renova: e.renova }); }
    if (tipo === 'rate_limited') throw erroIA('rate_limited');
    if (tipo === 'prompt_too_large' || resp.status === 413) throw erroIA('prompt_too_large');
    if (tipo === 'no_credit' || tipo === 'server_limit' || tipo === 'server_key') throw erroIA(PRO.dono ? 'srv_' + tipo : 'busy');
    if (tipo === 'refused' || tipo === 'bad_request') throw erroIA('refused', { message: e.message });
    throw erroIA('busy');
  }
  return lerStream(resp, onText);
}

/* ---------- buying: RevenueCat in the store builds ---------- */
const cancelou = e => !!e && (e.userCancelled === true || (e.data && e.data.userCancelled === true) || String(e.code) === '1' || /cancel/i.test(String(e.message || '')));
const proAtivoNa = info => !!(info && info.entitlements && info.entitlements.active && info.entitlements.active[ENT()]);
const COMPRA = {
  pronto: false, pacotes: null, ocupado: false,
  get chave() { const rc = CFG.revenuecat || {}; return String((Nat.ios ? rc.ios : rc.android) || ''); },
  /* only in the Play Store and App Store builds, once RevenueCat is set up */
  get disponivel() {
    try { return Nat.on && !!this.chave && !!API() && (Nat.ios || Nat.loja === 'play') && !!(window.Capacitor && Capacitor.isPluginAvailable && Capacitor.isPluginAvailable('Purchases')); }
    catch { return false; }
  },
  async iniciar() {
    if (this.pronto) return true;
    if (!this.disponivel) return false;
    try { await Nat.call('configure', { apiKey: this.chave, appUserID: APARELHO.id }, 'Purchases'); this.pronto = true; }
    catch (e) { try { console.warn('purchases configure: ' + ((e && (e.message || e.code)) || e)); } catch { /* none */ } }
    return this.pronto;
  },
  async carregar() {
    if (!(await this.iniciar())) { this.pacotes = []; return this.pacotes; }
    try {
      const o = await Nat.call('getOfferings', {}, 'Purchases');
      this.pacotes = (o && o.current && Array.isArray(o.current.availablePackages) && o.current.availablePackages) || [];
    } catch { this.pacotes = []; }
    return this.pacotes;
  },
  async comprar(i) {
    const p = (this.pacotes || [])[i];
    if (!p || this.ocupado) return;
    this.ocupado = true; redesenharPro();
    try {
      const r = await Nat.call('purchasePackage', { aPackage: p }, 'Purchases');
      await confirmarPro(proAtivoNa(r && r.customerInfo), 'pro_welcome');
    } catch (e) {
      if (!cancelou(e)) toast(t('pro_buy_fail'));
    } finally { this.ocupado = false; redesenharPro(); }
  },
  async restaurar() {
    if (this.ocupado) return;
    if (!(await this.iniciar())) { toast(t('pro_store_only')); return; }
    this.ocupado = true; redesenharPro();
    try {
      const r = await Nat.call('restorePurchases', {}, 'Purchases');
      const ativo = proAtivoNa(r && r.customerInfo);
      if (ativo) await confirmarPro(true, 'pro_restored'); else { await PRO.atualizar(true); toast(t(PRO.ativo ? 'pro_restored' : 'pro_restore_none')); }
    } catch { toast(t('pro_restore_fail')); }
    finally { this.ocupado = false; redesenharPro(); }
  },
};
/* after paying: the store already knows; give the server (through RevenueCat) a few seconds to agree */
async function confirmarPro(lojaDisse, msgOk) {
  for (let i = 0; i < 4; i++) {
    await PRO.atualizar(true);
    if (PRO.ativo) { toast(t(msgOk)); return true; }
    if (!lojaDisse) break;
    await new Promise(r => setTimeout(r, 2000));
  }
  if (lojaDisse) toast(t('pro_wait'));
  return false;
}
function gerenciarAssinatura() {
  const url = Nat.ios ? 'https://apps.apple.com/account/subscriptions' : 'https://play.google.com/store/account/subscriptions?package=com.wsqm1990.ironjourney';
  if (Nat.on) Nat.safe('openApp', Nat.ios ? { url } : { url, pkg: 'com.android.vending', preferUrl: true }); else window.open(url, '_blank', 'noopener');
}

/* ---------- the Pro page ---------- */
function rotuloPacote(p) {
  const tipo = String(p.packageType || p.identifier || '').toUpperCase();
  if (tipo.includes('ANNUAL')) return { nome: t('pro_annual'), por: t('pro_per_year') };
  if (tipo.includes('MONTHLY')) return { nome: t('pro_monthly'), por: t('pro_per_month') };
  return { nome: (p.product && p.product.title) || p.identifier || '', por: '' };
}
function testeGratis(ip) {
  if (!ip || Number(ip.price) !== 0) return '';
  const n = Number(ip.periodNumberOfUnits) || 0, u = String(ip.periodUnit || '').toUpperCase();
  if (!n) return '';
  const k = u.startsWith('DAY') ? 'd' : u.startsWith('WEEK') ? 'w' : u.startsWith('MONTH') ? 'm' : '';
  return k ? t(n === 1 ? `pro_trial_${k}1` : `pro_trial_${k}`, { n }) : '';
}
function pacoteHTML(p, i) {
  const r = rotuloPacote(p), preco = ((p.product && p.product.priceString) || '') + r.por, gratis = testeGratis(p.product && p.product.introPrice);
  return `<button class="pro-plano${gratis ? ' destaque' : ''}" data-a="proComprar" data-i="${i}"${COMPRA.ocupado ? ' disabled' : ''}>
    <span class="pro-plano-nome">${esc(r.nome)}</span>
    ${gratis ? `<span class="pro-plano-gratis">${esc(gratis)}</span><span class="pro-plano-preco small">${esc(t('pro_then', { p: preco }))}</span>` : `<span class="pro-plano-preco">${esc(preco)}</span>`}
  </button>`;
}
function usoHTML() {
  const s = PRO.st;
  if (!PRO.ativo || !s || typeof s.uso !== 'number') return '';
  const p = Math.max(0, Math.min(100, s.uso));
  return `<div class="pro-uso" role="img" aria-label="${esc(t('pro_use', { p, d: dataRenova(s.renova) }))}"><i style="width:${p}%"></i></div>
    <p class="xs muted">${esc(t('pro_use', { p, d: dataRenova(s.renova) }))}</p>
    ${PRO.dono && s.usd != null ? `<p class="xs muted">${esc(t('pro_use_owner', { usd: Number(s.usd).toFixed(2), lim: Number(s.limite || 0).toFixed(0) }))}</p>` : ''}`;
}
function proHTML() {
  const papel = PRO.papel;
  let acao = '';
  if (papel) {
    acao = `<div class="note ok stack" style="gap:6px"><b>✓ ${t('pro_have_' + papel)}</b>${usoHTML()}</div>
      ${papel === 'assinante' && Nat.on ? `<button class="btn ghost block" data-a="proGerenciar">${t('pro_manage')}</button>` : ''}`;
  } else if (!COMPRA.disponivel) {
    acao = `<p class="note">${t(API() && (CFG.revenuecat || {})[Nat.ios ? 'ios' : 'android'] && Nat.on ? 'pro_store_only' : 'pro_soon')}</p>`;
  } else if (COMPRA.pacotes == null) {
    acao = `<p class="msg think">${t('pro_loading')}</p>`;
  } else if (!COMPRA.pacotes.length) {
    acao = `<p class="note">${t('pro_no_offers')}</p><button class="btn ghost block" data-a="proRecarregar">${t('try_again')}</button>`;
  } else {
    acao = `<div class="stack" style="gap:10px">${COMPRA.pacotes.map(pacoteHTML).join('')}</div>
      ${COMPRA.ocupado ? `<p class="small muted">${t('pro_buying')}</p>` : ''}`;
  }
  return `<div class="stack pro">
    <p class="h3" style="margin:0">${t('pro_lead')}</p>
    <ul class="pro-lista">${['pro_b1', 'pro_b2', 'pro_b3', 'pro_b4'].map(k => `<li><i>${I.check}</i><span>${t(k)}</span></li>`).join('')}</ul>
    <p class="small muted">${t('pro_free_stays')}</p>
    ${acao}
    ${COMPRA.disponivel && !papel ? `<button class="btn quiet small block" data-a="proRestaurar"${COMPRA.ocupado ? ' disabled' : ''}>${t('pro_restore')}</button><p class="xs muted">${t('pro_fine')}</p>` : ''}
    <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn ghost small" data-a="legal" data-v="termos">${t('terms')}</button><button class="btn ghost small" data-a="legal" data-v="privacidade">${t('privacy')}</button></div>
  </div>`;
}
function redesenharPro() { if (S.proAberto) sheetBody(proHTML()); }
function abrirPro() {
  S.proAberto = true;
  openSheet(t('pro_name'), proHTML(), () => { S.proAberto = false; });
  if (API() && (!PRO.st || Date.now() - (PRO.st.em || 0) > 60000)) PRO.atualizar();
  if (COMPRA.disponivel && !PRO.ativo && !COMPRA.pacotes) COMPRA.carregar().then(redesenharPro);
}

/* ---------- in Settings: the Pro card, the own-key option, this phone's code, the owner's options ---------- */
function chaveHTML() {
  const k = CHAVE.get();
  const dentro = k
    ? `<p class="small"><b style="color:var(--ok)">✓ ${t('key_on')}</b> · <span class="muted num">${esc(k.slice(0, 10))}…${esc(k.slice(-4))}</span></p><button class="btn ghost block" data-a="chaveRemover">${t('key_remove')}</button>`
    : `<p class="small muted">${t('key_why')}</p><ol class="small stack" style="margin:0;padding-left:20px"><li>${t('key_s1')}</li><li>${t('key_s2')}</li><li>${t('key_s3')}</li></ol>
       <label class="f" for="key-in">${t('key_label')}<input class="inp" id="key-in" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="sk-ant-..."></label>
       <button class="btn block" data-a="chaveSalvar">${t('key_save')}</button><p class="xs muted">${t('key_stays')}</p><div id="keyMsg"></div>`;
  return `<details class="box"${k ? ' open' : ''}><summary>${t('own_key')}</summary><div class="in stack">${dentro}</div></details>`;
}
function proCardHTML() {
  const papel = PRO.papel, k = CHAVE.get();
  const estado = papel ? `<p class="small"><b style="color:var(--ok)">✓ ${t('pro_have_' + papel)}</b></p>${usoHTML()}`
    : k ? `<p class="small"><b style="color:var(--ok)">✓ ${t('key_on')}</b></p>` : `<p class="small muted">${t('pro_lead')} ${t('pro_free_stays')}</p>`;
  return `<div class="card pad stack"><h3 class="h3">${t('pro_name')}</h3>${estado}
    <button class="btn ${papel || k ? 'ghost ' : ''}block" data-a="proAbrir">${t(papel ? 'pro_details' : 'pro_see')}</button>
    ${chaveHTML()}
    <div class="stack" style="gap:4px"><span class="xs muted">${t('device_code')}</span>
      <div class="row between" style="gap:8px"><code class="pro-codigo" id="proCodigo">${esc(APARELHO.id)}</code><button class="btn quiet small" data-a="proCopiar">${t('copy')}</button></div>
      <span class="xs muted">${t('device_code_note')}</span></div>
  </div>`;
}
/* The owner's options show on the owner's phone (the server says so), on Android phones that installed the APK
   from GitHub (only the family does that: customers install from the stores), or after seven taps on the version. */
const donoLocal = () => !!LS.get('ij_dono_local') || (Nat.on && !Nat.ios && Nat.loja !== 'play');
const canalBeta = () => !!LS.get('ij_beta') && (PRO.dono || donoLocal());
function donoHTML() {
  if (!PRO.dono && !donoLocal()) return '';
  const on = canalBeta();
  return `<div class="card pad stack"><h3 class="h3">${t('owner_title')}</h3>
    <div class="row between" style="gap:12px"><span class="small">${t('beta_label')}</span><button class="chip" data-a="betaToggle" aria-pressed="${on}">${on ? t('on') : t('off')}</button></div>
    <p class="xs muted">${t(on ? 'beta_note_on' : 'beta_note_off')}</p>
  </div>`;
}
async function copiarCodigo() {
  const c = APARELHO.id;
  try { await navigator.clipboard.writeText(c); toast(t('copied')); return; } catch { /* the old way below */ }
  let ok = false;
  try {
    const ta = document.createElement('textarea');
    ta.value = c; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select(); ok = document.execCommand('copy'); ta.remove();
  } catch { ok = false; }
  toast(ok ? t('copied') : c);
}
/* seven taps on the version line turn on the owner's options on this phone */
const TOQUES = { n: 0, ult: 0 };
function toqueVersao() {
  if (donoLocal() || PRO.dono) return;
  const agora = Date.now();
  TOQUES.n = agora - TOQUES.ult < 1500 ? TOQUES.n + 1 : 1;
  TOQUES.ult = agora;
  if (TOQUES.n >= 7) { LS.set('ij_dono_local', true); TOQUES.n = 0; toast(t('owner_on')); if (S.ajustes) sheetBody(ajustesHTML()); return; }
  if (TOQUES.n >= 4) toast(t('owner_taps', { n: 7 - TOQUES.n }));
}
const ACT_PRO = {
  proAbrir: () => abrirPro(),
  proComprar: el => COMPRA.comprar(Number(el.dataset.i)),
  proRestaurar: () => COMPRA.restaurar(),
  proRecarregar: () => { COMPRA.pacotes = null; redesenharPro(); COMPRA.carregar().then(redesenharPro); },
  proGerenciar: () => gerenciarAssinatura(),
  proCopiar: () => copiarCodigo(),
  versaoToque: () => toqueVersao(),
  betaToggle: () => {
    const on = !canalBeta();
    LS.set('ij_beta', on);
    if (S.ajustes) { sheetBody(ajustesHTML()); statusSegundoPlano(); }
    if (on && Nat.on) checarAgora();
  },
};
/* at start and when the app comes back after a while: ask the server who this phone is */
function iniciarPro() {
  if (!API()) return;
  setTimeout(() => PRO.atualizar(), 1200);
  setTimeout(() => { if (COMPRA.disponivel) COMPRA.iniciar(); }, 4000);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && Date.now() - ((PRO.st && PRO.st.em) || 0) > 6 * 3600000) PRO.atualizar();
  });
}

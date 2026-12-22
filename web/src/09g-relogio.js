/* ---------- the watch: steps, heart rate, calories and sleep from Health Connect (Android) ----------
   The watch's own app (GloryFit, Mi Fitness, Samsung Health...) saves its data in Health Connect, and
   Swordbell only reads it, after the person connects in Settings. Today's numbers stay on this phone
   (ij_rel_*, outside the backup file); the steps of each day (journey XP) and each workout's heart rate
   and calories are saved with the workouts. Only the APK asks Android for health data for now: the
   Google Play bundle leaves it out until Play's health apps form is done (Nat.saude says which build
   this is), and the iPhone version doesn't read the watch yet. */
Object.assign(STR, {
  rel_title: ['Watch', 'Relógio', 'Reloj'],
  rel_intro: ['Reads the steps, heart rate, calories and sleep that your watch\'s app (like GloryFit, Mi Fitness or Samsung Health) saves in Health Connect. Swordbell only reads; it never changes anything there.', 'Lê os passos, batimentos, calorias e sono que o app do seu relógio (como GloryFit, Mi Fitness ou Samsung Health) guarda na Conexão Saúde. O Swordbell só lê; nunca muda nada lá.', 'Lee los pasos, el pulso, las calorías y el sueño que la app de tu reloj (como GloryFit, Mi Fitness o Samsung Health) guarda en Health Connect. Swordbell solo lee; nunca cambia nada allí.'],
  rel_uses: ['You see your day on the Today screen, each workout gets its heart rate and calories, your steps earn journey XP, and the coach takes it all into account.', 'Você vê o seu dia na tela Hoje, cada treino ganha batimentos e calorias, seus passos rendem XP na jornada e o treinador leva tudo em conta.', 'Ves tu día en la pantalla Hoy, cada entrenamiento gana pulso y calorías, tus pasos dan XP en la jornada y el entrenador lo tiene en cuenta.'],
  rel_connect: ['Connect watch', 'Conectar relógio', 'Conectar reloj'],
  rel_private: ['Stays on this phone. The AI coach gets a short summary only when you use it.', 'Fica só neste celular. O treinador de IA recebe um resumo curto só quando você usa.', 'Se queda solo en este móvil. El entrenador de IA recibe un resumen corto solo cuando lo usas.'],
  rel_need_apk: ['To read your watch, install the new version of the app once (your data stays).', 'Para ler o seu relógio, instale a versão nova do app uma vez (seus dados continuam).', 'Para leer tu reloj, instala una vez la versión nueva de la app (tus datos se quedan).'],
  rel_get_apk: ['Install the new version', 'Instalar a versão nova', 'Instalar la versión nueva'],
  rel_no_hc: ['Health Connect isn\'t on this phone or needs an update. Install it from Google Play, then come back here.', 'A Conexão Saúde não está neste celular ou precisa de atualização. Instale pela Play Store e volte aqui.', 'Health Connect no está en este móvil o necesita actualizarse. Instálalo desde Google Play y vuelve aquí.'],
  rel_get_hc: ['Open Google Play', 'Abrir a Play Store', 'Abrir Google Play'],
  rel_no_perm: ['Health Connect isn\'t letting Swordbell read anything. Connect again and allow at least steps or heart rate.', 'A Conexão Saúde não está deixando o Swordbell ler nada. Conecte de novo e permita pelo menos passos ou batimentos.', 'Health Connect no deja que Swordbell lea nada. Conecta de nuevo y permite al menos pasos o pulso.'],
  rel_on: ['Connected', 'Conectado', 'Conectado'],
  rel_reading: ['Reading: {l}', 'Lendo: {l}', 'Leyendo: {l}'],
  rel_t_steps: ['steps', 'passos', 'pasos'], rel_t_hr: ['heart rate', 'batimentos', 'pulso'], rel_t_kcal: ['calories', 'calorias', 'calorías'],
  rel_t_sleep: ['sleep', 'sono', 'sueño'], rel_t_km: ['distance', 'distância', 'distancia'],
  rel_profile: ['Linked to {n}\'s profile.', 'Ligado ao perfil de {n}.', 'Vinculado al perfil de {n}.'],
  rel_update: ['Update now', 'Atualizar agora', 'Actualizar ahora'],
  rel_updated_toast: ['Watch updated', 'Relógio atualizado', 'Reloj actualizado'],
  rel_perms: ['Permissions in Health Connect', 'Permissões na Conexão Saúde', 'Permisos en Health Connect'],
  rel_off: ['Disconnect', 'Desconectar', 'Desconectar'],
  rel_off_done: ['Watch disconnected. To remove the permissions too, open Health Connect.', 'Relógio desconectado. Para tirar as permissões também, abra a Conexão Saúde.', 'Reloj desconectado. Para quitar también los permisos, abre Health Connect.'],
  rel_sync_tip: ['Numbers missing? Open your watch\'s app so it syncs, then tap Update now.', 'Faltando números? Abra o app do relógio para ele sincronizar e toque em Atualizar agora.', '¿Faltan números? Abre la app del reloj para que sincronice y toca Actualizar ahora.'],
  rel_connected: ['Watch connected', 'Relógio conectado', 'Reloj conectado'],
  rel_denied: ['Nothing was allowed. To read the watch, allow at least steps or heart rate.', 'Nada foi permitido. Para ler o relógio, permita pelo menos passos ou batimentos.', 'No se permitió nada. Para leer el reloj, permite al menos pasos o pulso.'],
  rel_err: ['Couldn\'t open Health Connect. Try again.', 'Não deu para abrir a Conexão Saúde. Tente de novo.', 'No se pudo abrir Health Connect. Inténtalo de nuevo.'],
  rel_today: ['Your day on the watch', 'Seu dia no relógio', 'Tu día en el reloj'],
  rel_updated: ['updated {h}', 'atualizado às {h}', 'actualizado a las {h}'],
  rel_steps: ['steps', 'passos', 'pasos'],
  rel_kcal: ['kcal burned', 'kcal gastas', 'kcal quemadas'],
  rel_rest_hr: ['resting bpm', 'bpm em repouso', 'bpm en reposo'],
  rel_last_hr: ['bpm at {h}', 'bpm às {h}', 'bpm a las {h}'],
  rel_sleep: ['sleep (24 h)', 'sono (24 h)', 'sueño (24 h)'],
  rel_no_data: ['No watch numbers for today yet. Open your watch\'s app so it syncs.', 'Ainda sem números do relógio hoje. Abra o app do relógio para ele sincronizar.', 'Aún no hay números del reloj de hoy. Abre la app del reloj para que sincronice.'],
  rel_check: ['Can\'t read the watch right now: see Settings › Watch.', 'Não deu para ler o relógio agora: veja em Configurações › Relógio.', 'No se puede leer el reloj ahora: mira en Ajustes › Reloj.'],
  rel_xp_today: ['+{n} XP from today\'s steps', '+{n} XP com os passos de hoje', '+{n} XP con los pasos de hoy'],
  rel_hist: ['♥ {a} bpm (max {b})', '♥ {a} bpm (máx {b})', '♥ {a} bpm (máx {b})'],
  xp_i9: ['Steps from the watch: +{n} XP for every 1,000 steps in a day (up to {m} a day)', 'Passos do relógio: +{n} XP a cada 1.000 passos no dia (até {m} por dia)', 'Pasos del reloj: +{n} XP cada 1.000 pasos en el día (hasta {m} por día)'],
});

const REL_LER = ['steps', 'distance', 'calories', 'totalCalories', 'heartRate', 'restingHeartRate', 'sleep'];
const HC_URL = 'https://play.google.com/store/apps/details?id=com.google.android.apps.healthdata';
const REL_DIA = 86400000;
/* '' not offered here (browser, iPhone, Google Play build) · 'apk' an older install, the new APK brings it · 'ok' */
function relModo() {
  if (!Nat.on || Nat.ios || Nat.loja === 'play' || Nat.saude == null) return '';
  return Nat.saude ? 'ok' : 'apk';
}
const relLigado = () => relModo() === 'ok' && !!LS.get('ij_rel_on');
const relPid = () => LS.get('ij_rel_pid');
const relH = (m, o) => Nat.call(m, o || {}, 'Health');
const relIso = ms => new Date(ms).toISOString();
const relMeiaNoite = ms => { const d = new Date(ms); d.setHours(0, 0, 0, 0); return d.getTime(); };
const relSono = min => Math.floor(min / 60) + 'h' + pad2(Math.round(min % 60));
function relErro(e) { try { console.warn('watch: ' + ((e && (e.message || e.code)) || String(e))); } catch { /* none */ } }
const relTenta = async f => { try { return await f(); } catch (e) { relErro(e); return null; } };

/* ---------- reading Health Connect ---------- */
/* a counter (steps, active calories, distance) summed between two moments, or null when nothing was saved */
async function relSoma(tipo, a, b) {
  const r = await relH('queryAggregated', { dataType: tipo, startDate: relIso(a), endDate: relIso(b), bucket: 'day', aggregation: 'sum' });
  const ss = (r && r.samples) || [];
  return ss.length ? ss.reduce((n, s) => n + (Number(s.value) || 0), 0) : null;
}
/* total calories from the records: the part of each record inside the window, from the app that saved the
   most (two apps saving the same calories would otherwise count twice) */
async function relKcalTotal(a, b) {
  const r = await relH('readSamples', { dataType: 'totalCalories', startDate: relIso(a), endDate: relIso(b), limit: 1000 });
  const por = {};
  for (const s of (r && r.samples) || []) {
    const i = Date.parse(s.startDate), f = Date.parse(s.endDate), v = Number(s.value) || 0;
    const parte = f > i ? Math.max(0, Math.min(f, b) - Math.max(i, a)) / (f - i) : 1;
    const k = s.sourceId || s.sourceName || '?';
    por[k] = (por[k] || 0) + v * parte;
  }
  const vs = Object.values(por);
  return vs.length ? Math.max(...vs) : null;
}
/* calories burned: the active calories when the watch saves them, otherwise its total */
async function relKcal(ok, a, b) {
  let v = ok.has('calories') ? await relTenta(() => relSoma('calories', a, b)) : null;
  if (!(v > 0) && ok.has('totalCalories')) v = await relTenta(() => relKcalTotal(a, b));
  return v > 0 ? Math.round(v) : null;
}
/* average and highest heart rate in a window (a workout) */
async function relFc(a, b) {
  const r = await relH('queryAggregated', { dataType: 'heartRate', startDate: relIso(a), endDate: relIso(b), bucket: 'day', aggregation: ['average', 'max'] });
  const ss = ((r && r.samples) || []).filter(s => s.values && s.values.average > 0);
  if (!ss.length) return null;
  return { fc: Math.round(ss.reduce((n, s) => n + s.values.average, 0) / ss.length), fcMax: Math.round(Math.max(...ss.map(s => s.values.max || s.values.average))) };
}
/* the latest sample of a type in the last hours: resting heart rate, or the last heart rate measured */
async function relUltimo(tipo, horas) {
  const r = await relH('readSamples', { dataType: tipo, startDate: relIso(Date.now() - horas * 3600000), endDate: relIso(Date.now()), limit: 10, ascending: false });
  const s = ((r && r.samples) || []).filter(x => x.value > 0).sort((x, y) => Date.parse(y.startDate) - Date.parse(x.startDate))[0];
  return s ? { v: Math.round(s.value), em: Date.parse(s.startDate) } : null;
}
/* minutes asleep in the last 24 hours (awake moments inside a night don't count) */
async function relSonoMin() {
  const r = await relH('readSamples', { dataType: 'sleep', startDate: relIso(Date.now() - REL_DIA), endDate: relIso(Date.now()), limit: 20 });
  let min = 0;
  for (const s of (r && r.samples) || []) {
    const st = Array.isArray(s.stages) ? s.stages : [];
    min += st.length ? st.filter(x => x.stage !== 'awake' && x.stage !== 'inBed').reduce((n, x) => n + (Number(x.durationMinutes) || 0), 0) : Number(s.value) || 0;
  }
  return min > 0 ? Math.round(min) : null;
}
/* steps of each of the last days, by day ('2026-12-22': 6540) */
async function relPassosDias(n) {
  const r = await relH('queryAggregated', { dataType: 'steps', startDate: relIso(relMeiaNoite(Date.now() - (n - 1) * REL_DIA)), endDate: relIso(Date.now()), bucket: 'day', aggregation: 'sum' });
  const dias = {};
  /* each bucket starts at midnight; 3 hours later is still the same day even when the clocks changed */
  for (const s of (r && r.samples) || []) { const v = Math.round(Number(s.value) || 0); if (v > 0) dias[dayKey(Date.parse(s.startDate) + 3 * 3600000)] = v; }
  return dias;
}

/* ---------- keeping the numbers ---------- */
let relOcupado = null;
/* reads again when the last reading is old: 10 minutes, or 3 while a recent workout still waits for its heart rate
   (counted from the last try, so a phone without Health Connect isn't asked over and over) */
function relAtualizar(forcar) {
  if (!relLigado()) return Promise.resolve();
  const ult = LS.get('ij_rel_lido') || 0, espera = (relPendentes().length ? 3 : 10) * 60000;
  if (!forcar && Date.now() - ult < espera && dayKey(ult) === dayKey(Date.now())) return Promise.resolve();
  if (!relOcupado) {
    LS.set('ij_rel_lido', Date.now());
    relOcupado = relLer().catch(relErro).finally(() => { relOcupado = null; relPintar(); });
  }
  return relOcupado;
}
async function relLer() {
  const av = await relTenta(() => relH('isAvailable'));
  if (!av || !av.available) { LS.set('ij_rel_estado', 'sem_hc'); return; }
  const st = await relTenta(() => relH('checkAuthorization', { read: REL_LER, write: [] }));
  const ok = new Set((st && st.readAuthorized) || []);
  LS.set('ij_rel_ok', [...ok]);
  if (!ok.size) { LS.set('ij_rel_estado', 'sem_perm'); return; }
  LS.set('ij_rel_estado', 'ok');
  const agora = Date.now(), hoje = relMeiaNoite(agora), d = { em: agora, dia: dayKey(agora) };
  const dias = ok.has('steps') ? await relTenta(() => relPassosDias(7)) : null;
  if (dias) d.passos = dias[d.dia] ?? null;
  d.kcal = await relKcal(ok, hoje, agora);
  if (ok.has('distance')) { const m = await relTenta(() => relSoma('distance', hoje, agora)); if (m > 0) d.km = Math.round(m / 100) / 10; }
  if (ok.has('restingHeartRate')) d.rep = await relTenta(() => relUltimo('restingHeartRate', 7 * 24));
  if (!d.rep && ok.has('heartRate')) d.ult = await relTenta(() => relUltimo('heartRate', 12));
  if (ok.has('sleep')) d.sono = await relTenta(relSonoMin);
  LS.set('ij_rel_dia', d);
  if (dias) await relGuardarPassos(dias);
  if (ok.has('heartRate')) await relTreinos(ok);
}
/* the steps of each day go with the profile, for the journey (a year of days is plenty) */
async function relGuardarPassos(dias) {
  const pid = relPid();
  if (!pid || !S.perfis[pid] || !S.canWrite) return;
  const atual = (S.passos[pid] && S.passos[pid].dias) || {}, novo = { ...atual };
  let mudou = false;
  for (const [k, v] of Object.entries(dias)) if (atual[k] !== v) { novo[k] = v; mudou = true; }
  if (!mudou) return;
  const ks = Object.keys(novo).sort();
  while (ks.length > 400) delete novo[ks.shift()];
  S.passos[pid] = { dias: novo };
  try { await Store.set('passos/' + pid, { dias: novo, em: Date.now() }); } catch (e) { relErro(e); }
}
/* workouts of the last 3 days still without the watch's numbers (the watch's app may sync hours later).
   A cardio typed in afterwards has no real clock times (it "ended" when it was saved), so it is left out. */
function relPendentes() {
  const pid = relPid(), desde = Date.now() - 3 * REL_DIA;
  if (!pid) return [];
  const digitado = c => c.fim - c.inicio === (c.minutos || 0) * 60000;
  return [...S.sessoes.filter(s => s.pid === pid).map(s => ['sessoes', s]), ...S.cardio.filter(c => c.pid === pid && !digitado(c)).map(c => ['cardio', c])]
    .filter(([, s]) => s.inicio > desde && s.fim > s.inicio && s.fim - s.inicio < 5 * 3600000 && !(s.rel && s.rel.fc));
}
async function relTreinos(ok) {
  for (const [col, s] of relPendentes()) {
    const fc = await relTenta(() => relFc(s.inicio, s.fim));
    if (!fc) continue;
    const kcal = await relKcal(ok, s.inicio, s.fim);
    const lista = col === 'cardio' ? S.cardio : S.sessoes, atual = lista.find(x => x._id === s._id);
    if (!atual || !S.canWrite) continue; /* deleted meanwhile */
    const { _id, ...doc } = atual;
    try { await Store.set(col + '/' + _id, { ...doc, rel: { ...fc, ...(kcal ? { kcal } : {}), em: Date.now() } }); } catch (e) { relErro(e); }
  }
}

/* ---------- connecting ---------- */
async function relConectar() {
  const av = await relTenta(() => relH('isAvailable'));
  if (!av || !av.available) { LS.set('ij_rel_estado', 'sem_hc'); relPintar(); return; }
  let r;
  try { r = await relH('requestAuthorization', { read: REL_LER, write: [] }); } catch (e) { relErro(e); toast(t('rel_err')); return; }
  const ok = (r && r.readAuthorized) || [];
  if (!ok.length) { LS.set('ij_rel_estado', 'sem_perm'); toast(t('rel_denied')); relPintar(); return; }
  LS.set('ij_rel_on', true); LS.set('ij_rel_pid', S.me); LS.set('ij_rel_ok', ok); LS.set('ij_rel_estado', 'ok');
  toast(t('rel_connected'));
  await relAtualizar(true);
  render();
}
function relDesligar() {
  for (const k of ['ij_rel_on', 'ij_rel_pid', 'ij_rel_ok', 'ij_rel_estado', 'ij_rel_dia', 'ij_rel_lido']) LS.del(k);
  toast(t('rel_off_done'));
  relPintar(); render();
}
async function relAtualizarAgora() {
  await relAtualizar(true);
  toast(t('rel_updated_toast'));
}

/* ---------- on screen ---------- */
const relXpDia = (pid, dk) => Math.min(Math.floor((((S.passos[pid] || {}).dias || {})[dk] || 0) / 1000) * XP.passos, XP.passosDia);
/* Today: the watch's numbers of the day, for the profile the watch is linked to */
function relHojeHTML(pid) {
  if (!relLigado() || relPid() !== pid) return '';
  setTimeout(() => relAtualizar(), 0);
  const d = LS.get('ij_rel_dia'), hoje = d && d.dia === dayKey(Date.now()) ? d : null;
  const n = v => Math.round(v).toLocaleString(LOC()), st = [];
  if (hoje && hoje.passos != null) st.push([n(hoje.passos), t('rel_steps')]);
  if (hoje && hoje.kcal) st.push([n(hoje.kcal), t('rel_kcal')]);
  if (hoje && hoje.rep) st.push([hoje.rep.v, t('rel_rest_hr')]);
  else if (hoje && hoje.ult) st.push([hoje.ult.v, t('rel_last_hr', { h: fmtHora(hoje.ult.em) })]);
  if (hoje && hoje.sono) st.push([relSono(hoje.sono), t('rel_sleep')]);
  const xp = relXpDia(pid, dayKey(Date.now()));
  return `<div class="card pad stack" id="relHoje"><div class="row between" style="gap:8px"><h2 class="h3">${t('rel_today')}</h2>${hoje ? `<span class="xs muted">${t('rel_updated', { h: fmtHora(hoje.em) })}</span>` : ''}</div>
    ${st.length ? `<div class="stats four">${st.map(([v, l]) => `<div class="stat"><b class="num">${esc(v)}</b><span>${esc(l)}</span></div>`).join('')}</div>` : `<p class="small muted" style="margin:0">${t('rel_no_data')}</p>`}
    ${xp ? `<p class="small" style="margin:0"><b>${t('rel_xp_today', { n: xp })}</b></p>` : ''}
    ${['sem_hc', 'sem_perm'].includes(LS.get('ij_rel_estado')) ? `<p class="xs muted" style="margin:0">${t('rel_check')}</p>` : ''}
    <button class="btn quiet small" data-a="relAtualizar" style="align-self:flex-start;padding:0">${t('rel_update')}</button></div>`;
}
/* Settings: connect, see what is read, update, permissions, disconnect */
function relCardHTML() {
  const m = relModo();
  if (!m) return '';
  const topo = `<h3 class="h3">${t('rel_title')}</h3><p class="small muted">${t('rel_intro')}</p>`;
  if (m === 'apk') return `<div class="card pad stack" id="relCard">${topo}<p class="small">${t('rel_need_apk')}</p><button class="btn block" data-a="apkNovo">${t('rel_get_apk')}</button></div>`;
  const est = LS.get('ij_rel_estado');
  const semHc = `<div class="note">${t('rel_no_hc')}</div><button class="btn ghost block" data-a="relHc">${t('rel_get_hc')}</button>`;
  if (!relLigado()) {
    return `<div class="card pad stack" id="relCard">${topo}<p class="small">${t('rel_uses')}</p>${est === 'sem_hc' ? semHc : ''}
      <button class="btn block" data-a="relConectar">${t('rel_connect')}</button><p class="xs muted">${t('rel_private')}</p></div>`;
  }
  const ok = LS.get('ij_rel_ok') || [], nomes = [];
  if (ok.includes('steps')) nomes.push(t('rel_t_steps'));
  if (ok.includes('heartRate') || ok.includes('restingHeartRate')) nomes.push(t('rel_t_hr'));
  if (ok.includes('calories') || ok.includes('totalCalories')) nomes.push(t('rel_t_kcal'));
  if (ok.includes('sleep')) nomes.push(t('rel_t_sleep'));
  if (ok.includes('distance')) nomes.push(t('rel_t_km'));
  const d = LS.get('ij_rel_dia'), dono = S.perfis[relPid()];
  const estado = est === 'sem_hc' ? semHc
    : est === 'sem_perm' ? `<div class="note warn">${t('rel_no_perm')}</div><button class="btn block" data-a="relConectar">${t('rel_connect')}</button>`
    : `<p class="small" style="margin:0"><b style="color:var(--ok)">✓ ${t('rel_on')}</b>${d && d.em ? ` · <span class="muted">${t('rel_updated', { h: fmtHora(d.em) })}</span>` : ''}</p>${nomes.length ? `<p class="small muted" style="margin:0">${esc(t('rel_reading', { l: nomes.join(', ') }))}</p>` : ''}`;
  return `<div class="card pad stack" id="relCard"><h3 class="h3">${t('rel_title')}</h3>${estado}
    ${S.ordem.length > 1 && dono ? `<p class="xs muted" style="margin:0">${esc(t('rel_profile', { n: dono.nome }))}</p>` : ''}
    <p class="xs muted" style="margin:0">${t('rel_sync_tip')}</p>
    <button class="btn ghost block" data-a="relAtualizar">${t('rel_update')}</button>
    <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn ghost small" data-a="relPerms">${t('rel_perms')}</button><button class="btn quiet small" data-a="relDesligar">${t('rel_off')}</button></div>
    <p class="xs muted" style="margin:0">${t('rel_private')}</p></div>`;
}
/* new numbers in place, without rebuilding the screen under the person's fingers */
function relPintar() {
  const h = $('#relHoje');
  if (h) { const html = relHojeHTML(S.me); if (html) h.outerHTML = html; else h.remove(); }
  const c = $('#relCard');
  if (c) { const html = relCardHTML(); if (html) c.outerHTML = html; else c.remove(); }
}
/* the journey's "how XP works" line about steps, where the watch can be read */
function relXpLinha(pid) { return relModo() || Object.keys(((S.passos[pid] || {}).dias) || {}).length ? `<li>${t('xp_i9', { n: XP.passos, m: XP.passosDia })}</li>` : ''; }
/* a workout in the history: the watch's heart rate and calories */
function relHist(s) { return (s.rel && s.rel.fc ? ' · ' + t('rel_hist', { a: s.rel.fc, b: s.rel.fcMax || s.rel.fc }) : '') + (s.rel && s.rel.kcal ? ' · ' + s.rel.kcal + ' kcal' : ''); }
/* for the coach: today's watch numbers and the recent steps, in English like the rest of the data */
function ctxRelogio(pid) {
  if (!relLigado() || relPid() !== pid) return '';
  const d = LS.get('ij_rel_dia'), hoje = d && d.dia === dayKey(Date.now()) ? d : null, out = [];
  if (hoje) {
    if (hoje.passos != null) out.push(`steps today ${hoje.passos}`);
    if (hoje.kcal) out.push(`calories burned today ${hoje.kcal} kcal`);
    if (hoje.km) out.push(`distance today ${hoje.km} km`);
    if (hoje.rep) out.push(`resting heart rate ${hoje.rep.v} bpm`);
    else if (hoje.ult) out.push(`last heart rate ${hoje.ult.v} bpm at ${fmtHoraEn(hoje.ult.em)}`);
    if (hoje.sono) out.push(`sleep in the last 24 h ${relSono(hoje.sono)}`);
  }
  const ini = dayKey(Date.now() - 7 * REL_DIA), hj = dayKey(Date.now());
  const sem = Object.entries(((S.passos[pid] || {}).dias) || {}).filter(([k]) => k >= ini && k < hj).map(([, v]) => v);
  if (sem.length) out.push(`average steps on the previous ${sem.length} days ${Math.round(sem.reduce((a, b) => a + b, 0) / sem.length)}`);
  return out.length ? 'Watch (Health Connect, estimates from the watch): ' + out.join('; ') + '.' : '';
}

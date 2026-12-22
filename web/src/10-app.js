Object.assign(STR, {
  discard_q: ['Discard this workout?', 'Descartar este treino?', '¿Descartar este entrenamiento?'], discard_text: ['The sets you logged today will be deleted. The plan stays where it was.', 'As séries registradas hoje serão apagadas. O plano continua no mesmo ponto.', 'Las series registradas hoy se borrarán. El plan sigue en el mismo punto.'],
  keep_training: ['Keep training', 'Continuar treinando', 'Seguir entrenando'],
  apk_nova: ['There\'s a new version of the app: the voice speaks your language, slower and with pauses. Install it to hear it (your data stays).', 'Tem uma versão nova do app: a voz fala no seu idioma, mais devagar e com pausas. Instale para ouvir (seus dados continuam).', 'Hay una versión nueva de la app: la voz habla tu idioma, más despacio y con pausas. Instálala para oírla (tus datos se quedan).'],
  install: ['Install', 'Instalar', 'Instalar'], not_now: ['Not now', 'Agora não', 'Ahora no'],
});
/* the native shell this web bundle hopes for (2: locked upright, 3: the Swordbell name and icon, 4: the shield logo,
   5: the voice in the app's language, calmer, with pauses); older shells keep working, they just get a gentle nudge.
   (6 reads the watch, but only the watch card in Settings asks for it: no nudge for everyone) */
const SHELL_IDEAL = 5;
async function verShell() {
  try { if (screen.orientation && screen.orientation.lock) screen.orientation.lock('portrait').catch(() => {}); } catch { /* not supported here */ }
  if (!Nat.on) return;
  const info = await Nat.safe('info');
  if (info && info.installer === 'com.android.vending') Nat.loja = 'play';
  Nat.saude = !!(info && info.saude);
  /* now the watch card can show: Today's card when connected, Settings when open */
  if (relLigado()) softRender();
  relAtualizar(); if (S.ajustes) relPintar();
  if (info && !Nat.loja && (info.shell || 1) < SHELL_IDEAL && (LS.get('ij_apk_depois') || 0) < Date.now()) { S.apkSugerido = true; render(); }
  /* the phone has no voice for the app's language: say so once a week until it is fixed */
  if (vozLigada() && (LS.get('ij_voz_aviso') || 0) < Date.now()) { const v = await vozInfo(); if (vozFalta(v)) { S.vozFalta = true; render(); } }
}
/* ---------- rendering ---------- */
function viewLoading() {
  return `<section class="screen"><div class="loader">${lbarHTML()}<p class="h3">${t('loading')}</p>
    ${S.slow ? `<p class="small muted">${t('slow')}</p><button class="btn ghost" data-a="forcarAbrir">${t('open_anyway')}</button>` : ''}</div></section>`;
}
function banners() {
  if (!S.ready) return '';
  if (S.precisaApk) return `<div class="banner row between" style="gap:12px"><span>${t(Nat.ios ? 'need_tf' : Nat.loja === 'play' ? 'need_store' : 'need_apk')}</span><button class="btn small" data-a="apkNovo">${t(Nat.ios ? 'open_tf' : Nat.loja === 'play' ? 'open_store' : 'get_apk')}</button></div>`;
  if (S.vozFalta && !S.live) return `<div class="banner stack" style="gap:8px"><span>${esc(t('vz_banner', { l: t('vz_lingua') }))}</span><div class="row" style="gap:8px"><button class="btn small" data-a="vozResolver">${t('vz_fix')}</button><button class="btn quiet small" data-a="vozDepois">${t('not_now')}</button></div></div>`;
  if (S.apkSugerido && !S.live) return `<div class="banner stack" style="gap:8px"><span>${t('apk_nova')}</span><div class="row" style="gap:8px"><button class="btn small" data-a="apkNovo">${t('install')}</button><button class="btn quiet small" data-a="apkDepois">${t('not_now')}</button></div></div>`;
  if (S.mode === 'local' && !Nat.on) return `<div class="banner">${t('local_mode')}</div>`;
  if (!S.canWrite) return `<div class="banner">${t('read_only')}</div>`;
  return '';
}
function render() {
  renderPeople(); renderTabs();
  const ct = $('#chatTxt'); if (ct) S.chatDraft = ct.value;
  let html;
  if (!S.ready) html = viewLoading();
  else if (S.sub === 'wizard' && S.wizard) html = viewWizard();
  else if (S.sub === 'gym') html = viewGym();
  else if (S.sub === 'pesos' && S.gymDraft) html = viewPesos();
  else if (!S.me || !S.perfis[S.me]) html = viewWelcome();
  else if (S.sub === 'aval' && S.aval) html = viewAval();
  else switch (S.tab) {
    case 'plano': html = viewPlano(); break;
    case 'cardio': html = viewCardio(); break;
    case 'coach': html = viewCoach(); break;
    case 'jornada': html = viewJornada(); break;
    default: html = S.live ? viewWorkout() : viewHoje();
  }
  $('#view').innerHTML = banners() + html;
  const nt = $('#chatTxt'); if (nt && S.chatDraft) nt.value = S.chatDraft;
  if (Tour.on) tourReposicionar(); else tourAgendar();
}
// Data arriving from another device never rebuilds the screen under someone's fingers.
let pendente = false;
const digitando = () => { const a = document.activeElement; return !!(a && a.closest && a.closest('#view, #sheet') && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)); };
function softRender() {
  if (!S.ready) return;
  if (S.tab === 'hoje' && S.live && !S.sub) { renderPeople(); renderTabs(); return; }
  if (digitando()) { pendente = true; return; }
  render();
}
document.addEventListener('focusout', () => setTimeout(() => { if (pendente && !digitando()) { pendente = false; softRender(); } }, 80));
function aoFicarPronto() {
  const p = perfil();
  if (!LS.get('td_lang') && p && p.lang) setLang(p.lang);
  retomarPlayerSalvo();
  lpcPreparar();
  verShell();
  setTimeout(() => pedirAceite(), 1800);
  setTimeout(() => { window.__ijOk = true; confirmarVersao(); setTimeout(() => checarAtualizacao(true), 4000); }, 2500);
}

/* ---------- workout actions ---------- */
function iniciarTreino(dia) {
  if (!S.canWrite) { toast(t('read_only_short')); return; }
  closeSheet();
  S.live = montarSessao(S.me, dia); S.liveFor = S.me;
  S.tab = 'hoje'; LS.set('td_tab', 'hoje');
  unlockAudio(); startWakeLock(); saveLiveNow();
  render(); window.scrollTo(0, 0);
}
function marcarSerie(i, j) {
  const L = S.live, x = L.exs[i], z = x.sets[j], ex = exInfo(x.id, x.nome);
  unlockAudio();
  if (z.ok) { z.ok = false; saveLiveSoon(); refreshEx(i); return; }
  const kgEl = $(`#kg-${i}-${j}`), rpEl = $(`#rp-${i}-${j}`);
  if (kgEl) z.kg = parseNum(kgEl.value);
  if (rpEl) { const r = parseNum(rpEl.value); z.reps = r == null ? null : Math.round(r); }
  if (z.reps == null && testeLivre(x, j)) { toast(t('type_test_reps', { u: unidadeLonga(ex) })); if (rpEl) rpEl.focus(); return; }
  if (z.reps == null && z.alvo != null) z.reps = z.alvo;
  if (!(z.reps > 0)) { toast(t('enter_reps', { u: ex.carga === 's' ? t('u_sec') : ex.carga === 'n' ? 'min' : t('reps_long') })); if (rpEl) rpEl.focus(); return; }
  if (usaCarga(ex) && z.kg == null) { toast(t('enter_load')); if (kgEl) kgEl.focus(); return; }
  z.ok = true;
  recalibrar(x, j);
  saveLiveSoon(); refreshEx(i);
  if (x.bloco && seguirGrupo(L, i)) return;
  const exFeito = x.sets.every(s => s.ok);
  const prox = L.exs.slice(i + 1).find(e => !e.pulado && e.sets.some(s => !s.ok));
  const c = contagem(L);
  if (c.ok >= c.tot) { stopRest(); toast(t('all_sets_done')); return; }
  if (exFeito && !prox) startRest(x.alvo.desc, t('almost'));
  else descansar(x.alvo.desc, exFeito ? L.exs.indexOf(prox) : i, exFeito ? 'next_x2' : null);
  if (exFeito && prox) {
    const k = L.exs.indexOf(prox);
    setTimeout(() => { const el = $('#ex-' + k); if (el) el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); }, 300);
  }
}
const live = el => S.live && S.live.exs[+el.dataset.i];
const TABS_OK = ['hoje', 'plano', 'cardio', 'coach', 'jornada'];

/* ---------- every tap in the app ---------- */
const ACT = {
  me: el => { closeSheet(); setMe(el.dataset.pid); S.sub = null; S.wizard = null; render(); window.scrollTo(0, 0); },
  idioma: () => abrirIdioma(),
  ajustes: () => abrirAjustes(),
  setIdioma: el => { const aj = S.ajustes; trocarIdioma(el.dataset.v); if (aj) abrirAjustes(); },
  setTema: el => { LS.set('ij_theme', el.dataset.v); aplicarTema(); if (S.ajustes) sheetBody(ajustesHTML()); statusSegundoPlano(); },
  chaveSalvar: () => salvarChave(),
  chaveRemover: () => { CHAVE.del(); AI.fn = null; toast(t('key_removed')); sheetBody(ajustesHTML()); statusSegundoPlano(); render(); },
  somToggleAj: () => { proximoAlerta(); syncNativo(); sheetBody(ajustesHTML()); statusSegundoPlano(); },
  duckToggle: () => { LS.set('ij_duck', !duckOn()); syncNativo(); sheetBody(ajustesHTML()); statusSegundoPlano(); },
  pedirNotif: async () => { const r = await Nat.safe('askNotif'); if (!r || !r.granted) Nat.safe('openNotifSettings'); setTimeout(statusSegundoPlano, 600); },
  abrirBateria: () => Nat.safe('openBattery'),
  backupSalvar: () => salvarBackup(),
  relConectar: () => relConectar(),
  relAtualizar: () => relAtualizarAgora(),
  relPerms: () => Nat.safe('openHealthConnectSettings', {}, 'Health'),
  relDesligar: () => relDesligar(),
  relHc: () => Nat.safe('openApp', { url: HC_URL, pkg: 'com.android.vending', preferUrl: true }),
  checarAgora: () => checarAgora(),
  backupAplicar: () => aplicarBackup(),
  svcSel: el => { LS.set('ij_svc', el.dataset.v || null); render(); },
  apkNovo: () => { if (Nat.ios) Nat.safe('openApp', { url: 'itms-beta://' }); else if (Nat.loja === 'play') Nat.safe('openApp', { url: PLAY_URL, pkg: 'com.android.vending', preferUrl: true }); else if (Nat.on) Nat.safe('openApp', { url: APK_URL }); else window.open(APK_URL, '_blank'); },
  apkDepois: () => { LS.set('ij_apk_depois', Date.now() + 3 * 86400000); S.apkSugerido = false; render(); },
  novoPerfil: () => { closeSheet(); novoWizard(null); render(); window.scrollTo(0, 0); },
  editarPerfil: () => { novoWizard(S.me); render(); window.scrollTo(0, 0); },
  wzSet: el => { S.wizard.d[el.dataset.k] = el.dataset.num ? Number(el.dataset.v) : el.dataset.v; render(); },
  wzToggle: el => {
    const arr = S.wizard.d[el.dataset.k], v = el.dataset.v, k = arr.indexOf(v);
    if (k >= 0) arr.splice(k, 1);
    else { if (el.dataset.k === 'foco' && arr.length >= 3) { toast(t('wz_max3')); return; } arr.push(v); }
    render();
  },
  wzVoltar: () => { S.wizard.step = Math.max(0, S.wizard.step - 1); render(); },
  wzAvancar: () => { const err = wzValida(); if (err) { toast(err); return; } if (S.wizard.step >= WZ_PASSOS - 1) salvarPerfil(); else { S.wizard.step++; render(); window.scrollTo(0, 0); } },
  wzSair: () => { S.wizard = null; S.sub = null; render(); },
  editarGym: () => { closeSheet(); S.gymDraft = null; S.sub = 'gym'; render(); window.scrollTo(0, 0); },
  gymToggle: el => {
    const s = S.gymDraft.itens, v = el.dataset.v;
    if (s.has(v)) s.delete(v); else s.add(v);
    el.setAttribute('aria-pressed', String(s.has(v)));
    const n = $('[data-a="gymSalvar"] .num'); if (n) n.textContent = '(' + s.size + ')';
  },
  gymTodos: el => { const g = EQUIP_GRUPOS[+el.dataset.g][1], s = S.gymDraft.itens, todos = g.every(r => s.has(r[0])); g.forEach(r => (todos ? s.delete(r[0]) : s.add(r[0]))); render(); },
  gymSalvar: () => salvarGym(),
  pesoAnilha: el => { const p = S.gymDraft.pesos, v = Number(el.dataset.v), k = p.anilhas.indexOf(v); if (k >= 0) { if (p.anilhas.length > 1) p.anilhas.splice(k, 1); } else p.anilhas.push(v); p.anilhas.sort((a, b) => b - a); render(); },
  pesoSet: el => { S.gymDraft.pesos[el.dataset.k] = Number(el.dataset.v); render(); },
  editarPesos: () => abrirPesos('academia'),
  pesosAba: el => { S.gymDraft.aba = el.dataset.v; render(); },
  casaPeso: el => {
    const C = S.gymDraft.casa, k = el.dataset.k, v = Number(el.dataset.v), l = C[k] = C[k] || [], i = l.indexOf(v);
    if (i >= 0) l.splice(i, 1); else l.push(v);
    l.sort((a, b) => (k === 'anilhas' ? b - a : a - b)); render();
  },
  casaPesoSet: el => { S.gymDraft.casa[el.dataset.k] = Number(el.dataset.v); render(); },
  pesosSalvar: () => salvarPesos(),
  medidasAbrir: () => abrirMedidas(),
  medidasSalvar: () => salvarMedidas(),
  pesosSair: () => sairPesos(),
  casaPesos: () => { S.casaVolta = S.casa ? { ...S.casa, carregando: false, ctl: null } : null; abrirPesos('casa'); },
  gymSair: () => { S.gymDraft = null; S.sub = null; render(); },
  tab: el => { closeSheet(); S.tab = TABS_OK.includes(el.dataset.tab) ? el.dataset.tab : 'hoje'; LS.set('td_tab', S.tab); S.sub = null; render(); window.scrollTo(0, 0); if (S.tab === 'coach') rolarChat(); },
  jsub: el => { S.jsub = el.dataset.v; render(); },
  gerar: el => abrirGerar(el.dataset.modo || 'novo'),
  confirmarNovo: () => openSheet(t('new_plan_q'), `<p>${t('new_plan_text')}</p><button class="btn block" data-a="gerar" data-modo="novo">${t('build_new')}</button><button class="btn quiet block" data-a="fecharSheet">${t('keep_cur')}</button>`),
  ajustar: () => abrirAjuste(),
  ajEx: el => { const x = $('#aj-txt'); if (x) x.value = el.dataset.v; },
  ajEnviar: () => enviarAjuste(),
  ajAplicar: () => aplicarAjuste(),
  escolherDia: () => escolherDia(),
  casaAbrir: () => abrirCasa(),
  casaNada: () => { if (!S.casa) return; S.casa.equip = []; sheetBody(casaHTML()); },
  casaEquip: el => {
    const c = S.casa; if (!c) return;
    const set = new Set(c.equip || []), v = el.dataset.v;
    if (set.has(v)) set.delete(v); else set.add(v);
    c.equip = set.size ? CASA_EQUIP.map(e => e[0]).filter(id => set.has(id)) : null; sheetBody(casaHTML());
  },
  casaTempo: el => { if (!S.casa) return; S.casa.tempo = Number(el.dataset.v); sheetBody(casaHTML()); },
  casaOnde: el => { if (!S.casa) return; S.casa.onde = el.dataset.v === 'casa' ? 'casa' : 'academia'; sheetBody(casaHTML()); },
  casaObjetivo: el => { if (!S.casa) return; S.casa.objetivo = el.dataset.v; sheetBody(casaHTML()); },
  casaTipo: el => { if (!S.casa) return; S.casa.tipo = el.dataset.v; sheetBody(casaHTML()); },
  /* "today's plan" and "full body" stand alone; the muscle groups can be combined */
  casaMusc: el => {
    const c = S.casa; if (!c) return;
    const v = el.dataset.v;
    if (v === 'plano' || v === 'corpo') c.musc = c.musc.includes(v) ? [] : [v];
    else {
      const set = new Set(c.musc.filter(m => m !== 'plano' && m !== 'corpo'));
      if (set.has(v)) set.delete(v); else set.add(v);
      c.musc = FOCOS.map(f => f[0]).filter(id => set.has(id));
    }
    sheetBody(casaHTML());
  },
  casaGerar: () => gerarCasa(),
  /* physical assessment */
  avAbrir: () => abrirAval(),
  /* re-assessments: what is due, or what the person picks */
  reavAbrir: () => abrirReaval(),
  reavDepois: () => { adiarReav(S.me); render(); toast(t('rv_later_ok')); },
  avComp: el => { const a = S.aval; if (!a || el.disabled) return; const v = el.dataset.v, k = a.comps.indexOf(v); if (k >= 0) a.comps.splice(k, 1); else a.comps.push(v); render(); },
  avSaude: el => {
    const a = S.aval; if (!a) return;
    a.saudeMudou = el.dataset.v === '1';
    /* something changed: the health questions again, from scratch; nothing changed: back to how it was */
    if (a.saudeMudou) { a.parq = PARQ.map(() => null); a.leve = false; a.liberado = false; }
    else { a.leve = a.leveAnt; a.liberado = a.liberadoAnt; if (a.leve) a.comps = a.comps.filter(k => k !== 'forca' && k !== 'resist'); }
    render();
  },
  avSet: el => {
    const a = S.aval; if (!a) return;
    const k = el.dataset.k, v = el.dataset.v;
    if (k === 'onde') a.onde = v === 'casa' ? 'casa' : 'academia';
    else if (k === 'leve' || k === 'liberado') { a.leve = k === 'leve'; a.liberado = k === 'liberado'; }
    else if (k === 'cardioTeste') { avTimerFim(); a.cardioTeste = v === 'degrau' ? 'degrau' : 'rockport'; }
    else if (k === 'alcanceLado') a.alcanceLado = a.alcanceLado === v ? null : v;
    render();
  },
  avParq: el => { const a = S.aval; if (!a) return; a.parq[+el.dataset.k] = el.dataset.v === '1'; if (!a.parq.some(Boolean)) { a.leve = false; a.liberado = false; } render(); },
  avDor: el => { const a = S.aval; if (!a) return; const id = el.dataset.v, k = a.dores.findIndex(d => d.id === id); if (k >= 0) a.dores.splice(k, 1); else a.dores.push({ id, nivel: 'leve' }); render(); },
  avDorNada: () => { if (S.aval) { S.aval.dores = []; render(); } },
  avDorNivel: el => { const d = S.aval && S.aval.dores.find(x => x.id === el.dataset.k); if (d) { d.nivel = el.dataset.v; render(); } },
  avGosto: el => { const a = S.aval; if (!a) return; const v = el.dataset.v, k = a.gostos.indexOf(v); if (k >= 0) a.gostos.splice(k, 1); else a.gostos.push(v); render(); },
  avSexo: el => { if (S.aval) { S.aval.medidas.sexo = el.dataset.v; render(); } },
  avCostas: el => { const a = S.aval; if (!a) return; const v = Number(el.dataset.v), k = el.dataset.k === 'costasE' ? 'costasE' : 'costasD'; a[k] = a[k] === v ? null : v; render(); },
  avObs: el => { const a = S.aval; if (!a) return; const l = a.agachObs || [], v = el.dataset.v, k = l.indexOf(v); if (k >= 0) l.splice(k, 1); else l.push(v); a.agachObs = l; render(); },
  avObsNada: () => { if (S.aval) { S.aval.agachObs = []; render(); } },
  avLiftTroca: el => { const f = S.aval && S.aval.forca[+el.dataset.k]; if (!f || f.ids.length < 2) return; f.id = f.ids[(f.ids.indexOf(f.id) + 1) % f.ids.length]; render(); },
  avLiftRir: el => { const f = S.aval && S.aval.forca[+el.dataset.k]; if (f) { f.rir = Number(el.dataset.v); render(); } },
  avCrono: el => avCrono(el.dataset.v),
  avPararCrono: () => avParar(false),
  avPararPrancha: () => avParar(true),
  avAvancar: () => { if (S.aval) avAvancar(); },
  avVoltar: () => { const a = S.aval; if (!a) return; avTimerFim(); a.i = Math.max(0, a.i - 1); render(); window.scrollTo(0, 0); },
  avSair: () => openSheet(t('av_exit_q'), `<p>${t('av_exit_text')}</p><button class="btn danger block" data-a="avSairSim">${t('av_exit')}</button><button class="btn quiet block" data-a="fecharSheet">${t('cancel')}</button>`),
  avSairSim: () => { avTimerFim(); S.aval = null; S.sub = null; closeSheet(); render(); window.scrollTo(0, 0); },
  avIA: () => lerAvaliacao(),
  avPlano: () => {
    const pr = progresso(S.me), temGym = S.gym && (S.gym.itens || []).length;
    S.aval = null; S.sub = null;
    if (!temGym) { ACT.editarGym(); return; }
    S.tab = 'plano'; LS.set('td_tab', 'plano'); render(); window.scrollTo(0, 0);
    abrirGerar(pr && pr.completo ? 'proximo' : 'novo');
  },
  avConcluir: () => { avTimerFim(); S.aval = null; S.sub = null; render(); window.scrollTo(0, 0); },
  casaComecar: () => iniciarTreinoCasa(),
  casaVoltar: () => { limparCasa(S.me); render(); window.scrollTo(0, 0); toast(t('dif_back_done')); },
  iniciar: el => iniciarTreino(+el.dataset.dia),
  ok: el => marcarSerie(+el.dataset.i, +el.dataset.j),
  maisSerie: el => { const x = live(el), u = x.sets[x.sets.length - 1]; x.sets.push({ kg: u ? u.kg : null, reps: null, ok: false }); saveLiveSoon(); refreshEx(+el.dataset.i); atualizarDescanso(); },
  menosSerie: el => { const x = live(el); if (x.sets.length > 1) { x.sets.pop(); saveLiveSoon(); refreshEx(+el.dataset.i); atualizarDescanso(); } },
  pular: el => { live(el).pulado = true; saveLiveSoon(); refreshEx(+el.dataset.i); atualizarDescanso(); },
  despular: el => { live(el).pulado = false; saveLiveSoon(); refreshEx(+el.dataset.i); atualizarDescanso(); },
  tecnica: el => abrirTecnica(+el.dataset.i),
  guia: el => abrirGuia(el.dataset.id, el.dataset.nome || ''),
  legal: el => abrirLegal(el.dataset.v),
  apagarTudo: () => pedirApagarDados(),
  apagarTudoSim: () => apagarTudo(),
  wzAceite: () => { const d = S.wizard.d; d.aceite = aceitouPerfil(d) ? null : { v: ACEITE_V, em: Date.now() }; render(); },
  aceiteOk: () => registrarAceite(),
  aceiteVoltar: () => pedirAceite(true),
  exPerguntar: el => abrirPergunta(el.dataset.i != null ? { i: +el.dataset.i } : { id: el.dataset.id, nome: el.dataset.nome || '' }),
  exqChip: el => perguntarEx(el.dataset.v),
  exqEnviar: () => perguntarEx(($('#exqTxt') || {}).value),
  exqParar: () => { if (S.exq && S.exq.ctl) S.exq.ctl.abort(); },
  exqPeso: el => usarPesoExq(el.dataset.kg),
  exqTrocar: el => trocarExq(el.dataset.id),
  exqOuvir: () => ouvirExq(),
  figPausa: () => pausarFigura(),
  figGirar: () => girarFigura(),
  heroiEditar: () => abrirCriador(),
  heroiSet: el => { if (!S.heroiDraft) return; S.heroiDraft[el.dataset.k] = el.dataset.v; if (el.dataset.k === 'corpo' && el.dataset.v === 'f') S.heroiDraft.barba = ''; atualizarCriador(); },
  heroiSalvar: () => salvarHeroi(),
  arsVer: el => abrirItem(el.dataset.id),
  arsEquipar: el => equiparItem(el.dataset.id, null, el.dataset.fica ? el : null),
  arsTirar: el => equiparItem(null, el.dataset.v),
  arsFiltro: el => { S.arsFiltro = S.arsFiltro === el.dataset.v && el.classList.contains('ars-slot') ? 'todos' : el.dataset.v; render(); },
  arsAbrir: () => { closeSheet(); S.tab = 'jornada'; S.jsub = 'arsenal'; LS.set('td_tab', 'jornada'); render(); window.scrollTo(0, 0); },
  batalhaPular: () => { Batalha.fim = true; },
  ritmo: () => iniciarRitmo(Guia.id),
  guiaDeNovo: () => { const el = $('#guiaIA'); if (el) el.innerHTML = `<p class="msg think">${t('guide_writing')}</p>`; carregarAula(); },
  explicarPlano: () => pedirExplicacao(),
  trocarLive: el => abrirTroca({ scope: 'live', i: +el.dataset.i }),
  travaTrocar: el => travaTrocar(+el.dataset.i),
  trocarPlano: el => abrirTroca({ scope: 'plano', dia: +el.dataset.dia, i: +el.dataset.i }),
  swapMotivo: el => { const w = S.swap; w.motivo = w.motivo === el.dataset.v ? '' : el.dataset.v; if (w.ctx.scope === 'live' && w.motivo) w.escopo = w.motivo === 'ocupado' ? 'hoje' : 'plano'; sheetBody(swapHTML()); },
  swapEscopo: el => { S.swap.escopo = el.dataset.v; sheetBody(swapHTML()); },
  swapIA: () => pedirTrocaIA(),
  swapEscolher: el => aplicarTroca(el.dataset.id),
  restMais: () => { if (Rest.go || Rest.end <= Date.now()) startRest(15, Rest.fala ? Rest.label : t('more15'), Rest.fala); else { Rest.end += 15000; restNativo(); tickRest(); } },
  restFechar: () => stopRest(),
  finalizar: () => abrirFinalizar(),
  finSens: el => { S.finNota = ($('#fin-nota') || {}).value || ''; S.finSens = el.dataset.v; sheetBody(finHTML()); },
  salvarTreino: () => salvarTreino(),
  descartar: () => openSheet(t('discard_q'), `<p>${t('discard_text')}</p><button class="btn danger block" data-a="descartarSim">${t('discard')}</button><button class="btn quiet block" data-a="fecharSheet">${t('keep_training')}</button>`),
  descartarSim: () => { const pid = S.live && S.live.pid; S.live = null; stopRest(); stopWakeLock(); if (pid) Store.del('aovivo/' + pid).catch(() => {}); closeSheet(); render(); },
  fecharSheet: () => closeSheet(),
  chatEnviar: () => enviarChat(($('#chatTxt') || {}).value),
  chatChip: el => enviarChat(el.dataset.v),
  chatStop: () => { if (S.chatCtl) S.chatCtl.abort(); },
  limparChat: () => openSheet(t('clear_q'), `<p>${t('clear_text')}</p><button class="btn danger block" data-a="limparChatSim">${t('clear_chat')}</button>`),
  limparChatSim: () => { S.chat[S.me] = []; if (S.canWrite) Store.set('conversas/' + S.me, { msgs: [], atualizadoEm: Date.now() }).catch(() => {}); closeSheet(); render(); },
  apagarSessao: el => openSheet(el.dataset.col === 'cardio' ? t('delete_q_cardio') : t('delete_q_workout'), `<p>${t('delete_text')}</p><button class="btn danger block" data-a="apagarSessaoSim" data-col="${el.dataset.col === 'cardio' ? 'cardio' : 'sessoes'}" data-id="${esc(el.dataset.id)}">${t('delete')}</button>`),
  apagarSessaoSim: async el => { const id = el.dataset.id, col = el.dataset.col === 'cardio' ? 'cardio' : 'sessoes'; try { await remove(col + '/' + id); } catch { return; } S[col] = S[col].filter(s => s._id !== id); closeSheet(); render(); },
  cardioAbrir: el => abrirCardio(el.dataset.k),
  cfSess: el => { S.cform.sess = Number(el.dataset.v); prefillCardio(cardioSemanaInfo(S.me)); sheetBody(cardioHTML()); },
  cfModo: el => { S.cform.modo = el.dataset.v; sheetBody(cardioHTML()); },
  cfEsforco: el => { S.cform.esforco = Number(el.dataset.v); sheetBody(cardioHTML()); },
  cfAlvo: el => { S.cform.alvoResp = Number(el.dataset.v); sheetBody(cardioHTML()); },
  alvoAj: el => { mudarAlvo(el.dataset.m, 'aj', Number(el.dataset.d)); if (el.closest('#sheet')) sheetBody(setupHTML()); else render(); },
  alvoEsc: el => { mudarAlvo(el.dataset.m, 'esc', Number(el.dataset.d)); if (el.closest('#sheet')) sheetBody(setupHTML()); else render(); },
  cardioGuia: el => abrirCardioGuia(el.dataset.volta),
  sgIr: () => abrirSugestao(),
  sgOutra: () => { const n = sugestoesCardio(S.me).length || 1; S.sgIdx = ((S.sgIdx || 0) + 1) % n; render(); const c = $('#sgCard'); if (c) c.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); },
  cgVoltar: () => { const s = S.setup; if (s && PROTO[s.id]) openSheet(L3(PROTO[s.id].nome), setupHTML()); else closeSheet(); },
  cfSalvar: () => salvarCardio(),
  stModo: el => { estudioState().modo = el.dataset.v; render(); },
  stConteudo: el => { const st = estudioState(), c = CONTEUDOS.find(x => x[0] === el.dataset.v); st.conteudo = c[0]; st.minutos = c[1]; st.rodadas = null; render(); },
  stMin: el => { const st = estudioState(); st.minutos = clamp(st.minutos + Number(el.dataset.d) * 5, 15, 180); st.conteudo = (CONTEUDOS.find(x => x[1] === st.minutos) || [''])[0]; st.rodadas = null; render(); },
  stEstilo: el => { const st = estudioState(); st.estilo = el.dataset.v; st.rodadas = null; render(); },
  stRod: el => { const st = estudioState(), p = PROTO[st.estilo]; st.rodadas = clamp(montarAssistir(st).param + Number(el.dataset.d), p.min, p.max); render(); },
  stEncher: () => { const st = estudioState(); st.encher = !st.encher; render(); },
  stMaq: el => { estudioState().maqW = el.dataset.v; render(); },
  stProtoL: el => { estudioState().protoL = el.dataset.v; render(); },
  stIniciarW: () => iniciarAssistir(),
  protoAbrir: el => abrirProto(el.dataset.id, el.dataset.k),
  suParam: el => { const s = S.setup, p = PROTO[s.id]; s.param = clamp(s.param + Number(el.dataset.d) * (p.modo === 'dur' ? 5 : 1), p.min, p.max); sheetBody(setupHTML()); },
  suMaq: el => { S.setup.maq = el.dataset.v; sheetBody(setupHTML()); },
  somToggle: () => { proximoAlerta(); if (S.setup && !$('#sheet').hidden) sheetBody(setupHTML()); else render(); },
  testarSom: () => testarSom(),
  vozVel: el => { LS.set('ij_voz_vel', el.dataset.v); if (S.ajustes) { sheetBody(ajustesHTML()); statusSegundoPlano(); } testarSom(); },
  vozInstalar: () => { Nat.safe('vozInstalar', { lang: LOC() }); },
  vozConfig: () => { Nat.safe('vozConfig'); },
  vozGoogle: () => { Nat.safe('openApp', { url: 'https://play.google.com/store/apps/details?id=com.google.android.tts', pkg: 'com.android.vending', preferUrl: true }); },
  vozResolver: () => { S.vozFalta = false; LS.set('ij_voz_aviso', Date.now() + 7 * 864e5); render(); abrirAjustes(); },
  vozDepois: () => { S.vozFalta = false; LS.set('ij_voz_aviso', Date.now() + 7 * 864e5); render(); },
  suIniciar: () => { const s = S.setup; closeSheet(); iniciarDeConfig(s.id, s.param, s.maq, s.sessao, segsSetup()); },
  plPausa: () => pausarPlayer(),
  plPular: () => pularSeg(),
  plSom: () => { proximoAlerta(); unlockAudio(); syncNativo(); tickPlayer(true); if (vozLigada()) VOZ.falar(nomeAlerta()); },
  plFim: () => terminarPlayer(false),
  forcarAbrir: () => { if (S.forceReady) S.forceReady(); },
  /* tutorial */
  tourProximo: () => tourProximo(),
  tourVoltar: () => tourVoltar(),
  tourPular: () => tourFechar(false),
  tourLang: el => tourLang(el.dataset.v),
  tourRever: () => tourRever(),
};
const INP = {
  wz: el => {
    S.wizard.d[el.dataset.k] = el.value;
    if (['sexo', 'idade', 'peso', 'altura', 'cintura', 'pescoco', 'quadril'].includes(el.dataset.k)) atualizaComposicao('#wz-comp', S.wizard.d);
  },
  medida: el => { if (!S.medidas) return; S.medidas[el.dataset.k] = el.value; atualizaComposicao('#bc-res', { ...(perfil() || {}), ...S.medidas }); },
  gymOutros: el => { S.gymDraft.outros = el.value; },
  casaPedido: el => { if (S.casa) S.casa.pedido = el.value.slice(0, 300); },
  av: el => { if (S.aval) S.aval[el.dataset.k] = el.value.slice(0, 300); },
  avMedida: el => { const a = S.aval; if (!a) return; a.medidas[el.dataset.k] = el.value; atualizaComposicao('#av-comp', { ...(perfil() || {}), ...a.medidas }); },
  avLift: el => {
    const k = +el.dataset.k, f = S.aval && S.aval.forca[k]; if (!f) return;
    f[el.dataset.c === 'reps' ? 'reps' : 'kg'] = el.value;
    const o = $('#av-e1-' + k), kg = nAv(f.kg), r = nAv(f.reps);
    if (o) o.textContent = kg > 0 && r > 0 ? t('av_e1rm', { n: fmtKg(Math.round(e1rmRIR(kg, Math.round(r), f.rir))) }) : '';
  },
  kg: el => {
    const i = +el.dataset.i, j = +el.dataset.j, x = S.live.exs[i], v = parseNum(el.value);
    x.sets[j].kg = v; x.sets[j].manual = true;
    for (let k = j + 1; k < x.sets.length; k++) if (!x.sets[k].ok) { x.sets[k].kg = v; const o = $(`#kg-${i}-${k}`); if (o) o.value = el.value; }
    saveLiveSoon(); atualizarDescanso();
  },
  reps: el => { const v = parseNum(el.value); live(el).sets[+el.dataset.j].reps = v == null ? null : Math.round(v); saveLiveSoon(); atualizarDescanso(); },
  chatTxt: el => { S.chatDraft = el.value; },
  exqTxt: el => { if (S.exq) S.exq.rascunho = el.value; },
  cf: el => { if (S.cform) S.cform[el.dataset.k] = el.value; },
  heroiNome: el => { if (S.heroiDraft) S.heroiDraft.nome = el.value; },
  heroiPremio: el => { if (S.heroiDraft) S.heroiDraft.premio = el.value; },
};
document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]');
  if (el && ACT[el.dataset.a] && !el.disabled) { e.preventDefault(); ACT[el.dataset.a](el, e); return; }
  if (Tour.on) { completarTexto(); return; }
  if (e.target.id === 'sheet') closeSheet();
});
document.addEventListener('input', e => { const el = e.target.closest('[data-in]'); if (el && INP[el.dataset.in]) INP[el.dataset.in](el, e); });
document.addEventListener('change', e => { const el = e.target.closest('[data-in="formaVideo"]'); if (el) analisarForma(el); });
document.addEventListener('keydown', e => {
  if (Tour.on) { if (e.key === 'Escape') tourFechar(false); else if (e.key === 'ArrowRight') tourProximo(); else if (e.key === 'ArrowLeft') tourVoltar(); return; }
  if (e.key === 'Escape') closeSheet();
});

/* ---------- start ---------- */
function use(name) {
  try { return window.claude && typeof window.claude.use === 'function' ? window.claude.use(name).catch(() => null) : Promise.resolve(null); }
  catch { return Promise.resolve(null); }
}
async function boot() {
  if (await restaurarCopia()) { location.reload(); return; }
  if (atualizacaoNoInicio(boot)) return;
  setLang(LS.get('td_lang') || 'en');
  aplicarTema();
  if (!TABS_OK.includes(S.tab)) S.tab = S.tab === 'evolucao' ? 'jornada' : 'hoje';
  render();
  const [db, sample, user] = await Promise.all([use('db'), use('sample'), use('user')]);
  Store.init(db); S.mode = Store.mode; AI.fn = sample || (CHAVE.get() ? iaComChave : null);
  if (db && user) { try { S.canWrite = (await user.can('data.write')) !== false; } catch { S.canWrite = true; } }
  startSync();
  iniciarNativo();
}
boot();

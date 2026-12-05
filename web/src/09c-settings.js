/* ---------- Settings: language, look, AI key, alerts, backup, version ---------- */
I.gear = SV('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>');
const REPO = 'wsqm1990-collab/iron-journey';
const APK_URL = `https://github.com/${REPO}/releases/latest/download/Swordbell.apk`;
const PLAY_URL = 'https://play.google.com/store/apps/details?id=com.wsqm1990.ironjourney';
const versaoTexto = () => (Number(window.IJ_BUILD) ? '1.0.' + window.IJ_BUILD : 'dev');
Object.assign(STR, {
  settings: ['Settings', 'Configurações', 'Ajustes'], appearance: ['Appearance', 'Aparência', 'Apariencia'], open_settings: ['Open Settings', 'Abrir Configurações', 'Abrir Ajustes'],
  ai_coach: ['AI coach', 'Treinador com IA', 'Entrenador con IA'],
  key_why: ['The app works without it, with a built-in plan. With your own Anthropic key, the coach builds a fully personalized plan, adjusts it when you ask, explains technique and answers anything. You pay Anthropic only for what you use, usually a few cents per question.', 'O app funciona sem ela, com um plano embutido. Com a sua própria chave da Anthropic, o treinador monta um plano totalmente personalizado, ajusta quando você pede, explica a execução e responde qualquer dúvida. Você paga à Anthropic só pelo que usar, normalmente alguns centavos por pergunta.', 'La app funciona sin ella, con un plan integrado. Con tu propia clave de Anthropic, el entrenador crea un plan totalmente personalizado, lo ajusta cuando lo pides, explica la técnica y responde cualquier duda. Pagas a Anthropic solo por lo que uses, normalmente unos céntimos por pregunta.'],
  key_s1: ['Open platform.claude.com and sign in (or create an account).', 'Abra platform.claude.com e entre (ou crie uma conta).', 'Abre platform.claude.com e inicia sesión (o crea una cuenta).'],
  key_s2: ['In platform.claude.com/settings/billing, tap Buy credits and add a little credit.', 'Em platform.claude.com/settings/billing, toque em Buy credits e coloque um pouco de crédito.', 'En platform.claude.com/settings/billing, toca Buy credits y añade un poco de crédito.'],
  key_s3: ['In platform.claude.com/settings/keys, tap Create key, choose the Default workspace, copy the key and paste it below.', 'Em platform.claude.com/settings/keys, toque em Create key, escolha o workspace Default, copie a chave e cole aqui embaixo.', 'En platform.claude.com/settings/keys, toca Create key, elige el workspace Default, copia la clave y pégala abajo.'],
  key_label: ['Your Anthropic API key', 'Sua chave de API da Anthropic', 'Tu clave de API de Anthropic'], key_save: ['Save and test', 'Salvar e testar', 'Guardar y probar'],
  key_testing: ['Testing the key...', 'Testando a chave...', 'Probando la clave...'], key_ok: ['Key works. The AI coach is on.', 'A chave funciona. O treinador com IA está ligado.', 'La clave funciona. El entrenador con IA está activo.'],
  key_on: ['AI coach on', 'Treinador com IA ligado', 'Entrenador con IA activo'], key_remove: ['Remove key', 'Remover chave', 'Quitar clave'], key_removed: ['Key removed from this phone.', 'Chave removida deste celular.', 'Clave eliminada de este móvil.'],
  key_empty: ['Paste the key first.', 'Cole a chave primeiro.', 'Pega la clave primero.'], key_stays: ['The key stays only on this phone.', 'A chave fica só neste celular.', 'La clave se queda solo en este móvil.'],
  alerts_mode: ['During cardio and rest', 'No cardio e no descanso', 'En el cardio y el descanso'],
  vz_lingua: ['English', 'português', 'español'],
  vz_speed: ['Voice speed', 'Velocidade da voz', 'Velocidad de la voz'], vz_devagar: ['Calm', 'Devagar', 'Despacio'], vz_normal: ['Normal', 'Normal', 'Normal'],
  vz_ok: ['The voice speaks {l} on this phone.', 'A voz fala {l} neste celular.', 'La voz habla {l} en este móvil.'],
  vz_missing: ['This phone has no {l} voice installed, so it reads with an English accent and can say numbers wrong.', 'Este celular não tem a voz em {l} instalada, por isso ela lê com sotaque de inglês e pode falar números errado.', 'Este móvil no tiene la voz en {l} instalada, por eso lee con acento inglés y puede decir mal los números.'],
  vz_get: ['Download the {l} voice', 'Baixar a voz em {l}', 'Descargar la voz en {l}'], vz_google: ['Install Google\'s voice', 'Instalar a voz do Google', 'Instalar la voz de Google'],
  vz_settings: ['Open the phone\'s voice settings', 'Abrir as configurações de voz do celular', 'Abrir los ajustes de voz del móvil'],
  vz_banner: ['The app\'s voice has no {l} on this phone yet: it reads with an English accent.', 'A voz do app ainda não tem {l} neste celular: ela lê com sotaque de inglês.', 'La voz de la app aún no tiene {l} en este móvil: lee con acento inglés.'],
  vz_fix: ['Fix it', 'Resolver', 'Resolver'],
  duck_label: ['Lower the show\'s volume while the voice talks', 'Baixar o som da série enquanto a voz fala', 'Bajar el volumen de la serie mientras habla la voz'],
  bg_title: ['So alerts keep coming while you watch something:', 'Para os avisos continuarem enquanto você assiste:', 'Para que los avisos sigan mientras ves algo:'],
  bg_notif: ['Notifications allowed', 'Notificações permitidas', 'Notificaciones permitidas'], bg_battery: ['Running in the background allowed', 'Funcionar em segundo plano permitido', 'Funcionar en segundo plano permitido'],
  bg_note: ['If the phone ever cuts the voice mid-workout, open Settings > Apps > Swordbell > Battery and choose "Unrestricted" (or turn on autostart).', 'Se o celular cortar a voz no meio do treino, abra Configurações > Apps > Swordbell > Bateria e escolha "Sem restrições" (ou ative a inicialização automática).', 'Si el móvil corta la voz a mitad del entrenamiento, abre Ajustes > Apps > Swordbell > Batería y elige "Sin restricciones" (o activa el inicio automático).'],
  bg_note_ios: ['On iPhone the voice keeps going behind other apps on its own. Just don\'t close Swordbell by swiping it up while you train.', 'No iPhone a voz continua por trás de outros apps sozinha. Só não feche o Swordbell arrastando para cima durante o treino.', 'En el iPhone la voz sigue detrás de otras apps sola. Solo no cierres Swordbell deslizándolo hacia arriba mientras entrenas.'],
  backup_note_ios: ['Your workouts are saved only on this iPhone. Save a copy now and then (to iCloud Drive, for example) so you never lose them.', 'Seus treinos ficam salvos só neste iPhone. Salve uma cópia de vez em quando (no iCloud Drive, por exemplo) para nunca perder.', 'Tus entrenamientos se guardan solo en este iPhone. Guarda una copia de vez en cuando (en iCloud Drive, por ejemplo) para no perderlos nunca.'],
  need_tf: ['A new version of the app is waiting in TestFlight.', 'Uma versão nova do app está esperando no TestFlight.', 'Una versión nueva de la app te espera en TestFlight.'], open_tf: ['Open TestFlight', 'Abrir TestFlight', 'Abrir TestFlight'],
  allow: ['Allow', 'Permitir', 'Permitir'],
  backup: ['Backup', 'Cópia de segurança', 'Copia de seguridad'],
  backup_note: ['Your workouts are saved only on this phone. Save a copy now and then (to Google Drive, for example) so you never lose them.', 'Seus treinos ficam salvos só neste celular. Salve uma cópia de vez em quando (no Google Drive, por exemplo) para nunca perder.', 'Tus entrenamientos se guardan solo en este móvil. Guarda una copia de vez en cuando (en Google Drive, por ejemplo) para no perderlos.'],
  backup_save: ['Save a copy', 'Salvar uma cópia', 'Guardar una copia'], backup_restore: ['Restore from a copy', 'Restaurar de uma cópia', 'Restaurar desde una copia'],
  backup_bad: ['That file isn\'t an Swordbell copy.', 'Esse arquivo não é uma cópia do Swordbell.', 'Ese archivo no es una copia de Swordbell.'], backup_fail: ['Couldn\'t create the copy. Try again.', 'Não deu para criar a cópia. Tente de novo.', 'No se pudo crear la copia. Inténtalo de nuevo.'],
  restore_q: ['Replace everything on this phone with the copy from {d}? Workouts saved after that date will be lost.', 'Trocar tudo deste celular pela cópia de {d}? Treinos salvos depois dessa data serão perdidos.', '¿Reemplazar todo en este móvil por la copia del {d}? Se perderán los entrenamientos guardados después de esa fecha.'],
  restore_yes: ['Restore', 'Restaurar', 'Restaurar'],
  version_x: ['Swordbell {v} · updates install by themselves', 'Swordbell {v} · as atualizações chegam sozinhas', 'Swordbell {v} · las actualizaciones se instalan solas'],
  updating: ['Updating Swordbell...', 'Atualizando o Swordbell...', 'Actualizando Swordbell...'],
  check_updates: ['Check for updates', 'Procurar atualização', 'Buscar actualización'], checking: ['Looking for a new version...', 'Procurando versão nova...', 'Buscando una versión nueva...'],
  up_to_date: ['You have the latest version ({v}).', 'Você já está na versão mais nova ({v}).', 'Ya tienes la versión más reciente ({v}).'], update_failed: ['Couldn\'t check for updates. Check your internet.', 'Não deu para procurar atualização. Confira a internet.', 'No se pudo buscar actualizaciones. Revisa tu internet.'], updated_to: ['Updated to version {v}.', 'Atualizado para a versão {v}.', 'Actualizado a la versión {v}.'],
  need_apk: ['A new version needs a quick reinstall.', 'Uma versão nova precisa de uma reinstalação rápida.', 'Una versión nueva necesita una reinstalación rápida.'], get_apk: ['Download', 'Baixar', 'Descargar'],
  need_store: ['A new version of the app is waiting on Google Play.', 'Uma versão nova do app está esperando na Play Store.', 'Una versión nueva de la app te espera en Google Play.'], open_store: ['Open Play Store', 'Abrir Play Store', 'Abrir Play Store'],
  coach_need_key: ['The chat coach uses AI. Add your Anthropic key in Settings to talk to it. Your plan, workouts and journey work without it.', 'O treinador do chat usa IA. Coloque sua chave da Anthropic nas Configurações para conversar com ele. O plano, os treinos e a jornada funcionam sem ela.', 'El entrenador del chat usa IA. Añade tu clave de Anthropic en Ajustes para hablar con él. Tu plan, tus entrenamientos y la jornada funcionan sin ella.'],
  plan_local_note: ['Built-in coach: a solid evidence-based plan right away. Add your AI key in Settings for a plan tailored by AI.', 'Treinador embutido: um plano sólido, baseado em evidências, na hora. Coloque sua chave de IA nas Configurações para um plano feito sob medida pela IA.', 'Entrenador integrado: un plan sólido y basado en evidencia al instante. Añade tu clave de IA en Ajustes para un plan a medida hecho por IA.'],
});

function abrirAjustes() { S.ajustes = true; openSheet(t('settings'), ajustesHTML(), () => { S.ajustes = false; }); statusSegundoPlano(); }
/* ---------- the phone's voice: does it speak the app's language? ----------
   Android reads the text with the phone's text-to-speech engine. When that engine has no voice for the
   app's language it reads Portuguese with an English voice: fast, hard to follow, numbers said wrong.
   The app (from version 5 of the installed shell) switches to Google's engine when it can, and tells here. */
async function vozInfo() {
  if (!Nat.on || Nat.ios) return null;
  let v = await Nat.safe('vozInfo', { lang: LOC() });
  if (v && v.ready === false && !v.failed) { await new Promise(r => setTimeout(r, 1500)); v = await Nat.safe('vozInfo', { lang: LOC() }); }
  return v && typeof v.avail === 'number' ? v : null;
}
const vozFalta = v => !!(v && v.avail < 0);
async function statusVoz() {
  const el0 = $('#vozStatus');
  if (!el0) return;
  const v = await vozInfo(), el = $('#vozStatus');
  if (!el || !v) return;
  const lingua = t('vz_lingua');
  el.innerHTML = !vozFalta(v) ? `<p class="xs muted">✓ ${esc(t('vz_ok', { l: lingua }))}</p>`
    : `<div class="note warn stack" style="gap:8px"><p class="small" style="margin:0">${esc(t('vz_missing', { l: lingua }))}</p>
      ${v.google ? `<button class="btn small block" data-a="vozInstalar">${esc(t('vz_get', { l: lingua }))}</button>` : `<button class="btn small block" data-a="vozGoogle">${t('vz_google')}</button>`}
      <button class="btn quiet small block" data-a="vozConfig">${t('vz_settings')}</button></div>`;
}
function ajustesHTML() {
  const k = CHAVE.get();
  const ia = k
    ? `<p class="small"><b style="color:var(--ok)">✓ ${t('key_on')}</b> · <span class="muted num">${esc(k.slice(0, 10))}…${esc(k.slice(-4))}</span></p><button class="btn ghost block" data-a="chaveRemover">${t('key_remove')}</button>`
    : `<p class="small muted">${t('key_why')}</p><ol class="small stack" style="margin:0;padding-left:20px"><li>${t('key_s1')}</li><li>${t('key_s2')}</li><li>${t('key_s3')}</li></ol>
       <label class="f" for="key-in">${t('key_label')}<input class="inp" id="key-in" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="sk-ant-..."></label>
       <button class="btn block" data-a="chaveSalvar">${t('key_save')}</button><p class="xs muted">${t('key_stays')}</p><div id="keyMsg"></div>`;
  return `<div class="stack">
    <div class="stack"><p class="eyebrow">${t('language')}</p><div class="seg">${LANGS.map(([c, n]) => `<button data-a="setIdioma" data-v="${c}" aria-pressed="${LANG() === c}">${n}</button>`).join('')}</div></div>
    <div class="stack"><p class="eyebrow">${t('appearance')}</p><div class="seg">${TEMAS.map(([v, n]) => `<button data-a="setTema" data-v="${v}" aria-pressed="${temaAtual() === v}">${esc(L3(n))}</button>`).join('')}</div></div>
    <div class="card pad stack"><h3 class="h3">${t('ai_coach')}</h3>${ia}</div>
    <div class="card pad stack"><h3 class="h3">${t('tour_title')}</h3><p class="small muted">${t('tour_set_text')}</p><button class="btn ghost block" data-a="tourRever">${t('tour_replay')}</button></div>
    <div class="card pad stack"><h3 class="h3">${t('alerts')}</h3>
      <div class="row between"><span class="small">${t('alerts_mode')}</span><button class="chip" data-a="somToggleAj" aria-pressed="true">${nomeAlerta()}</button></div>
      <div class="row between" style="gap:12px"><span class="small">${t('duck_label')}</span><button class="chip" data-a="duckToggle" aria-pressed="${duckOn()}">${duckOn() ? t('on') : t('off')}</button></div>
      <div class="row between" style="gap:12px"><span class="small">${t('vz_speed')}</span><div class="seg" style="flex:none">${Object.keys(VOZ_VEL).map(v => `<button data-a="vozVel" data-v="${v}" aria-pressed="${vozVel() === v}">${t('vz_' + v)}</button>`).join('')}</div></div>
      <button class="btn ghost block" data-a="testarSom">${t('test_sound')}</button>
      ${Nat.on && !Nat.ios ? '<div id="vozStatus" class="stack"></div>' : ''}
      ${Nat.on ? '<div id="bgStatus" class="stack"></div>' : ''}
    </div>
    <div class="card pad stack"><h3 class="h3">${t('backup')}</h3><p class="small muted">${t(Nat.ios ? 'backup_note_ios' : 'backup_note')}</p>
      <button class="btn ghost block" data-a="backupSalvar">${t('backup_save')}</button>
      <label class="btn ghost block" for="backupIn">${t('backup_restore')}</label><input type="file" id="backupIn" accept="application/json,.json" hidden>
    </div>
    <div class="card pad stack"><h3 class="h3">${t('legal_title')}</h3>
      <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn ghost small" data-a="legal" data-v="privacidade">${t('privacy')}</button><button class="btn ghost small" data-a="legal" data-v="termos">${t('terms')}</button></div>
      <button class="btn danger block" data-a="apagarTudo">${t('delete_data')}</button>
    </div>
    <details class="box"><summary>${t('art_credits')}</summary><div class="in stack"><p class="small">${esc(t('art_credits_text', { l: LPC_LICENCAS.join(', ') }))}</p><p class="xs muted">${esc(LPC_AUTORES.join(' · '))}</p><p class="xs muted">lpc.opengameart.org · github.com/LiberatedPixelCup/Universal-LPC-Spritesheet-Character-Generator</p><p class="xs muted">3D · MakeHuman (CC0) · makehumancommunity.org</p></div></details>
    <div class="row between" style="gap:12px"><p class="xs muted num" style="margin:0">${t('version_x', { v: versaoTexto() })}</p>${Nat.on ? `<button class="btn quiet small" data-a="checarAgora">${t('check_updates')}</button>` : ''}</div>
  </div>`;
}
async function statusSegundoPlano() {
  statusVoz();
  if (!Nat.on || !$('#bgStatus')) return;
  const [n, b] = await Promise.all([Nat.safe('notifStatus'), Nat.safe('batteryStatus')]);
  const el = $('#bgStatus');
  if (!el) return;
  const linha = (txt, ok, acao) => `<div class="row between" style="gap:12px"><span class="small">${txt}</span>${ok ? '<b class="small" style="color:var(--ok)">✓</b>' : `<button class="btn small" data-a="${acao}">${t('allow')}</button>`}</div>`;
  el.innerHTML = `<p class="small">${t('bg_title')}</p>${linha(t('bg_notif'), n && n.granted, 'pedirNotif')}${Nat.ios ? '' : linha(t('bg_battery'), b && b.ignoring, 'abrirBateria')}<p class="xs muted">${t(Nat.ios ? 'bg_note_ios' : 'bg_note')}</p>`;
}
async function salvarChave() {
  const inp = $('#key-in'), k = ((inp && inp.value) || '').trim();
  if (!k) { toast(t('key_empty')); return; }
  const msg = $('#keyMsg');
  if (msg) msg.innerHTML = `<p class="small muted">${t('key_testing')}</p>`;
  const erro = await testarChave(k);
  if (erro) { if (msg) msg.innerHTML = `<div class="note err">${esc(aiErrorText(erro) || t('ai_bad_key'))}</div>`; return; }
  AI.fn = iaComChave; AI.off = false;
  toast(t('key_ok')); sheetBody(ajustesHTML()); statusSegundoPlano(); render();
}

/* ---------- backup: one JSON file the person keeps wherever they like ---------- */
const PREFS_BACKUP = ['td_lang', 'td_alerta', 'td_me', 'ij_theme', 'ij_duck', 'ij_svc', 'ij_voz_vel'];
function dadosBackup() {
  const dados = {};
  for (const k of LS.keys()) if (k.startsWith('td:') || PREFS_BACKUP.includes(k)) { try { dados[k] = localStorage.getItem(k); } catch { /* skip */ } }
  return { app: 'iron-journey', v: 1, em: Date.now(), build: window.IJ_BUILD || 'dev', dados };
}
async function salvarBackup() {
  const txt = JSON.stringify(dadosBackup()), nome = 'swordbell-' + dayKey(Date.now()) + '.json';
  if (Nat.on) { try { await Nat.call('shareFile', { name: nome, text: txt, mime: 'application/json', title: t('backup_save') }); } catch { toast(t('backup_fail')); } return; }
  try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'application/json' })); a.download = nome; document.body.appendChild(a); a.click(); a.remove(); } catch { toast(t('backup_fail')); }
}
document.addEventListener('change', e => {
  if (!e.target || e.target.id !== 'backupIn' || !e.target.files || !e.target.files[0]) return;
  const fr = new FileReader();
  fr.onload = () => {
    let j = null; try { j = JSON.parse(fr.result); } catch { /* not JSON */ }
    if (!j || j.app !== 'iron-journey' || !j.dados) { toast(t('backup_bad')); return; }
    S.backupPend = j;
    openSheet(t('backup_restore'), `<div class="stack"><p>${esc(t('restore_q', { d: new Date(j.em).toLocaleDateString(LOC()) }))}</p><button class="btn danger block" data-a="backupAplicar">${t('restore_yes')}</button><button class="btn quiet block" data-a="fecharSheet">${t('cancel')}</button></div>`);
  };
  fr.readAsText(e.target.files[0]);
});
function aplicarBackup() {
  const j = S.backupPend;
  if (!j) return;
  for (const k of LS.keys()) if (k.startsWith('td:')) LS.del(k);
  for (const [k, v] of Object.entries(j.dados)) { try { localStorage.setItem(k, v); } catch { /* full */ } }
  location.reload();
}

/* ---------- iPhone: a copy of the data in the app's own files ----------
   iOS may clear a web view's storage when the phone runs out of space. A few seconds after each
   change the same data as a backup file is copied into the app's files (with Apple's own backups),
   and it comes back by itself if the storage is ever found empty. */
const COPIA = { t: 0 };
function copiaDepois() { if (!Nat.ios) return; clearTimeout(COPIA.t); COPIA.t = setTimeout(copiaAgora, 2500); }
function copiaAgora() {
  if (!Nat.ios) return;
  clearTimeout(COPIA.t);
  const d = dadosBackup();
  if (!Object.keys(d.dados).some(k => k.startsWith('td:'))) return; /* never replace a good copy with an empty one */
  Nat.safe('saveSnapshot', { text: JSON.stringify(d) });
}
async function restaurarCopia() {
  if (!Nat.ios || LS.keys().some(k => k.startsWith('td:'))) return false;
  const r = await Nat.safe('loadSnapshot');
  let j = null;
  try { j = JSON.parse((r && r.text) || 'null'); } catch { j = null; }
  if (!j || j.app !== 'iron-journey' || !j.dados || !Object.keys(j.dados).some(k => k.startsWith('td:'))) return false;
  for (const [k, v] of Object.entries(j.dados)) { try { localStorage.setItem(k, v); } catch { /* full */ } }
  return true;
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') copiaAgora(); });

/* ---------- automatic updates ----------
   Every build publishes the app's page as a small zip with the release. The installed app checks
   for a newer one, downloads it in the background and switches to it the next time it's idle.
   A new version only stays if it starts fine; otherwise the app goes back to the previous one. */
const UPD = { busy: false, url: `https://github.com/${REPO}/releases/latest/download/version.json` };
const buildAtual = () => Number(window.IJ_BUILD) || 0;
function ocioso() {
  return !S.live && !(typeof P !== 'undefined' && P.on) && $('#sheet').hidden && !S.wizard && !S.chatBusy && !S.gen && document.visibilityState === 'visible';
}
async function checarAtualizacao(forcar, manual) {
  if (!Nat.on || !buildAtual() || UPD.busy) return 'busy';
  const ult = LS.get('ij_upd_em') || 0;
  if (!forcar && Date.now() - ult < 3600000) return 'later';
  UPD.busy = true;
  let res = 'none';
  try {
    const r = await Nat.call('fetchText', { url: UPD.url });
    LS.set('ij_upd_em', Date.now());
    const v = JSON.parse((r && r.text) || '{}');
    const ruins = LS.get('ij_bad') || [];
    if (!(Number(v.build) > buildAtual()) || ruins.includes(Number(v.build))) return res;
    const info = await Nat.safe('info');
    const minShell = Nat.ios ? v.minShellIos : v.minShell; /* each phone's app has its own minimum */
    if (minShell && (!info || (info.shell || 1) < minShell)) { S.precisaApk = true; render(); return (res = 'apk'); }
    const b = await Nat.call('fetchBundle', { url: v.zip, build: String(v.build), sha256: v.sha256 || '' });
    LS.set('ij_staged', { build: Number(v.build), path: b.path });
    res = 'staged';
    if (manual || ocioso()) { if (manual) closeSheet(); aplicarAtualizacao(); res = 'applied'; }
  } catch (e) {
    res = 'error';
    try { console.warn('update check', (e && (e.message || e.code)) || e); } catch { /* none */ }
  } finally { UPD.busy = false; }
  return res;
}
async function checarAgora() {
  toast(t('checking'));
  const r = await checarAtualizacao(true, true);
  if (r === 'none') toast(t('up_to_date', { v: versaoTexto() }));
  else if (r === 'error') toast(t('update_failed'));
}
function aplicarAtualizacao(seFalhar) {
  const st = LS.get('ij_staged');
  if (!Nat.on || !st || !(st.build > buildAtual())) { if (st && !(st.build > buildAtual())) LS.del('ij_staged'); return false; }
  LS.set('ij_trying', st.build); LS.set('ij_trying_path', st.path); LS.del('ij_staged');
  toast(t('updating'));
  Nat.call('setServerBasePath', { path: st.path }, 'WebView').catch(() => { LS.del('ij_trying'); if (seFalhar) seFalhar(); });
  return true;
}
/* a new version that started fine becomes the saved one; one that fell back is never tried again */
function confirmarVersao() {
  const tr = LS.get('ij_trying'), caminho = LS.get('ij_trying_path');
  if (tr == null) return;
  LS.del('ij_trying'); LS.del('ij_trying_path');
  if (Number(tr) === buildAtual()) {
    Nat.safe('keepBundle', { path: caminho || '' });
    Nat.safe('cleanBundles', { keep: [String(tr), String(caminho || '').split('/').pop()] });
    toast(t('updated_to', { v: versaoTexto() }));
  } else {
    const ruins = LS.get('ij_bad') || [];
    if (!ruins.includes(Number(tr))) ruins.push(Number(tr));
    LS.set('ij_bad', ruins.slice(-10));
  }
}
/* at start: a downloaded update is applied right away when nothing is in progress */
function atualizacaoNoInicio(seFalhar) {
  if (!Nat.on) return false;
  const st = LS.get('ij_staged');
  if (!st || !(st.build > buildAtual())) return false;
  const me = LS.get('td_me'), aoVivo = me && LS.get('td:aovivo/' + me);
  if (LS.get('td_player') || (aoVivo && aoVivo.exs)) return false;
  return aplicarAtualizacao(seFalhar);
}

/* ---------- Android back button, coming back to the app ---------- */
function voltar() {
  if (Tour.on) { if (Tour.i > 0) tourVoltar(); else tourFechar(false); return; }
  if (!$('#sheet').hidden) { closeSheet(); return; }
  if (typeof P !== 'undefined' && P.on) { Nat.safe('minimizeApp', {}, 'App'); return; }
  if (S.sub === 'wizard' && S.wizard) { if (S.wizard.step > 0) ACT.wzVoltar(); else ACT.wzSair(); return; }
  if (S.sub === 'gym') { ACT.gymSair(); return; }
  if (S.tab !== 'hoje') { S.tab = 'hoje'; LS.set('td_tab', 'hoje'); render(); window.scrollTo(0, 0); return; }
  Nat.safe('minimizeApp', {}, 'App');
}
function iniciarNativo() {
  if (!Nat.on) return;
  if (Nat.ios) setTimeout(copiaAgora, 15000);
  Nat.listen('timer', eventoTimer);
  Nat.listen('backButton', voltar, 'App');
  Nat.listen('resume', () => {
    if (typeof P !== 'undefined' && P.on) sincronizarDoNativo();
    if (S.ajustes) statusSegundoPlano();
    if (LS.get('ij_staged') && ocioso()) aplicarAtualizacao(); else checarAtualizacao();
  }, 'App');
}

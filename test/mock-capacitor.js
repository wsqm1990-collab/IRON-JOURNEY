/* the tutorial opens by itself only in the tests that ask for it (window.__tourOn) */
try { if (window.__tourOn) localStorage.removeItem('ij_tour_off'); else localStorage.setItem('ij_tour_off', '1'); } catch (e) { /* no storage */ }
// A stand-in for the Android side, so the page's native paths can be tested in a desktop browser.
window.__calls = [];
(function () {
  const listeners = {};
  let state = null;
  function impl(name, m, o) {
    if (name === 'IronTimer') {
      if (m === 'start') { state = { kind: o.kind, id: o.id, ini: o.ini, pausa: o.pausa, pausadoEm: o.pausadoEm, running: true, ended: false }; return Promise.resolve({}); }
      if (m === 'update') { if (state && state.running) { for (const k of ['ini', 'pausa', 'pausadoEm']) if (o[k] != null) state[k] = o[k]; } return Promise.resolve({}); }
      if (m === 'stop') { if (state && state.running && (!o.kind || o.kind === state.kind)) { state.running = false; state.ended = true; state.endedAt = Date.now(); } return Promise.resolve({}); }
      if (m === 'getState') return Promise.resolve(state ? { ...state } : {});
      if (m === 'notifStatus') return Promise.resolve({ granted: false });
      if (m === 'askNotif') return Promise.resolve({ granted: true });
      if (m === 'batteryStatus') return Promise.resolve({ ignoring: false, maker: 'Mock' });
      if (m === 'info') return Promise.resolve({ shell: window.__mockSaude ? 6 : 1, versionCode: 7, installer: window.__mockInstaller || '', saude: !!window.__mockSaude });
      if (m === 'vozInfo') return Promise.resolve(window.__mockVoz || {});
      if (m === 'fetchText') return Promise.resolve({ text: JSON.stringify({ build: 8, zip: 'https://example.invalid/web.zip', sha256: '', minShell: 1 }) });
      if (m === 'fetchBundle') return Promise.resolve({ path: '/data/bundles/8' });
      return Promise.resolve({});
    }
    if (name === 'Health') return saude(m, o);
    if (name === 'WebView' && m === 'setServerBasePath') { window.__switched = o.path; return Promise.resolve({}); }
    return Promise.resolve({});
  }
  /* Health Connect with a watch that synced: window.__mockHealth = { available, permitir: [types allowed], vazio: no data } */
  function saude(m, o) {
    const H = window.__mockHealth || (window.__mockHealth = { available: true });
    if (window.__mockShellAntigo) return Promise.reject({ code: 'UNIMPLEMENTED', message: 'Health plugin is not implemented on android' });
    const pedidos = o.read || [], dados = !H.vazio;
    const status = () => ({ readAuthorized: pedidos.filter(x => (H.granted || []).includes(x)), readDenied: pedidos.filter(x => !(H.granted || []).includes(x)), writeAuthorized: [], writeDenied: [] });
    if (m === 'isAvailable') return Promise.resolve(H.available ? { available: true, platform: 'android' } : { available: false, platform: 'android', reason: 'Health Connect is unavailable on this device.' });
    if (m === 'requestAuthorization') { H.granted = H.permitir || pedidos.slice(); return Promise.resolve(status()); }
    if (m === 'checkAuthorization') return Promise.resolve(status());
    if (m === 'openHealthConnectSettings') return Promise.resolve({});
    const a = Date.parse(o.startDate), b = Date.parse(o.endDate), curta = b - a < 6 * 3600000;
    if (m === 'queryAggregated') {
      if (!dados) return Promise.resolve({ samples: [] });
      const out = [];
      for (let t = a; t < b; t += 86400000) {
        const f = Math.min(t + 86400000, b), hoje = new Date(t + 3 * 3600000).toDateString() === new Date().toDateString();
        const v = { steps: hoje ? 6540 : 9200, calories: curta ? 310 : 420, distance: 4200 }[o.dataType];
        if (o.dataType === 'heartRate') out.push({ startDate: new Date(t).toISOString(), endDate: new Date(f).toISOString(), value: 128, values: { average: 128, max: 162 }, unit: 'bpm' });
        else if (v != null) out.push({ startDate: new Date(t).toISOString(), endDate: new Date(f).toISOString(), value: v, values: { sum: v }, unit: 'count' });
      }
      return Promise.resolve({ samples: out });
    }
    if (m === 'readSamples') {
      if (!dados) return Promise.resolve({ samples: [] });
      const agora = Date.now(), iso = x => new Date(x).toISOString();
      if (o.dataType === 'restingHeartRate') return Promise.resolve({ samples: H.semRepouso ? [] : [{ dataType: 'restingHeartRate', value: 62, unit: 'bpm', startDate: iso(agora - 5 * 3600000), endDate: iso(agora - 5 * 3600000) }] });
      if (o.dataType === 'heartRate') return Promise.resolve({ samples: [{ dataType: 'heartRate', value: 74, unit: 'bpm', startDate: iso(agora - 600000), endDate: iso(agora - 600000) }] });
      if (o.dataType === 'sleep') return Promise.resolve({ samples: [{ dataType: 'sleep', value: 410, unit: 'minute', startDate: iso(agora - 20 * 3600000), endDate: iso(agora - 13 * 3600000), stages: [{ stage: 'light', durationMinutes: 250 }, { stage: 'deep', durationMinutes: 90 }, { stage: 'rem', durationMinutes: 50 }, { stage: 'awake', durationMinutes: 20 }] }] });
      return Promise.resolve({ samples: [] });
    }
    return Promise.resolve({});
  }
  function plugin(name) {
    return new Proxy({}, {
      get(_, m) {
        if (m === 'then') return undefined;
        if (m === 'addListener') return (evt, fn) => { (listeners[name + ':' + evt] = listeners[name + ':' + evt] || []).push(fn); return Promise.resolve({ remove() {} }); };
        return o => { window.__calls.push([name, m, JSON.parse(JSON.stringify(o || {}))]); return impl(name, m, o || {}); };
      },
    });
  }
  window.__emit = (name, evt, data) => (listeners[name + ':' + evt] || []).forEach(f => f(data));
  window.__native = () => state;
  window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'android', registerPlugin: plugin, Plugins: {} };
})();

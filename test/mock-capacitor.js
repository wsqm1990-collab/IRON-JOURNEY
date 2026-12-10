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
      if (m === 'info') return Promise.resolve({ shell: window.__mockShell || 1, versionCode: 7, installer: window.__mockInstaller || '' });
      if (m === 'vozInfo') return Promise.resolve(window.__mockVoz || {});
      if (m === 'fetchText') return Promise.resolve({ text: JSON.stringify({ build: 8, zip: 'https://example.invalid/web.zip', sha256: '', minShell: 1 }) });
      if (m === 'fetchBundle') return Promise.resolve({ path: '/data/bundles/8' });
      return Promise.resolve({});
    }
    if (name === 'WebView' && m === 'setServerBasePath') { window.__switched = o.path; return Promise.resolve({}); }
    if (name === 'Purchases') {
      const rc = window.__rc || {};
      if (m === 'configure') { rc.configured = o; return Promise.resolve({}); }
      if (m === 'getOfferings') return Promise.resolve({ current: { identifier: 'default', availablePackages: rc.packages || [] }, all: {} });
      const info = () => ({ entitlements: { active: rc.bought ? { pro: { identifier: 'pro', isActive: true } } : {}, all: {} }, managementURL: null });
      if (m === 'purchasePackage') {
        if (rc.cancel) return Promise.reject({ code: '1', message: 'Purchase was cancelled.', userCancelled: true });
        rc.bought = o.aPackage && o.aPackage.identifier; return Promise.resolve({ productIdentifier: o.aPackage.product.identifier, customerInfo: info() });
      }
      if (m === 'restorePurchases') return Promise.resolve({ customerInfo: info() });
      if (m === 'getCustomerInfo') return Promise.resolve({ customerInfo: info() });
      return Promise.resolve({});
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
  window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'android', registerPlugin: plugin, Plugins: {},
    /* RevenueCat's plugin exists only in the store builds: tests that want it set window.__rc */
    isPluginAvailable: n => n !== 'Purchases' || !!window.__rc };
})();

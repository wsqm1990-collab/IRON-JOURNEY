/* ---------- 3D anatomical body (WebGL) ----------
   The body is a mesh made once from a sculpted anatomy (muscle by muscle) and moved by the same
   skeleton as the exercise poses: every bone's position comes from the pose, its twist from the
   bend of the joints and the grip on the bar. Dual-quaternion skinning keeps the volume at the
   joints. The muscles the exercise trains glow red (main) or orange (helpers), with fibres. */
const C3 = { dados: null, carregando: null, falhou: false };

function c3Parse(ab) {
  const dv = new DataView(ab);
  if (dv.getUint32(0, true) !== 0x31424a49) throw new Error('corpo3d: bad file');
  const n = dv.getUint32(4, true), meta = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 8, n)));
  const v0 = 8 + n, vb = new Uint8Array(ab, v0, meta.v * 24);
  const ib = meta.v < 65536 ? new Uint16Array(ab, v0 + meta.v * 24, meta.t * 3) : new Uint32Array(ab, v0 + meta.v * 24, meta.t * 3);
  return { meta, vb, ib };
}
function c3Carregar(url) {
  if (C3.dados) return Promise.resolve(C3.dados);
  if (!C3.carregando) {
    C3.carregando = fetch(url).then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.arrayBuffer(); })
      .then(ab => (C3.dados = c3Parse(ab))).catch(e => { C3.falhou = true; throw e; });
  }
  return C3.carregando;
}

const C3_VS = `
precision highp float;
attribute vec3 aP; attribute vec3 aN; attribute float aAO; attribute vec4 aB; attribute vec4 aW;
attribute float aG; attribute float aE; attribute float aF; attribute float aL; attribute float aM;
uniform vec4 uQ[32];
uniform float uEsc; uniform vec3 uC0;
uniform vec3 uR, uU, uC; uniform vec4 uVis; uniform vec2 uZ;
uniform float uGr[20];
uniform float uHull; uniform vec2 uPx; uniform vec2 uSobre;
varying float vSob; varying float vD;
varying vec3 vN; varying float vAO; varying vec2 vHL; varying float vFl; varying float vFib; varying vec3 vRest; varying float vLn; varying float vOlho; varying float vMus;
void main() {
  int i0 = int(aB.x + 0.5), i1 = int(aB.y + 0.5), i2 = int(aB.z + 0.5), i3 = int(aB.w + 0.5);
  vec4 r0 = uQ[2 * i0], d0 = uQ[2 * i0 + 1];
  vec4 r1 = uQ[2 * i1], d1 = uQ[2 * i1 + 1];
  vec4 r2 = uQ[2 * i2], d2 = uQ[2 * i2 + 1];
  vec4 r3 = uQ[2 * i3], d3 = uQ[2 * i3 + 1];
  float w1 = aW.y * (dot(r0, r1) < 0.0 ? -1.0 : 1.0);
  float w2 = aW.z * (dot(r0, r2) < 0.0 ? -1.0 : 1.0);
  float w3 = aW.w * (dot(r0, r3) < 0.0 ? -1.0 : 1.0);
  vec4 r = aW.x * r0 + w1 * r1 + w2 * r2 + w3 * r3;
  vec4 d = aW.x * d0 + w1 * d1 + w2 * d2 + w3 * d3;
  float l = length(r); r /= l; d /= l;
  vec3 p = aP * uEsc + uC0;
  vRest = p;
  vec3 pw = p + 2.0 * cross(r.xyz, cross(r.xyz, p) + r.w * p) + 2.0 * (r.w * d.xyz - d.w * r.xyz + cross(r.xyz, d.xyz));
  vec3 n = aN;
  vN = n + 2.0 * cross(r.xyz, cross(r.xyz, n) + r.w * n);
  float sx = dot(pw, uR), sy = dot(pw, uU), sz = dot(pw, uC);
  gl_Position = vec4((sx - uVis.x) / uVis.z * 2.0 - 1.0, (sy - uVis.y) / uVis.w * 2.0 - 1.0, -(sz - uZ.x) / uZ.y, 1.0);
  /* the outline: the back faces pushed out a fixed number of pixels */
  if (uHull > 0.0) {
    vec2 ns = vec2(dot(vN, uR), dot(vN, uU));
    float ln = length(ns);
    if (ln > 1e-4) gl_Position.xy += ns / ln * uHull * 2.0 / uPx;
    gl_Position.z += 0.0015;
  }
  vAO = aAO;
  float g = mod(aG, 32.0);
  vFl = step(127.5, aG);
  vOlho = mod(floor(aG / 32.0 + 0.01), 2.0);
  vMus = aM;
  float hl = uGr[int(g + 0.5)];
  /* the glutes stay visible over the shorts; other muscles end at the hem */
  vSob = abs(g - uSobre.x) < 0.5 || abs(g - uSobre.y) < 0.5 ? 1.0 : 0.0;
  vHL = vec2(hl > 0.5 && hl < 1.5 ? 1.0 : 0.0, hl > 1.5 ? 1.0 : 0.0);
  vD = aE;
  vFib = aF * uEsc;
  vLn = aL;
}`;
const C3_FS = `
precision highp float;
varying vec3 vN; varying float vAO; varying vec2 vHL; varying float vFl; varying float vFib; varying vec3 vRest; varying float vLn; varying float vOlho; varying float vMus;
uniform vec3 uL1, uL2, uV; uniform vec3 uPele, uCab, uShort, uM1, uM2, uTinta; uniform float uFibra;
uniform vec3 uHd, uQd, uYt, uOlho; uniform vec4 uFant; uniform float uHull;
varying float vSob; varying float vD;
float anel(float x, float w) { return 1.0 - smoothstep(0.0, w, abs(x)); }
void main() {
  if (uHull > 0.0) { gl_FragColor = vec4(uTinta, 1.0); return; }
  if (uFant.a > 0.0) { gl_FragColor = vec4(uFant.rgb, 1.0); return; }
  vec3 n = normalize(vN);
  if (!gl_FrontFacing) n = -n;
  vec3 p = vRest;
  /* shorts: below the waistband, above the hem on each thigh (drawn on the rest body, so the lines stay crisp) */
  float cintura = 9.0 - 2.6 * smoothstep(2.0, 9.0, p.x);
  vec3 q = p - vec3(uQd.x, uQd.y, uQd.z * sign(p.z));
  vec3 yt = vec3(uYt.x, uYt.y, uYt.z * sign(p.z));
  float sCoxa = dot(q, yt) / 43.0;
  float shorts = (1.0 - smoothstep(cintura - 0.15, cintura + 0.15, p.y - 88.0)) * (1.0 - smoothstep(0.285, 0.295, sCoxa)) * (1.0 - smoothstep(20.5, 21.5, abs(p.z)));
  /* hair and brows from the rest head; the eyeballs get an iris */
  vec3 h = p - uHd;
  vec3 oc = vec3(uOlho.x, uOlho.y, uOlho.z * sign(p.z));
  vec3 ho = p - oc;
  float orelha = smoothstep(6.2, 6.6, abs(h.z)) * (1.0 - smoothstep(0.85, 1.05, length(vec2((h.x + 1.6) / 2.4, (h.y + 0.4) / 3.4))));
  float cabelo = smoothstep(-0.5, 0.5, (h.y - 6.6) - 0.62 * (h.x - 6.0)) * (1.0 - orelha) * step(-8.5, h.y) * step(length(h), 15.0) * (1.0 - vOlho);
  float sobr = (1.0 - smoothstep(0.6, 1.0, length(vec2((ho.y - 1.75) / 0.42, (abs(ho.z) - 0.2) / 1.7)))) * step(-0.6, ho.x) * (1.0 - vOlho);
  float iris = vOlho * (1.0 - smoothstep(0.42, 0.52, length(vec2(ho.y, ho.z * sign(p.z))) / 1.22)) * step(0.0, ho.x);
  float olho = 0.0, boca = 0.0;
  /* soft, high-key light like an anatomy drawing */
  float k = dot(n, uL1);
  float luz = 0.4 + 0.6 * smoothstep(-0.55, 0.85, k) + 0.1 * clamp(dot(n, uL2), 0.0, 1.0);
  float ao = mix(0.5, 1.0, smoothstep(0.2, 0.95, vAO));
  vec3 base = uPele;
  base = mix(base, uShort, shorts);
  float fios = 0.5 + 0.5 * sin(dot(h, vec3(4.1, 2.3, 6.7)) + sin(h.z * 3.1 + h.x * 1.7) * 2.0);
  vec3 corCab = uCab * (1.35 + 0.35 * fios);
  base = mix(base, corCab, cabelo);
  base = mix(base, uCab, sobr * 0.75);
  base = mix(base, vec3(0.97), vOlho * (1.0 - iris));
  base = mix(base, vec3(0.2, 0.22, 0.24), iris);
  /* the highlight: a crisp region (the border follows the interpolated strength, sharpened per pixel) */
  float cobre = 1.0 - shorts * (1.0 - vSob);
  float m1 = vHL.x * cobre, m2 = vHL.y * cobre;
  base = mix(base, uM1, m1 * (1.0 - 0.1 * shorts));
  base = mix(base, uM2, m2 * (1.0 - 0.15 * shorts));
  vec3 col = base * luz * ao;
  vec3 hv = normalize(uL1 + uV);
  col += vec3(pow(clamp(dot(n, hv), 0.0, 1.0), 30.0) * 0.06 * (1.0 - cabelo));
  /* ink: the borders of every muscle, and fine lines along the fibres */
  /* the valleys between muscles darken like pencil lines; fine strokes run along the fibres */
  float borda = smoothstep(0.3, 0.75, vLn), fibra = 0.0;
#ifdef DER
  float fu = vFib * uFibra, ff = fwidth(fu);
  float dfu = abs(fract(fu + 0.5) - 0.5);
  fibra = (1.0 - smoothstep(0.45 * ff, 1.25 * ff, dfu)) * (1.0 - smoothstep(0.28, 0.55, ff)) * smoothstep(0.25, 0.7, vMus);
#endif
  float vermelho = max(m1, m2), linha = 0.0;
#ifdef DER
  /* the muscle map: an ink line of constant width along every border between muscles */
  float fd = fwidth(vD);
  linha = (1.0 - smoothstep(0.35, 1.05, vD / max(fd, 1e-6))) * step(1e-6, fd);
  /* strong in the grooves between muscles and around a highlighted muscle, faint across flat skin */
  linha *= max(smoothstep(0.08, 0.45, vLn), max(vHL.x, vHL.y)) * 0.6 + 0.4;
  linha *= 1.0 - shorts * (1.0 - vSob * max(vHL.x, vHL.y));
#endif
  vec3 tintaV = mix(uTinta, uM1 * 0.55, vermelho);
  col = mix(col, tintaV, borda * mix(0.4, 0.45, vermelho) * (1.0 - cabelo) * (1.0 - shorts * 0.7));
  col = mix(col, tintaV, fibra * mix(0.24, 0.42, vermelho) * (1.0 - shorts));
  col = mix(col, mix(uTinta * 0.95, uM1 * 0.5, vermelho), linha * 0.7);
  col = mix(col, uTinta * 0.9, max(olho, boca * 0.7) * (1.0 - cabelo));
  /* a touch darker toward the outline */
  float nv = clamp(dot(n, uV), 0.0, 1.0);
  col *= mix(0.86, 1.0, smoothstep(0.0, 0.35, nv));
  gl_FragColor = vec4(col, 1.0);
}`;

function c3Shader(gl, tipo, src) {
  const s = gl.createShader(tipo);
  gl.shaderSource(s, src); gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
  return s;
}
/* a WebGL context on a canvas with the body uploaded */
function c3Contexto(cv) {
  const gl = cv.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true });
  if (!gl) throw new Error('no webgl');
  const d = C3.dados, pr = gl.createProgram();
  const der = gl.getExtension('OES_standard_derivatives');
  gl.attachShader(pr, c3Shader(gl, gl.VERTEX_SHADER, C3_VS));
  gl.attachShader(pr, c3Shader(gl, gl.FRAGMENT_SHADER, (der ? '#extension GL_OES_standard_derivatives : enable\n#define DER 1\n' : '') + C3_FS));
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
  const vbo = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferData(gl.ARRAY_BUFFER, d.vb, gl.STATIC_DRAW);
  const ibo = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, d.ib, gl.STATIC_DRAW);
  if (!(d.ib instanceof Uint16Array) && !gl.getExtension('OES_element_index_uint')) throw new Error('no uint indices');
  const u = {};
  for (const nome of ['uQ', 'uEsc', 'uC0', 'uR', 'uU', 'uC', 'uVis', 'uZ', 'uGr', 'uL1', 'uL2', 'uV', 'uPele', 'uCab', 'uShort', 'uM1', 'uM2', 'uTinta', 'uFibra', 'uHd', 'uQd', 'uYt', 'uOlho', 'uFant', 'uHull', 'uPx', 'uSobre']) u[nome] = gl.getUniformLocation(pr, nome);
  const a = {};
  for (const nome of ['aP', 'aN', 'aAO', 'aB', 'aW', 'aG', 'aE', 'aF', 'aL', 'aM']) a[nome] = gl.getAttribLocation(pr, nome);
  return { gl, pr, vbo, ibo, u, a, cv };
}
function c3Atributos(ctx) {
  const { gl, a } = ctx, S = 24, at = (loc, n, tipo, norm, off) => { if (loc < 0) return; gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, tipo, norm, S, off); };
  gl.bindBuffer(gl.ARRAY_BUFFER, ctx.vbo);
  at(a.aP, 3, gl.SHORT, false, 0); at(a.aN, 3, gl.BYTE, true, 6); at(a.aAO, 1, gl.UNSIGNED_BYTE, true, 9);
  at(a.aB, 4, gl.UNSIGNED_BYTE, false, 10); at(a.aW, 4, gl.UNSIGNED_BYTE, true, 14); at(a.aG, 1, gl.UNSIGNED_BYTE, false, 18);
  at(a.aE, 1, gl.UNSIGNED_BYTE, true, 19); at(a.aF, 1, gl.SHORT, false, 20); at(a.aL, 1, gl.UNSIGNED_BYTE, true, 22); at(a.aM, 1, gl.UNSIGNED_BYTE, true, 23);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ctx.ibo);
}
/* the look of an anatomy plate: nearly white body, grey ink, red for the muscles that work */
const C3_COR = {
  claro: { pele: [0.955, 0.955, 0.96], cab: [0.21, 0.2, 0.2], short: [0.29, 0.29, 0.31], m1: [0.91, 0.33, 0.25], m2: [0.97, 0.63, 0.52], tinta: [0.24, 0.25, 0.27] },
};
/* draws the body. cam {r,u,c}; vis [x0, y0, w, h] in screen units (y down, like the old SVG); q = Float32Array(16*8) */
function c3DesenharCorpo(ctx, cam, vis, q, grupos, tema = 'claro', vp, fant) {
  const { gl, u, pr } = ctx, d = C3.dados, cor = C3_COR[tema] || C3_COR.claro;
  gl.useProgram(pr);
  c3Atributos(ctx);
  gl.uniform4fv(u.uQ, q);
  gl.uniform1f(u.uEsc, d.meta.esc); gl.uniform3fv(u.uC0, d.meta.c0);
  gl.uniform3fv(u.uR, cam.r); gl.uniform3fv(u.uU, cam.u); gl.uniform3fv(u.uC, cam.c);
  /* screen y grows down in the old SVG; here y = dot(p, u) grows up */
  gl.uniform4f(u.uVis, vis[0], -(vis[1] + vis[3]), vis[2], vis[3]);
  gl.uniform2f(u.uZ, 0, 400);
  gl.uniform1fv(u.uGr, grupos);
  const gn = d.meta.grupos || [];
  gl.uniform2f(u.uSobre, gn.indexOf('gluteo'), gn.indexOf('gluteo_med'));
  const L = (x, y, z) => { const v = [cam.r[0] * x + cam.u[0] * y + cam.c[0] * z, cam.r[1] * x + cam.u[1] * y + cam.c[1] * z, cam.r[2] * x + cam.u[2] * y + cam.c[2] * z], l = Math.hypot(...v); return v.map(k => k / l); };
  gl.uniform3fv(u.uL1, L(-0.62, 0.62, 0.42)); gl.uniform3fv(u.uL2, L(0.7, 0.1, 0.4)); gl.uniform3fv(u.uV, cam.c);
  gl.uniform3fv(u.uPele, cor.pele); gl.uniform3fv(u.uCab, cor.cab); gl.uniform3fv(u.uShort, cor.short); gl.uniform3fv(u.uM1, cor.m1); gl.uniform3fv(u.uM2, cor.m2);
  gl.uniform3fv(u.uTinta, cor.tinta);
  gl.uniform1f(u.uFibra, 1 / 0.95);
  gl.uniform1f(u.uHull, 0);
  gl.uniform4fv(u.uFant, fant || [0, 0, 0, 0]);
  const R = d.meta.rest; gl.uniform3fv(u.uHd, d.meta.cabeca || R.hd); gl.uniform3fv(u.uQd, R.qR); gl.uniform3fv(u.uYt, vNorm(vSub(R.kR, R.qR)));
  gl.uniform3fv(u.uOlho, (d.meta.olhos || [[8, R.hd[1] + 1, 3.2]])[0]);
  if (vp) gl.viewport(vp[0], vp[1], vp[2], vp[3]);
  gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
  const tipo = d.ib instanceof Uint16Array ? gl.UNSIGNED_SHORT : gl.UNSIGNED_INT;
  if (fant) {
    /* the ghost: a flat silhouette in a colour already mixed with the background (one cheap pass) */
    gl.depthFunc(gl.LESS);
    gl.drawElements(gl.TRIANGLES, d.meta.t * 3, tipo, 0);
    return;
  }
  gl.depthFunc(gl.LESS);
  /* the outline first: back faces pushed out by the line width */
  const v = gl.getParameter(gl.VIEWPORT);
  gl.uniform2f(u.uPx, v[2], v[3]);
  gl.uniform1f(u.uHull, ctx.linha || 1.3);
  gl.enable(gl.CULL_FACE); gl.cullFace(gl.FRONT);
  gl.drawElements(gl.TRIANGLES, d.meta.t * 3, tipo, 0);
  gl.disable(gl.CULL_FACE);
  gl.uniform1f(u.uHull, 0);
  gl.drawElements(gl.TRIANGLES, d.meta.t * 3, tipo, 0);
}

/* ---------- bones from the pose ----------
   Every bone gets a frame (origin + X, Y, Z axes) from the joint positions of corpo(). The twist of
   each limb comes from the bend of its joint, the pole the pose used for its IK, or (straight and
   free) the rest twist carried along by the swing. The hand turns to wrap the bar or handle it is on. */
const C3_OSSOS = ['torso', 'head', 'uarmR', 'farmR', 'ftwR', 'handR', 'uarmL', 'farmL', 'ftwL', 'handL', 'thighR', 'shinR', 'footR', 'thighL', 'shinL', 'footL'];
const c3Perp = (v, ax) => { const p = vSub(v, vMul(ax, vDot(v, ax))), l = vLen(p); return l < 1e-9 ? null : vMul(p, 1 / l); };
const c3Smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const c3Rot = (v, ax, ang) => { const c = Math.cos(ang), s = Math.sin(ang); return vAdd(vAdd(vMul(v, c), vMul(vCross(ax, v), s)), vMul(ax, vDot(ax, v) * (1 - c))); };
/* a frame: X made perpendicular to Y, Z = X x Y */
const c3Quadro = (o, X, Y) => { Y = vNorm(Y); X = c3Perp(X, Y) || c3Perp([1, 0, 0], Y) || [0, 0, 1]; return { o, X, Y, Z: vCross(X, Y) }; };
/* rotation taking unit a to unit b by the shortest arc, applied to v */
function c3Arco(a, b, v) {
  const c = vDot(a, b), ax = vCross(a, b), s = vLen(ax);
  if (s < 1e-6) return c > 0 ? v : c3Rot(v, c3Perp([0, 1, 0], a) || [1, 0, 0], Math.PI);
  return c3Rot(v, vMul(ax, 1 / s), Math.atan2(s, c));
}
/* torso-local <-> world */
const c3Loc = (F, v) => [vDot(v, F.X), vDot(v, F.Y), vDot(v, F.Z)];
const c3Mun = (F, v) => vAdd(vAdd(vMul(F.X, v[0]), vMul(F.Y, v[1])), vMul(F.Z, v[2]));
/* the grip: a line of the equipment the hand sits on (a bar, a dumbbell, a machine handle) */
function c3Pegada(eq, h) {
  let melhor = null, dm = 2.6;
  for (const q of eq || []) {
    if (q.t !== 'l') continue;
    const ab = vSub(q.b, q.a), L2 = vDot(ab, ab);
    if (L2 < 64) continue;
    const u = vDot(vSub(h, q.a), ab) / L2;
    if (u < 0.04 || u > 0.96) continue;
    const d = vLen(vSub(vAdd(q.a, vMul(ab, u)), h));
    if (d < dm) { dm = d; melhor = vNorm(ab); }
  }
  return melhor;
}
/* rest frames and the rest twists, computed once from the mesh's rest skeleton */
function c3Repouso() {
  if (C3.rep) return C3.rep;
  const r = C3.dados.meta.rest, J = { ...r };
  const F = c3QuadrosDe(J, null, true);
  C3.rep = { F, J };
  return C3.rep;
}
function c3QuadrosDe(J, opt, repouso) {
  const o = opt || {}, T = vNorm(J.T), lat = vNorm(J.lat || [0, 0, 1]);
  const N = vNorm(vCross(T, lat));
  const Ft = c3Quadro(J.P, N, T);
  const Hd = vNorm(vSub(J.hd, J.nk));
  const Fh = c3Quadro(J.nk, c3Perp(N, Hd) && vLen(vSub(N, vMul(Hd, vDot(N, Hd)))) > 0.2 ? N : vMul(T, -1), Hd);
  const out = { torso: Ft, head: Fh };
  const rep = repouso ? null : c3Repouso();
  for (const [S, sg] of [['R', 1], ['L', -1]]) {
    /* arm */
    const s = J['s' + S], e = J['e' + S], w = J['w' + S], h = J['h' + S];
    const Yu = vNorm(vSub(e, s)), fe = vSub(w, e), lfe = vLen(fe) || 1;
    const dob = vSub(fe, vMul(Yu, vDot(fe, Yu))), sinF = vLen(dob) / lfe;
    let ant;
    if (repouso) ant = vMul(dob, 1 / (vLen(dob) || 1));
    else if (J['pb' + S]) ant = c3Perp(vMul(J['pb' + S], -1), Yu) || vNorm(dob);
    else {
      /* swing the rest twist along with the arm, in the torso's frame */
      const R = rep.F, d0 = c3Loc(R.torso, R['uarm' + S].Y), a0 = c3Loc(R.torso, R['uarm' + S].X);
      const lv = c3Arco(d0, c3Loc(Ft, Yu), a0), fb = c3Mun(Ft, lv);
      const wb = c3Smooth(0.12, 0.38, sinF);
      ant = wb > 0 ? vAdd(vMul(fb, 1 - wb), vMul(vNorm(dob.map(x => x || 1e-9)), wb)) : fb;
    }
    const Fu = c3Quadro(s, ant, Yu);
    const Yf = vNorm(fe), Zf = c3Perp(Fu.Z, Yf) || Fu.Z;
    const Ff = { o: e, X: vCross(Yf, Zf), Y: Yf, Z: Zf };
    let Yh = vSub(h, w);
    Yh = vLen(Yh) < 1e-6 ? Yf : vNorm(Yh);
    const X0 = c3Perp(Ff.X, Yh) || Ff.X;
    let phi = 0;
    if (!repouso) {
      const G = o['g' + S], dica = o['p' + S] || (G && Math.abs(vDot(G, lat)) > 0.7 ? 'pro' : 'neu');
      const alvo = dica === 'pro' ? -90 * sg : dica === 'sup' ? 90 * sg : 0;
      const ang = X => Math.atan2(vDot(vCross(X0, X), Yh), vDot(X0, X)) * 180 / Math.PI;
      const dif = (a, b) => { let d = (a - b) % 360; if (d > 180) d -= 360; if (d < -180) d += 360; return Math.abs(d); };
      if (G) {
        const g = c3Perp(G, Yh);
        if (g) { const a1 = ang(g), a2 = ang(vMul(g, -1)); phi = dif(a1, alvo) <= dif(a2, alvo) ? a1 : a2; }
        else phi = alvo;
      } else phi = alvo;
    }
    const pr = phi * Math.PI / 180;
    const Xh = c3Rot(X0, Yh, pr);
    out['hand' + S] = { o: w, X: Xh, Y: Yh, Z: vCross(Xh, Yh) };
    const Xt = c3Rot(Ff.X, Yf, pr / 2);
    out['ftw' + S] = { o: e, X: Xt, Y: Yf, Z: vCross(Xt, Yf) };
    out['uarm' + S] = Fu; out['farm' + S] = Ff;
    /* leg */
    const q = J['q' + S], k = J['k' + S], a = J['a' + S], t = J['t' + S];
    const Yt = vNorm(vSub(k, q)), sh = vSub(a, k), lsh = vLen(sh) || 1;
    const dobk = vSub(sh, vMul(Yt, vDot(sh, Yt))), sinK = vLen(dobk) / lsh;
    const pe = vSub(t, a);
    let antL;
    if (J['pp' + S] && !repouso) antL = c3Perp(J['pp' + S], Yt) || c3Perp(pe, Yt);
    else {
      const fp = c3Perp(pe, Yt) || N, wb = c3Smooth(0.12, 0.38, sinK);
      antL = wb > 0 && vLen(dobk) > 1e-6 ? vAdd(vMul(fp, 1 - wb), vMul(vNorm(dobk), -wb)) : fp;
    }
    const Fth = c3Quadro(q, antL, Yt);
    const Ys = vNorm(sh), Zs = c3Perp(Fth.Z, Ys) || Fth.Z;
    out['thigh' + S] = Fth;
    out['shin' + S] = { o: k, X: vCross(Ys, Zs), Y: Ys, Z: Zs };
    const Yp = vLen(pe) < 1e-6 ? N : vNorm(pe);
    out['foot' + S] = c3Quadro(a, vSub(k, a), Yp);
  }
  return out;
}
/* rotation matrix (columns X, Y, Z) -> quaternion [x, y, z, w] */
function c3QuatM(m) {
  const [m00, m01, m02, m10, m11, m12, m20, m21, m22] = m, tr = m00 + m11 + m22;
  let x, y, z, w;
  if (tr > 0) { const s = Math.sqrt(tr + 1) * 2; w = s / 4; x = (m21 - m12) / s; y = (m02 - m20) / s; z = (m10 - m01) / s; }
  else if (m00 > m11 && m00 > m22) { const s = Math.sqrt(1 + m00 - m11 - m22) * 2; w = (m21 - m12) / s; x = s / 4; y = (m01 + m10) / s; z = (m02 + m20) / s; }
  else if (m11 > m22) { const s = Math.sqrt(1 + m11 - m00 - m22) * 2; w = (m02 - m20) / s; x = (m01 + m10) / s; y = s / 4; z = (m12 + m21) / s; }
  else { const s = Math.sqrt(1 + m22 - m00 - m11) * 2; w = (m10 - m01) / s; x = (m02 + m20) / s; y = (m12 + m21) / s; z = s / 4; }
  return [x, y, z, w];
}
/* the dual quaternions that move the rest mesh into this pose */
function c3Pose(J, opt) {
  const R = c3Repouso().F, F = c3QuadrosDe(J, opt, false), q = new Float32Array(32 * 4);
  C3_OSSOS.forEach((nome, i) => {
    const a = F[nome], b = R[nome];
    /* M = A * B^T, with A, B the frames as column matrices */
    const A = [a.X, a.Y, a.Z], B = [b.X, b.Y, b.Z], m = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) m[r * 3 + c] = A[0][r] * B[0][c] + A[1][r] * B[1][c] + A[2][r] * B[2][c];
    const qr = c3QuatM(m);
    const ro = [m[0] * b.o[0] + m[1] * b.o[1] + m[2] * b.o[2], m[3] * b.o[0] + m[4] * b.o[1] + m[5] * b.o[2], m[6] * b.o[0] + m[7] * b.o[1] + m[8] * b.o[2]];
    const t = vSub(a.o, ro);
    const qd = [0.5 * (qr[3] * t[0] + t[1] * qr[2] - t[2] * qr[1]), 0.5 * (qr[3] * t[1] + t[2] * qr[0] - t[0] * qr[2]), 0.5 * (qr[3] * t[2] + t[0] * qr[1] - t[1] * qr[0]), -0.5 * vDot(t, qr)];
    q.set(qr, i * 8); q.set(qd, i * 8 + 4);
  });
  return q;
}

/* ---------- equipment: the same pieces the 2D drawing used, as solids ---------- */
const C3_EQ_VS = `
precision highp float;
attribute vec3 aP; attribute vec3 aN;
uniform mat3 uM; uniform vec3 uT; uniform mat3 uMN;
uniform vec3 uR, uU, uC; uniform vec4 uVis; uniform vec2 uZ;
uniform float uHull; uniform vec2 uPx;
varying vec3 vN; varying vec3 vL; varying vec3 vNl;
void main() {
  vec3 pw = uM * aP + uT;
  vN = normalize(uMN * aN); vL = aP; vNl = aN;
  float sx = dot(pw, uR), sy = dot(pw, uU), sz = dot(pw, uC);
  gl_Position = vec4((sx - uVis.x) / uVis.z * 2.0 - 1.0, (sy - uVis.y) / uVis.w * 2.0 - 1.0, -(sz - uZ.x) / uZ.y, 1.0);
  if (uHull > 0.0) {
    vec2 ns = vec2(dot(vN, uR), dot(vN, uU));
    float ln = length(ns);
    if (ln > 1e-4) gl_Position.xy += ns / ln * uHull * 2.0 / uPx;
    gl_Position.z += 0.0015;
  }
}`;
const C3_EQ_FS = `
precision highp float;
varying vec3 vN; varying vec3 vL; varying vec3 vNl;
uniform vec3 uL1, uL2, uV; uniform vec3 uCor; uniform float uBrilho, uExp, uMetal, uAneis, uHull; uniform vec3 uTinta;
void main() {
  if (uHull > 0.0) { gl_FragColor = vec4(uTinta, 1.0); return; }
  vec3 n = normalize(vN);
  if (!gl_FrontFacing) n = -n;
  float luz = 0.55 + 0.45 * smoothstep(-0.45, 0.85, dot(n, uL1)) + 0.1 * clamp(dot(n, uL2), 0.0, 1.0);
  vec3 col = uCor * luz;
  vec3 hv = normalize(uL1 + uV);
  col += vec3(pow(clamp(dot(n, hv), 0.0, 1.0), uExp) * uBrilho);
  vec3 r = reflect(-uV, n);
  col += uMetal * (smoothstep(0.1, 0.6, r.y) * 0.3 - smoothstep(0.0, -0.5, r.y) * 0.15);
  /* weight plates: grey rings on the faces, like the real cast plates */
  if (uAneis > 0.5 && abs(vNl.y) > 0.5) {
    float rr = length(vL.xz);
    float a = 0.0;
#ifdef DER
    float fw = fwidth(rr);
    for (int i = 0; i < 2; i++) {
      float rad = i == 0 ? 0.58 : 0.86;
      a = max(a, (1.0 - smoothstep(0.5 * fw, 1.5 * fw, abs(rr - rad))) * (1.0 - smoothstep(0.08, 0.2, fw)));
    }
#endif
    col = mix(col, vec3(0.5), a * 0.7);
  }
  float nv = clamp(dot(n, uV), 0.0, 1.0);
  col *= mix(0.82, 1.0, smoothstep(0.0, 0.4, nv));
  gl_FragColor = vec4(col, 1.0);
}`;
const C3_SOMBRA_VS = `
precision highp float;
attribute vec3 aP;
uniform vec3 uO; uniform vec2 uRaio;
uniform vec3 uR, uU, uC; uniform vec4 uVis; uniform vec2 uZ;
varying vec2 vQ;
void main() {
  vec3 pw = uO + vec3(aP.x * uRaio.x, 0.0, aP.z * uRaio.y);
  vQ = aP.xz;
  float sx = dot(pw, uR), sy = dot(pw, uU), sz = dot(pw, uC);
  gl_Position = vec4((sx - uVis.x) / uVis.z * 2.0 - 1.0, (sy - uVis.y) / uVis.w * 2.0 - 1.0, -(sz - uZ.x) / uZ.y, 1.0);
}`;
const C3_SOMBRA_FS = `
precision highp float;
varying vec2 vQ; uniform float uA;
void main() { float r = length(vQ); gl_FragColor = vec4(0.0, 0.0, 0.0, uA * (1.0 - smoothstep(0.2, 1.0, r)) * (1.0 - smoothstep(0.0, 1.0, r) * 0.4)); }`;

/* unit meshes: cylinder along +Y from 0 to 1 with radius 1 (smooth sides, flat caps), cube -1..1, sphere r 1 */
function c3Malhas() {
  const cil = [], idc = [], S = 28;
  const push = (arr, p, n) => arr.push(p[0], p[1], p[2], n[0], n[1], n[2]);
  for (let i = 0; i <= S; i++) { const a = i / S * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); push(cil, [c, 0, s], [c, 0, s]); push(cil, [c, 1, s], [c, 0, s]); }
  for (let i = 0; i < S; i++) { const a = i * 2; idc.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  for (const [y, ny] of [[0, -1], [1, 1]]) {
    const c0 = cil.length / 6; push(cil, [0, y, 0], [0, ny, 0]);
    for (let i = 0; i <= S; i++) { const a = i / S * Math.PI * 2; push(cil, [Math.cos(a), y, Math.sin(a)], [0, ny, 0]); }
    for (let i = 0; i < S; i++) idc.push(...(ny < 0 ? [c0, c0 + 1 + i, c0 + 2 + i] : [c0, c0 + 2 + i, c0 + 1 + i]));
  }
  const cub = [], idx = [];
  for (const [ax, sg] of [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]]) {
    const b = cub.length / 6, u = (ax + 1) % 3, v = (ax + 2) % 3;
    for (const [a, c] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const p = [0, 0, 0], n = [0, 0, 0]; p[ax] = sg; p[u] = a; p[v] = c; n[ax] = sg; push(cub, p, n); }
    idx.push(...(sg > 0 ? [b, b + 1, b + 2, b, b + 2, b + 3] : [b, b + 2, b + 1, b, b + 3, b + 2]));
  }
  const esf = [], ide = [], A = 16, B = 10;
  for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) { const th = j / B * Math.PI, ph = i / A * Math.PI * 2, p = [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)]; push(esf, p, p); }
  for (let j = 0; j < B; j++) for (let i = 0; i < A; i++) { const a = j * (A + 1) + i, b = a + A + 1; ide.push(a, a + 1, b, a + 1, b + 1, b); }
  return { cil: [cil, idc], cub: [cub, idx], esf: [esf, ide], disco: [[0, 0, 0, 0, 1, 0, ...Array.from({ length: 33 }, (_, i) => { const a = i / 32 * Math.PI * 2; return [Math.cos(a), 0, Math.sin(a), 0, 1, 0]; }).flat()], Array.from({ length: 32 }, (_, i) => [0, i + 1, i + 2]).flat()] };
}
function c3ProgEq(ctx) {
  const { gl } = ctx, mk = (vs, fs, us, as) => {
    const pr = gl.createProgram();
    gl.attachShader(pr, c3Shader(gl, gl.VERTEX_SHADER, vs)); gl.attachShader(pr, c3Shader(gl, gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
    const u = {}, a = {};
    us.forEach(n => (u[n] = gl.getUniformLocation(pr, n))); as.forEach(n => (a[n] = gl.getAttribLocation(pr, n)));
    return { pr, u, a };
  };
  const der = gl.getExtension('OES_standard_derivatives');
  ctx.eq = mk(C3_EQ_VS, (der ? '#extension GL_OES_standard_derivatives : enable\n#define DER 1\n' : '') + C3_EQ_FS, ['uM', 'uT', 'uMN', 'uR', 'uU', 'uC', 'uVis', 'uZ', 'uL1', 'uL2', 'uV', 'uCor', 'uBrilho', 'uExp', 'uMetal', 'uAneis', 'uHull', 'uPx', 'uTinta'], ['aP', 'aN']);
  ctx.sombra = mk(C3_SOMBRA_VS, C3_SOMBRA_FS, ['uO', 'uRaio', 'uR', 'uU', 'uC', 'uVis', 'uZ', 'uA'], ['aP']);
  ctx.malhas = {};
  for (const [nome, [vs, is]] of Object.entries(c3Malhas())) {
    const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vs), gl.STATIC_DRAW);
    const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(is), gl.STATIC_DRAW);
    ctx.malhas[nome] = { vb, ib, n: is.length };
  }
}
/* materials of the old drawing's classes */
const C3_MAT = {
  eq: { cor: [0.78, 0.79, 0.81], brilho: 0.45, exp: 40, metal: 0.8 },    /* bars and handles: chrome */
  eqf: { cor: [0.5, 0.52, 0.55], brilho: 0.2, exp: 24, metal: 0.2 },     /* machine frames */
  cb: { cor: [0.3, 0.3, 0.32], brilho: 0.1, exp: 20, metal: 0 },         /* cables */
  pl: { cor: [0.11, 0.11, 0.12], brilho: 0.14, exp: 18, metal: 0, aneis: 1 }, /* plates: black, with rings */
  pl2: { cor: [0.55, 0.56, 0.58], brilho: 0.25, exp: 30, metal: 0.5 },   /* hubs */
  pd: { cor: [0.2, 0.2, 0.22], brilho: 0.1, exp: 16, metal: 0 },         /* pads */
  pd2: { cor: [0.2, 0.2, 0.22], brilho: 0.1, exp: 16, metal: 0 },
};
/* a solid: unit mesh + matrix (columns a, b, c) + translation */
const c3Peca = (malha, a, b, c, t, mat) => ({ malha, M: [a, b, c], t, mat });
function c3Cilindro(p0, p1, r, mat) {
  const d = vSub(p1, p0), L = vLen(d);
  if (L < 1e-6) return null;
  const y = vMul(d, 1 / L), x = c3Perp([0, 1, 0], y) || c3Perp([1, 0, 0], y), z = vCross(x, y);
  return c3Peca('cil', vMul(x, r), d, vMul(z, r), p0, mat);
}
/* a plate centred at p along axis n: radius r, thickness e, with a lighter rim */
function c3Anilha(p, n, r, e, out) {
  n = vNorm(n);
  out.push(c3Cilindro(vSub(p, vMul(n, e / 2)), vAdd(p, vMul(n, e / 2)), r, 'pl'));
  out.push(c3Cilindro(vSub(p, vMul(n, e / 2 + 0.15)), vAdd(p, vMul(n, e / 2 + 0.15)), r * 0.28, 'pl2'));
}
/* the old flat pieces turned into solids; dumbbells and barbells get their real shape */
function c3Equip(eq) {
  const out = [];
  for (const q of eq || []) {
    if (q.k3 === 'halter') {
      const e = vNorm(q.eixo), p = q.p, r = q.r;
      out.push(c3Cilindro(vSub(p, vMul(e, 7.2)), vAdd(p, vMul(e, 7.2)), 1.55, 'eq'));
      for (const sg of [1, -1]) {
        const ex = vMul(e, sg);
        out.push(c3Cilindro(vAdd(p, vMul(ex, 6.6)), vAdd(p, vMul(ex, 7.6)), 2.4, 'eq'));
        c3Anilha(vAdd(p, vMul(ex, 9.0)), e, r, 2.6, out);
        c3Anilha(vAdd(p, vMul(ex, 11.4)), e, r * 0.86, 2.2, out);
        out.push(c3Cilindro(vAdd(p, vMul(ex, 12.5)), vAdd(p, vMul(ex, 13.4)), 1.9, 'eq'));
      }
      continue;
    }
    if (q.k3 === 'barra') {
      const L = vNorm(q.lat), c = q.c, m = q.meia, r = q.r;
      out.push(c3Cilindro(vSub(c, vMul(L, m - 17)), vAdd(c, vMul(L, m - 17)), 1.4, 'eq'));
      for (const sg of [1, -1]) {
        const ex = vMul(L, sg);
        out.push(c3Cilindro(vAdd(c, vMul(ex, m - 17.5)), vAdd(c, vMul(ex, m - 16)), 3.0, 'eq'));
        out.push(c3Cilindro(vAdd(c, vMul(ex, m - 16)), vAdd(c, vMul(ex, m + 6)), 2.5, 'eq'));
        c3Anilha(vAdd(c, vMul(ex, m - 13.8)), L, r, 3.6, out);
        c3Anilha(vAdd(c, vMul(ex, m - 9.6)), L, r * 0.72, 3.0, out);
      }
      continue;
    }
    if (q.k3) continue; /* the flat parts of a dumbbell or barbell */
    if (q.t === 'l') out.push(c3Cilindro(q.a, q.b, Math.max(0.6, q.w / 2), q.c === 'pd' ? 'pd' : q.c));
    else if (q.t === 'c') out.push(c3Peca('esf', [q.r, 0, 0], [0, q.r, 0], [0, 0, q.r], q.p, q.c === 'b' ? 'eqf' : q.c));
    else if (q.t === 'd') c3Anilha(q.p, q.n, q.r, 2.8, out);
    else if (q.t === 'x') {
      const c = vLerp(q.min, q.max, 0.5), h = vMul(vSub(q.max, q.min), 0.5);
      out.push(c3Peca('cub', [h[0], 0, 0], [0, h[1], 0], [0, 0, h[2]], c, q.c || 'pd'));
    } else if (q.t === 'o') out.push(c3Peca('cub', q.u, q.v, q.w, q.c, q.c2 || 'pd'));
  }
  return out.filter(Boolean);
}
function c3Uniformes(gl, u, cam, vis) {
  gl.uniform3fv(u.uR, cam.r); gl.uniform3fv(u.uU, cam.u); gl.uniform3fv(u.uC, cam.c);
  gl.uniform4f(u.uVis, vis[0], -(vis[1] + vis[3]), vis[2], vis[3]);
  gl.uniform2f(u.uZ, 0, 400);
}
const c3Luz = cam => {
  const L = (x, y, z) => { const v = [cam.r[0] * x + cam.u[0] * y + cam.c[0] * z, cam.r[1] * x + cam.u[1] * y + cam.c[1] * z, cam.r[2] * x + cam.u[2] * y + cam.c[2] * z], l = Math.hypot(...v); return v.map(k => k / l); };
  return [L(-0.42, 0.62, 0.66), L(0.7, 0.1, 0.4)];
};
function c3DesenharEquip(ctx, cam, vis, pecas) {
  const { gl } = ctx, P = ctx.eq, [L1, L2] = c3Luz(cam), vp = gl.getParameter(gl.VIEWPORT);
  gl.useProgram(P.pr);
  c3Uniformes(gl, P.u, cam, vis);
  gl.uniform3fv(P.u.uL1, L1); gl.uniform3fv(P.u.uL2, L2); gl.uniform3fv(P.u.uV, cam.c);
  gl.uniform2f(P.u.uPx, vp[2], vp[3]); gl.uniform3fv(P.u.uTinta, C3_COR.claro.tinta);
  for (let i = 0; i < 16; i++) gl.disableVertexAttribArray(i);
  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS);
  for (const contorno of [true, false]) {
    if (contorno) { gl.enable(gl.CULL_FACE); gl.cullFace(gl.FRONT); } else gl.disable(gl.CULL_FACE);
    gl.uniform1f(P.u.uHull, contorno ? (ctx.linha || 1.3) * 0.85 : 0);
    for (const pc of pecas) {
      const m = ctx.malhas[pc.malha], mat = C3_MAT[pc.mat] || C3_MAT.eqf, [a, b, c] = pc.M;
      gl.bindBuffer(gl.ARRAY_BUFFER, m.vb);
      gl.enableVertexAttribArray(P.a.aP); gl.vertexAttribPointer(P.a.aP, 3, gl.FLOAT, false, 24, 0);
      gl.enableVertexAttribArray(P.a.aN); gl.vertexAttribPointer(P.a.aN, 3, gl.FLOAT, false, 24, 12);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ib);
      gl.uniformMatrix3fv(P.u.uM, false, [...a, ...b, ...c]);
      /* normals: inverse transpose of [a b c] = columns (b x c, c x a, a x b) / det */
      const bc = vCross(b, c), ca = vCross(c, a), ab = vCross(a, b), det = vDot(a, bc) || 1;
      gl.uniformMatrix3fv(P.u.uMN, false, [...vMul(bc, 1 / det), ...vMul(ca, 1 / det), ...vMul(ab, 1 / det)]);
      gl.uniform3fv(P.u.uT, pc.t);
      gl.uniform3fv(P.u.uCor, mat.cor); gl.uniform1f(P.u.uBrilho, mat.brilho); gl.uniform1f(P.u.uExp, mat.exp); gl.uniform1f(P.u.uMetal, mat.metal);
      gl.uniform1f(P.u.uAneis, mat.aneis || 0);
      if (contorno) gl.cullFace(det < 0 ? gl.BACK : gl.FRONT); /* a mirrored box turns its faces inside out */
      gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0);
    }
  }
  gl.disable(gl.CULL_FACE);
}
function c3DesenharSombra(ctx, cam, vis, o, rx, rz, alfa) {
  const { gl } = ctx, P = ctx.sombra, m = ctx.malhas.disco;
  gl.useProgram(P.pr);
  c3Uniformes(gl, P.u, cam, vis);
  for (let i = 0; i < 16; i++) gl.disableVertexAttribArray(i);
  gl.bindBuffer(gl.ARRAY_BUFFER, m.vb);
  gl.enableVertexAttribArray(P.a.aP); gl.vertexAttribPointer(P.a.aP, 3, gl.FLOAT, false, 24, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ib);
  gl.uniform3fv(P.u.uO, o); gl.uniform2f(P.u.uRaio, rx, rz); gl.uniform1f(P.u.uA, alfa);
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
  gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0);
  gl.depthMask(true); gl.disable(gl.BLEND);
}


/* ---------- in the app: the "How to" player and the workout cards ---------- */
/* grips the equipment alone cannot tell: palms up for curls and chin-ups, palms facing for hammer and neutral bars */
const C3_PEGA = {
  rosca_barra: 'sup', rosca_alternada: 'sup', rosca_inclinada: 'sup', rosca_scott: 'sup', rosca_polia: 'sup', rosca_bayesian: 'sup', rosca_mochila: 'sup', rosca_elastico: 'sup',
  barra_supinada: 'sup', rosca_martelo: 'neu', puxada_neutra: 'neu', triceps_corda: 'neu',
};
function c3TemWebGL() {
  if (C3.webgl != null) return C3.webgl;
  try { const c = document.createElement('canvas'); C3.webgl = !!(c.getContext('webgl') && window.Float32Array); } catch { C3.webgl = false; }
  return C3.webgl;
}
/* starts loading the body once; when it arrives, the open figure and the cards switch to 3D */
function c3Iniciar() {
  if (C3.dados || C3.carregando || C3.falhou || !c3TemWebGL()) return;
  c3Carregar('art/corpo3d.bin').then(() => {
    for (const k of Object.keys(MINI)) delete MINI[k];
    document.querySelectorAll('.fig.mini[data-id]').forEach(b => { b.innerHTML = miniFigura(b.dataset.id); });
    if (Fig.fig && $('#figSvg')) { c3Encaixar(); if (Fig.pausado || Fig.estatico) desenharFigura(Fig.k); }
  }).catch(() => {});
}
function c3Pronto() { return !!C3.dados && !C3.falhou; }
/* the visible rectangle: the viewBox fitted into the canvas like preserveAspectRatio "meet" */
function c3Meet(vb, asp) {
  let [x0, y0, w, h] = vb;
  if (w / h < asp) { const w2 = h * asp; x0 -= (w2 - w) / 2; w = w2; } else { const h2 = w / asp; y0 -= (h2 - h) / 2; h = h2; }
  return [x0, y0, w, h];
}
function c3CorCSS(nome, padrao) {
  const s = getComputedStyle(document.documentElement).getPropertyValue(nome).trim(), m = s.match(/rgba?\(([^)]+)\)/);
  if (m) { const p = m[1].split(',').map(Number); return [p[0] / 255, p[1] / 255, p[2] / 255, p.length > 3 ? p[3] : 1]; }
  const hx = s.match(/^#([0-9a-f]{6})$/i);
  if (hx) { const n = parseInt(hx[1], 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255, 1]; }
  return padrao;
}
function c3Grupos(fig) {
  const g = new Float32Array(20), G = C3.dados.meta.grupos, mus = fig.mus || [[], []];
  (mus[1] || []).forEach(m => { const i = G.indexOf(m); if (i > 0) g[i] = 2; });
  (mus[0] || []).forEach(m => { const i = G.indexOf(m); if (i > 0) g[i] = 1; });
  return g;
}
/* everything for one moment of the movement, drawn into ctx at size cw x ch */
function c3DesenharCena(ctx, fig, k, cam, vb, cw, ch, fantK) {
  const gl = ctx.gl, vis = c3Meet(vb, cw / ch);
  gl.viewport(0, 0, cw, ch);
  gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  const grupos = c3Grupos(fig), cena = kk => {
    const r = fig.pose(kk), J = corpo(r.corpo), eq = [...(r.atras ? r.atras(J) : []), ...(r.eq ? r.eq(J) : [])];
    return { J, eq, q: c3Pose(J, { gR: c3Pegada(eq, J.hR), gL: c3Pegada(eq, J.hL), pR: C3_PEGA[fig.idEx], pL: C3_PEGA[fig.idEx] }) };
  };
  if (fantK != null) {
    const g = cena(fantK), cor = c3CorCSS('--fig-gh', [0.17, 0.24, 0.31, 0.13]), fundo = c3CorCSS('--surface-2', [0.95, 0.96, 0.98, 1]), a = Math.min(0.5, cor[3] * 2.2);
    c3DesenharCorpo(ctx, cam, vis, g.q, grupos, 'claro', null, [fundo[0] * (1 - a) + cor[0] * a, fundo[1] * (1 - a) + cor[1] * a, fundo[2] * (1 - a) + cor[2] * a, 1]);
    gl.clear(gl.DEPTH_BUFFER_BIT);
  }
  const c = cena(k);
  c3DesenharSombra(ctx, cam, vis, [c.J.P[0], 0.15, 0], 46, 30, 0.2);
  c3DesenharEquip(ctx, cam, vis, c3Equip(c.eq));
  c3DesenharCorpo(ctx, cam, vis, c.q, grupos, 'claro');
}
/* the live canvas of the player: one for the whole session, moved into each "How to" sheet */
function c3Encaixar() {
  const palco = $('.fig-palco');
  if (!palco || !c3Pronto()) return null;
  if (!C3.vivo) {
    const cv = document.createElement('canvas');
    cv.className = 'fig-gl'; cv.setAttribute('aria-hidden', 'true');
    try { const ctx = c3Contexto(cv); c3ProgEq(ctx); C3.vivo = { cv, ctx }; }
    catch { C3.falhou = true; return null; }
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); C3.falhou = true; C3.vivo = null; cv.remove(); $('.fig-palco')?.classList.remove('gl'); if (Fig.fig) desenharFigura(Fig.k); });
  }
  if (C3.vivo.cv.parentNode !== palco) palco.prepend(C3.vivo.cv);
  palco.classList.add('gl');
  return C3.vivo;
}
/* draws the live figure in 3D; false when 3D is not available (the SVG drawing is used instead) */
function c3Figura(k, cam, vb, fantK) {
  const v = c3Encaixar();
  if (!v) return false;
  const r = v.cv.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  const cw = Math.max(1, Math.round(r.width * dpr)), ch = Math.max(1, Math.round(r.height * dpr));
  if (v.cv.width !== cw || v.cv.height !== ch) { v.cv.width = cw; v.cv.height = ch; }
  v.ctx.linha = Math.max(1.2, 1.0 * dpr);
  try { c3DesenharCena(v.ctx, Fig.fig, k, cam, vb, cw, ch, fantK); } catch (e) { C3.falhou = true; return false; }
  return true;
}
/* a still picture for a workout card, rendered once and kept as an image */
function c3Mini(f, id) {
  if (!c3Pronto()) return null;
  try {
    if (!C3.mini) { const cv = document.createElement('canvas'); cv.width = 192; cv.height = 156; const ctx = c3Contexto(cv); c3ProgEq(ctx); ctx.linha = 1.6; C3.mini = { cv, ctx }; }
    const cam = camera(f.camA[0], f.camA[1]), vb = enquadrar(f, cam);
    c3DesenharCena(C3.mini.ctx, f, f.iso ? 0 : 0.7, cam, vb, 192, 156);
    return `<img class="fig-img" src="${C3.mini.cv.toDataURL('image/png')}" alt="">`;
  } catch { C3.falhou = true; return null; }
}

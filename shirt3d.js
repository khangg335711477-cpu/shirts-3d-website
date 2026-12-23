/* 3D shirt: mesh, kapra, print aur light. Yahan kuch badalne ki zaroorat nahi. */
const Shirt3D = (() => {
  const T = THREE, geo = {};
  const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;
  const W = { short: .94, long: 1.5 }, TOP = .025, HIGH = .745;          // print sheet size in metres
  const U = { time: { value: 0 }, twist: { value: 0 } };

  const load = kind => {
    if (geo[kind]) return geo[kind];
    const m = MESH[kind === "long" ? "long" : "tee"], p = new Int16Array(bytes(m.pos)), n = new Int8Array(bytes(m.nor)), f = new Int16Array(bytes(m.flat)), ix = new Uint16Array(bytes(m.idx));
    const N = p.length / 3, pos = new Float32Array(N * 3), nor = new Float32Array(N * 3), uv = new Float32Array(N * 2), col = new Float32Array(N * 3), w = W[kind];
    for (let i = 0; i < N * 3; i++) { pos[i] = p[i] / m.scale; nor[i] = n[i] / 127; }
    for (let i = 0; i < N; i++) { const b = i >= m.front; uv[i * 2] = (b ? -1 : 1) * f[i * 2] / m.scale / w + .5; uv[i * 2 + 1] = 1 - (TOP - f[i * 2 + 1] / m.scale) / HIGH; }
    // valleys of folds get a little darker
    const avg = new Float32Array(N * 3), cnt = new Float32Array(N);
    let cav = new Float32Array(N); const near = (src, dst, k) => { dst.fill(0); cnt.fill(0); for (let t = 0; t < ix.length; t += 3) for (let a = 0; a < 3; a++) { const i = ix[t + a], j = ix[t + (a + 1) % 3]; for (let q = 0; q < k; q++) { dst[i * k + q] += src[j * k + q]; dst[j * k + q] += src[i * k + q]; } cnt[i]++; cnt[j]++; } for (let i = 0; i < N; i++) for (let q = 0; q < k; q++) dst[i * k + q] /= cnt[i] || 1; };
    let sm = pos.slice(); for (let r = 0; r < 14; r++) { near(sm, avg, 3); sm = avg.slice(); }
    for (let i = 0; i < N; i++) cav[i] = (sm[i * 3] - pos[i * 3]) * nor[i * 3] + (sm[i * 3 + 1] - pos[i * 3 + 1]) * nor[i * 3 + 1] + (sm[i * 3 + 2] - pos[i * 3 + 2]) * nor[i * 3 + 2];
    const tmp = new Float32Array(N); for (let r = 0; r < 2; r++) { near(cav, tmp, 1); cav = tmp.slice(); }
    for (let i = 0; i < N; i++) { const c = Math.max(.55, Math.min(1.06, 1 - cav[i] * 190)); col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = c; }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.BufferAttribute(pos, 3)); g.setAttribute("normal", new T.BufferAttribute(nor, 3)); g.setAttribute("uv", new T.BufferAttribute(uv, 2)); g.setAttribute("color", new T.BufferAttribute(col, 3));
    g.setIndex(new T.BufferAttribute(ix, 1));
    let split = 0; while (split < ix.length && ix[split] < m.front) split++;
    split -= split % 3; g.addGroup(0, split, 0); g.addGroup(split, ix.length - split, 1);

    // collar rib and rolled edges swept along the open edges
    const trims = { rib: [], edge: [] }, neckY = Math.max(...m.loops.map(l => pos[l[0] * 3 + 1]));
    for (const l of m.loops) {
      const neck = pos[l[0] * 3 + 1] === neckY, L = l.length, P = l.map(i => new T.Vector3().fromArray(pos, i * 3)), Q = l.map(i => new T.Vector3().fromArray(nor, i * 3)), mid = new T.Vector3(); P.forEach(v => mid.addScaledVector(v, 1 / L));
      let D = P.map((v, i) => { const t = P[(i + 1) % L].clone().sub(P[(i + L - 1) % L]).normalize(); return Q[i].clone().cross(t).normalize(); });
      const smooth = A => A.map((v, i) => v.clone().add(A[(i + 1) % L]).add(A[(i + L - 1) % L]).normalize());
      // out of the cloth: toward the hole
      const bodyC = new T.Vector3(0, 0, 0); let s = 0; D.forEach((d, i) => s += d.dot(neck ? new T.Vector3(0, 1, 0) : P[i].clone().sub(bodyC))); if (s < 0) D.forEach(d => d.negate());
      for (let r = 0; r < 6; r++) { D = smooth(D); } let Z = Q; for (let r = 0; r < 5; r++) Z = smooth(Z);
      let R = P; for (let r = 0; r < 3; r++) R = R.map((v, i) => v.clone().multiplyScalar(2).add(R[(i + 1) % L]).add(R[(i + L - 1) % L]).multiplyScalar(.25));
      const prof = neck ? [[-.003, -.0016], [-.003, .0014], [.001, .003], [.008, .0036], [.016, .0032], [.0205, .0016], [.021, -.0004], [.0195, -.0024], [.01, -.003], [0, -.0026]] : [[-.004, -.0014], [-.004, .0012], [0, .0018], [.0022, .0011], [.003, -.0002], [.0018, -.0015]];
      const v = [], u = [], id = [], K = prof.length; let run = 0;
      for (let i = 0; i <= L; i++) { const j = i % L; if (i) run += R[j].distanceTo(R[(i - 1) % L]); prof.forEach(([a, b], k) => { const q = R[j].clone().addScaledVector(D[j], a).addScaledVector(Z[j], b); v.push(q.x, q.y, q.z); u.push(run * 8, k / K); }); }
      for (let i = 0; i < L; i++) for (let k = 0; k < K; k++) { const a = i * K + k, b = i * K + (k + 1) % K, c = a + K, d = b + K; id.push(a, c, b, b, c, d); }
      const e = new T.BufferGeometry(); e.setAttribute("position", new T.Float32BufferAttribute(v, 3)); e.setAttribute("uv", new T.Float32BufferAttribute(u, 2)); e.setIndex(id); e.computeVertexNormals();
      trims[neck ? "rib" : "edge"].push(e);
    }
    return geo[kind] = { g, trims, kind };
  };

  const canvas = (w, h) => Object.assign(document.createElement("canvas"), { width: w, height: h });
  let knit, rib;
  const bumps = () => {
    if (knit) return;
    let c = canvas(64, 64), x = c.getContext("2d"); x.fillStyle = "#555"; x.fillRect(0, 0, 64, 64);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { x.strokeStyle = "#fff"; x.lineWidth = 5; x.lineCap = "round"; x.beginPath(); x.moveTo(i * 16 + 3, j * 16 + 2); x.lineTo(i * 16 + 8, j * 16 + 12); x.lineTo(i * 16 + 13, j * 16 + 2); x.stroke(); }
    knit = new T.CanvasTexture(c); knit.wrapS = knit.wrapT = T.RepeatWrapping; knit.anisotropy = 8;
    c = canvas(64, 4); x = c.getContext("2d"); const g = x.createLinearGradient(0, 0, 64, 0); for (let i = 0; i <= 16; i++) g.addColorStop(i / 16, i % 2 ? "#fff" : "#222"); x.fillStyle = g; x.fillRect(0, 0, 64, 4);
    rib = new T.CanvasTexture(c); rib.wrapS = rib.wrapT = T.RepeatWrapping; rib.repeat.set(4, 1);
  };
  // cloth lags behind when the shirt spins, and breathes a little
  const move = m => { m.onBeforeCompile = s => { s.uniforms.uT = U.time; s.uniforms.uW = U.twist;
    s.vertexShader = "uniform float uT,uW;\n" + s.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
      float low=smoothstep(.3,-.36,position.y); float an=uW*low*low; float cs=cos(an),sn=sin(an);
      transformed.xz=mat2(cs,-sn,sn,cs)*transformed.xz*(1.+abs(uW)*.16*low);
      transformed.z+=sin(position.x*9.+uT*1.7+position.y*6.)*.005*low; transformed.x+=sin(position.y*8.+uT*1.3)*.003*low;`); }; return m; };

  const lum = h => { const n = parseInt(h.slice(1), 16); return (.3 * (n >> 16) + .59 * (n >> 8 & 255) + .11 * (n & 255)) / 255; };
  // draws one side of the print sheet; units are metres on the flat shirt, 0,0 = middle of the shoulder line
  const paint = (c, s, back) => {
    const kind = s.sleeve === "long" ? "long" : "short", x = c.getContext("2d"), k = c.width / W[kind]; x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = s.color; x.fillRect(0, 0, c.width, c.height);
    x.setTransform(k, 0, 0, c.height / HIGH, c.width / 2, TOP * c.height / HIGH);
    const F = "900 100px Archivo, Arial, sans-serif"; x.textAlign = "center"; x.textBaseline = "alphabetic";
    const say = (t, y, wide, high, fill, line) => { if (!t) return; x.save(); x.font = F; try { x.fontStretch = "expanded"; } catch {} const m = x.measureText(t), h = m.actualBoundingBoxAscent || 70, sx = wide / m.width, sy = high ? high / h : sx; x.translate(0, y); x.scale(Math.min(sx, sy * 1.7), high ? Math.min(sy, sx * 1.9) : sy); if (line) { x.lineWidth = 1.6; x.strokeStyle = line; x.strokeText(t, 0, 0); } else { x.fillStyle = fill; x.fillText(t, 0, 0); } x.restore(); };
    const A = s.ink, B = s.ink2 || s.ink, word = s.says || "";
    if (s.print === "stripes") { x.fillStyle = A; for (let y = .15; y < .69; y += .036) x.fillRect(-1, y, 2, .013); }
    if (s.print === "stack") { const n = back ? 6 : 4; for (let i = 0; i < n; i++) say(word, .2 + i * .073, .34, .06, i % 2 ? null : A, i % 2 ? A : null); }
    if (s.print === "sun") { const r = back ? .15 : .12, cy = back ? .27 : .25; x.save(); x.beginPath(); x.arc(0, cy, r, 0, 7); x.clip(); x.fillStyle = A; x.fillRect(-1, 0, 2, cy); for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? B : A; const y = cy + r * (1 - Math.pow(1 - i / 8, 1.25)); x.fillRect(-1, y, 2, r * .1 * (1 - i / 11)); } x.restore(); say(word, cy + r + .052, back ? .3 : .24, 0, A); }
    if (s.print === "waves") { x.lineWidth = .0075; for (let i = 0; i < 13; i++) { x.strokeStyle = i % 3 === 1 ? B : A; x.beginPath(); for (let q = -.17; q <= .17; q += .004) { const y = .17 + i * .0175 + Math.sin(q * 21 + i * .42) * .017 * (1 - i / 22); q === -.17 ? x.moveTo(q, y) : x.lineTo(q, y); } x.stroke(); } say(word, .47, .34, 0, A); }
    if (s.print === "dots") { for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) { const X = (i - 4) * .036, Y = .16 + j * .036, d = Math.hypot(i - 4, j - 4) / 5.6; x.fillStyle = (i + j) % 3 ? A : B; x.beginPath(); x.arc(X, Y, Math.max(.0015, .0175 * (back ? d : 1 - d)), 0, 7); x.fill(); } }
    if (s.print === "small") { if (back) { say(word, .21, .36, .08, A); say(word, .3, .36, .08, null, B); say(word, .39, .36, .08, null, B); } else { x.save(); x.translate(.092, 0); say(word, .18, .085, 0, A); x.fillStyle = A; x.fillRect(-.0425, .188, .085, .004); x.restore(); } }
    if (s.print === "custom" && word && !(s.pic && !back)) say(word, s.pic ? .24 : .27, .33, word.length < 4 ? .13 : .11, A);
    if (s.pic && !back) { const i = s.pic, q = Math.min(.3 / i.width, .32 / i.height); x.drawImage(i, -i.width * q / 2, .155, i.width * q, i.height * q); if (s.print === "custom") say(word, .155 + i.height * q + .05, .26, 0, A); }
    // stitch lines: hem, cuffs and shoulders
    const an = (kind === "long" ? 30 : 28) * Math.PI / 180, L = kind === "long" ? .56 : .235, O = kind === "long" ? .115 : .195, co = Math.cos(an), si = Math.sin(an);
    x.strokeStyle = lum(s.color) > .4 ? "rgba(0,0,0,.3)" : "rgba(255,255,255,.22)"; x.lineWidth = .0014; x.setLineDash([.0042, .0024]);
    for (const e of [.02, .025]) { x.beginPath(); x.moveTo(-.3, .7 - e); x.lineTo(.3, .7 - e); x.stroke(); for (const d of [1, -1]) { const X = .232 + (L - e) * co, Y = .046 + (L - e) * si; x.beginPath(); x.moveTo(d * X, Y); x.lineTo(d * (X - O * si * 1.2), Y + O * co * 1.2); x.stroke(); } }
    x.strokeStyle = "rgba(0,0,0,.28)"; x.setLineDash([]); x.lineWidth = .0022; for (const d of [1, -1]) { x.beginPath(); x.moveTo(d * .232, .04); x.quadraticCurveTo(d * .222, .16, d * .275, .285); x.stroke(); }
  };

  const make = (spec, res = 2048) => {
    bumps(); const kind = spec.sleeve === "long" ? "long" : "short", G = load(kind), grp = new T.Group();
    const h = Math.round(res * HIGH / W[kind]), sides = [0, 1].map(() => { const t = new T.CanvasTexture(canvas(res, h)); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; });
    const kb = knit.clone(); kb.repeat.set(W[kind] * 95, HIGH * 95); kb.needsUpdate = true;
    const base = { roughness: .82, sheen: .35, sheenRoughness: .6, side: T.DoubleSide, envMapIntensity: 1 };
    const mats = sides.map(map => move(new T.MeshPhysicalMaterial({ ...base, map, bumpMap: kb, bumpScale: .28, vertexColors: true })));
    const ribM = move(new T.MeshPhysicalMaterial({ ...base, bumpMap: rib, bumpScale: 1.4 })), edgeM = move(new T.MeshPhysicalMaterial(base));
    const depth = move(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide }));
    const add = (g, m) => { const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; o.customDepthMaterial = depth; o.frustumCulled = false; grp.add(o); };
    add(G.g, mats); G.trims.rib.forEach(g => add(g, ribM)); G.trims.edge.forEach(g => add(g, edgeM));
    const set = s => { for (const m of mats) { m.sheenColor.set(s.color).lerp(new T.Color("#fff"), .3); } ribM.color.set(s.color).multiplyScalar(.93); edgeM.color.set(s.color); ribM.sheenColor.copy(mats[0].sheenColor); edgeM.sheenColor.copy(mats[0].sheenColor); sides.forEach((t, i) => { paint(t.image, s, i === 1); t.needsUpdate = true; }); };
    set(spec); grp.userData = { set, kind, free() { sides.forEach(t => t.dispose()); kb.dispose(); [...mats, ribM, edgeM, depth].forEach(m => m.dispose()); } }; return grp;
  };
  // one plain shirt in one colour, no print sheet: very light
  const plain = (color, kind) => { bumps(); const G = load(kind), grp = new T.Group(), m = move(new T.MeshPhysicalMaterial({ color, roughness: .82, sheen: .35, side: T.DoubleSide, vertexColors: true })), n = move(new T.MeshPhysicalMaterial({ color, roughness: .82, side: T.DoubleSide }));
    grp.add(new T.Mesh(G.g, [m, m])); [...G.trims.rib, ...G.trims.edge].forEach(g => grp.add(new T.Mesh(g, n))); grp.traverse(o => o.frustumCulled = false); return grp; };

  const studio = (canvasEl, shadow = 2048) => {
    const r = new T.WebGLRenderer({ canvas: canvasEl, alpha: true, antialias: true, preserveDrawingBuffer: !!shadow && shadow < 0 });
    r.setClearColor(0, 0); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
    const s = new T.Scene(), room = new T.Scene(); room.background = new T.Color(.26, .26, .27);
    const box = (x, y, z, w, h, p) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(p, p, p), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m); };
    box(-5, 3, 3, 4, 6, 3.2); box(5, 1, 1, 2, 6, 2.4); box(0, 6, 0, 6, 5, 2.2); box(0, 0, -6, 9, 4, .8); box(1, -1, 7, 5, 4, .35);
    const pm = new T.PMREMGenerator(r); s.environment = pm.fromScene(room, .03).texture; pm.dispose();
    const key = new T.DirectionalLight("#fff", 1.5); key.position.set(-2.2, 2.4, 2.6); key.castShadow = true; const q = Math.abs(shadow); key.shadow.mapSize.set(q, q); Object.assign(key.shadow.camera, { left: -.9, right: .9, top: .9, bottom: -.9, near: .5, far: 8 }); key.shadow.normalBias = .012; key.shadow.radius = 9; s.add(key);
    const rim = new T.DirectionalLight("#fff", 1.1); rim.position.set(3, 1.5, -2); s.add(rim);
    const cam = new T.PerspectiveCamera(26, 1, .1, 20); cam.position.z = 3.2; return { r, s, cam, key };
  };
  return { make, plain, studio, U, lum };
})();

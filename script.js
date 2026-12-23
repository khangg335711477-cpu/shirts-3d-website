/* Motion graphics, scroll aur bag. Shirts badalne ke liye shirts.js kholein. */
{
const $ = i => document.getElementById(i), esc = v => String(v ?? "").replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const calm = SHOP.animation !== "on" && matchMedia("(prefers-reduced-motion:reduce)").matches; document.documentElement.classList.toggle("calm", calm);
const money = n => SHOP.currency + " " + Number(n).toLocaleString("en"), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, ss = t => t * t * (3 - 2 * t);
const on = h => Shirt3D.lum(h) > .6 ? "#141418" : "#ffffff", mid = s => s.sizes[Math.min(1, s.sizes.length - 1)];
document.title = SHOP.name + " shirts"; document.querySelectorAll("[data-shop]").forEach(e => e.textContent = SHOP[e.dataset.shop]); $("mail").textContent = SHOP.email; $("mail").href = "mailto:" + SHOP.email;

/* ---------- giant word ---------- */
let word = "";
const fit = () => { const w = $("word"), t = document.createElement("span"); t.textContent = word; t.style.cssText = "position:absolute;visibility:hidden;font-size:100px"; w.append(t); const n = t.offsetWidth || 1; t.remove(); w.style.fontSize = Math.min(innerWidth * .94 / n * 100, innerHeight * .56) + "px"; };
const setWord = t => { if (t === word) return; word = t; const w = $("word"); w.innerHTML = [...t].map(c => `<span>${esc(c)}</span>`).join(""); fit();
  if (!calm) [...w.children].forEach((e, i) => e.animate([{ transform: "translateY(105%) scaleY(1.7)", fontStretch: "62%" }, { transform: "translateY(0) scaleY(1)", fontStretch: "125%" }], { duration: 850, delay: i * 55, easing: "cubic-bezier(.16,1,.3,1)", fill: "backwards" })); };
const setBg = (c, dir = 1) => { const w = $("wipe"), root = document.documentElement.style; root.setProperty("--on", on(c)); if (calm || !w.childElementCount) { w.innerHTML = "<i></i>".repeat(7); root.setProperty("--bg", c); return; }
  const id = setBg.id = (setBg.id || 0) + 1; [...w.children].forEach((e, i) => { e.getAnimations().forEach(a => a.cancel()); e.style.background = c; e.style.transformOrigin = i % 2 ? "top" : "bottom"; const a = e.animate([{ transform: "scaleY(0)" }, { transform: "scaleY(1)" }], { duration: 620, delay: (dir > 0 ? i : 6 - i) * 45, easing: "cubic-bezier(.7,0,.2,1)", fill: "both" });
    if (i === (dir > 0 ? 6 : 0)) a.onfinish = () => { if (id !== setBg.id) return; root.setProperty("--bg", c); [...w.children].forEach(x => x.getAnimations().forEach(b => b.cancel())); }; }); };

/* ---------- 3D ---------- */
let S = null; try { S = Shirt3D.studio($("gl")); } catch (e) { console.warn("3D is not available here", e); }
const pics = {}, loadPic = s => !s.image ? null : new Promise(r => { const i = new Image(); i.onload = () => { pics[s.name] = i; try { const c = document.createElement("canvas").getContext("2d"); c.drawImage(i, 0, 0); c.getImageData(0, 0, 1, 1); s.pic = i; } catch { console.warn("Open the site with START.bat to use pictures"); } r(); }; i.onerror = r; i.src = s.image; });
const small = Math.min(innerWidth, innerHeight) < 600, RES = small ? 1024 : 2048;
let at = 0, live = null, liveB = {}, spin = 0, spinV = 0, dragY = 0, dragV = 0, pend = null, clones = [], ring = null, hold = false;
const custom = { name: "Your design", color: COLORS[0][0], bg: COLORS[0][1], ink: "#141418", print: "custom", says: "HELLO", sleeve: "short" };
const get = s => { const k = s.sleeve === "long" ? "long" : "short"; if (!liveB[k]) { liveB[k] = Shirt3D.make(s, RES); S.s.add(liveB[k]); } else liveB[k].userData.set(s); for (const q in liveB) liveB[q].visible = q === k; return live = liveB[k]; };
const ringText = (t, c) => { const cv = ring.material.map.image, x = cv.getContext("2d"); x.clearRect(0, 0, cv.width, cv.height); x.fillStyle = c; x.font = "800 84px Archivo, Arial"; x.textBaseline = "middle"; const one = t + "   /   ", n = Math.max(1, Math.round(cv.width / x.measureText(one).width)), k = cv.width / (x.measureText(one).width * n); x.scale(k, 1); for (let i = 0; i < n; i++) x.fillText(one, i * x.measureText(one).width, 72); x.setTransform(1, 0, 0, 1, 0, 0); ring.material.map.needsUpdate = true; };
if (S) {
  const cv = Object.assign(document.createElement("canvas"), { width: 4096, height: 142 }), tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = THREE.RepeatWrapping; tx.anisotropy = 8;
  ring = new THREE.Mesh(new THREE.CylinderGeometry(.44, .44, .095, 128, 1, true), new THREE.MeshBasicMaterial({ map: tx, transparent: true, side: THREE.DoubleSide, depthWrite: false })); S.s.add(ring);
}

/* ---------- choose a shirt ---------- */
$("pick").innerHTML = SHIRTS.map((s, i) => `<button type="button" style="--c:${esc(s.color)}" aria-label="${esc(s.name)}" data-i="${i}"></button>`).join("");
let scene = 0, mode = "film", timer;
const words = () => [SHIRTS[at].word, "SOFT", "COLLAR", "BACK", "COLOUR"];
const choose = (i, dir = 1, quiet) => { const n = SHIRTS.length; at = (i + n) % n; const s = SHIRTS[at];
  [...$("pick").children].forEach((b, k) => b.setAttribute("aria-pressed", k === at));
  $("hName").textContent = s.name; $("hText").textContent = s.text; $("hAdd").textContent = "Add to bag, " + money(s.price);
  if (!calm && !quiet) [$("hName"), $("hText")].forEach((e, k) => e.animate([{ clipPath: "inset(0 0 100% 0)", transform: "translateY(60%)" }, { clipPath: "inset(-10% 0 -20% 0)", transform: "none" }], { duration: 650, delay: 120 + k * 80, easing: "cubic-bezier(.16,1,.3,1)", fill: "backwards" }));
  setBg(s.bg, dir); setWord(words()[scene]); if (!S) return;
  if (calm || quiet || !live) { get(s); ringText(s.name + "   /   " + SHOP.name, on(s.bg)); } else { pend = s; spinV += dir * 17; } };
const auto = () => { clearInterval(timer); if (!calm) timer = setInterval(() => { if (mode === "film" && scene === 0 && !document.hidden && !hold && !$("bag").open) choose(at + 1); }, 5200); };
$("pick").onclick = e => { const b = e.target.closest("button"); if (b && +b.dataset.i !== at) { choose(+b.dataset.i, +b.dataset.i > at ? 1 : -1); auto(); } };
$("hAdd").onclick = () => add({ name: SHIRTS[at].name, size: mid(SHIRTS[at]) });
{ let x = 0; const g = $("gl"); g.onpointerdown = e => { hold = true; x = e.clientX; g.setPointerCapture(e.pointerId); }; g.onpointermove = e => { if (hold) { dragV = (e.clientX - x) * .01; dragY += dragV; x = e.clientX; } }; g.onpointerup = g.onpointercancel = () => { hold = false; auto(); }; }

/* ---------- scroll story: pose for each scene ---------- */
// x,y in screen halves, s = size, rx/ry = turn
const POSE = [
  { x: 0, y: .0, s: 1, rx: .02, ry: 0, ring: 1 }, { x: -.42, y: -.05, s: 2.3, rx: -.12, ry: .55, ring: 0 },
  { x: .36, y: -1.02, s: 2.9, rx: .42, ry: -.35, ring: 0 }, { x: -.3, y: .02, s: 1.12, rx: 0, ry: Math.PI - .28, ring: 0 }, { x: 0, y: .06, s: .84, rx: 0, ry: Math.PI * 2, ring: 0 },
];
const POSE_M = [
  { x: 0, y: .2, s: 1, rx: .02, ry: 0, ring: 1 }, { x: .2, y: .1, s: 2, rx: -.12, ry: .55, ring: 0 },
  { x: 0, y: -.42, s: 2.1, rx: .42, ry: -.35, ring: 0 }, { x: 0, y: .22, s: 1.08, rx: 0, ry: Math.PI - .28, ring: 0 }, { x: 0, y: .16, s: .74, rx: 0, ry: Math.PI * 2, ring: 0 },
];
let P = { x: 0, y: 0, s: 1, rx: 0, ry: 0, ring: 1, fan: 0 }, then = 0, tapeX = 0, sy = scrollY;
const secs = [...document.querySelectorAll(".scene")];
const layout = () => { if (S) { const w = innerWidth, h = innerHeight; S.r.setPixelRatio(Math.min(devicePixelRatio, small ? 2 : 1.75)); S.r.setSize(w, h, false); S.cam.aspect = w / h; S.cam.updateProjectionMatrix(); } fit(); };
addEventListener("resize", layout);
const place = (o, p, f) => { const H = S.cam.position.z * Math.tan(13 * Math.PI / 180), w = H * S.cam.aspect; o.scale.setScalar(p.s * f); o.position.set(p.x * w, p.y * H, 0); };
const tick = now => {
  requestAnimationFrame(tick); const dt = clamp((now - then) / 1000, .001, .1); then = now;
  const vh = innerHeight, phone = innerWidth <= 820, top = secs[0].getBoundingClientRect().top, shop = $("shop").getBoundingClientRect(), st = $("studio").getBoundingClientRect();
  // which scene are we in
  let p = 0; secs.forEach((e, i) => { const r = e.getBoundingClientRect(); if (r.top <= 0) p = i + clamp(-r.top / r.height); }); p = Math.min(p, 4);
  const next = st.top < vh * .7 ? "studio" : "film";
  if (next !== mode) { mode = next; dragY = 0; if (mode === "studio") { setBg(custom.bg); setWord("YOURS"); S && get(custom); } else { setBg(SHIRTS[at].bg, -1); setWord(words()[scene]); S && get(SHIRTS[at]); S && ringText(SHIRTS[at].name + "   /   " + SHOP.name, on(SHIRTS[at].bg)); } }
  const near = clamp(Math.round(p + .02), 0, 4); if (near !== scene) { scene = near; if (mode === "film") setWord(words()[scene]); }
  $("word").classList.toggle("dim", mode === "film" && scene > 0 && scene < 4);
  document.querySelector("header").classList.toggle("solid", shop.top < 40 && st.top > 40);
  // tape and scroll speed
  const vel = (scrollY - sy) / dt; sy = scrollY; if (!calm) { tapeX -= (70 + Math.abs(vel) * .25) * dt; const half = $("tape").offsetWidth / 2 || 1; if (-tapeX > half) tapeX += half; $("tape").style.transform = `translateX(${tapeX}px) skewX(${clamp(-vel / 130, -14, 14)}deg)`; }
  $("word").style.transform = `translateY(-50%) skewX(${clamp(vel / 260, -9, 9)}deg)`;
  if (!S || !live) return; if (shop.top <= 0 && shop.bottom >= vh) return;
  const A = phone ? POSE_M : POSE, i = Math.min(3, Math.floor(p)), q = ss(clamp((p - i - .18) / .64)); let G = {};
  if (mode === "studio") G = phone ? { x: 0, y: .42, s: .92, rx: 0, ry: 0, ring: 0, fan: 0 } : { x: .4, y: 0, s: 1.12, rx: 0, ry: 0, ring: 0, fan: 0 };
  else { for (const k in A[0]) G[k] = mix(A[i][k], A[i + 1][k], q); G.fan = i === 3 ? q : 0; }
  const e = calm ? 1 : 1 - Math.exp(-dt * 7); for (const k in P) P[k] += (G[k] - P[k]) * e;
  // spin with weight: design swaps at the fastest point
  spinV *= Math.exp(-dt * 3.1); spin += spinV * dt; if (pend && Math.abs(spin) > 1.45) { get(pend); ringText(pend.name + "   /   " + SHOP.name, on(pend.bg)); pend = null; }
  if (Math.abs(spinV) < 1.2 && !pend) { const goal = Math.round(spin / (2 * Math.PI)) * 2 * Math.PI; spin += (goal - spin) * (1 - Math.exp(-dt * 3.2)); if (Math.abs(goal - spin) < .001) spin = 0; }
  if (pend && Math.abs(spinV) < 1.5) spinV += Math.sign(spinV || 1) * 6;
  if (!hold) { dragV *= Math.exp(-dt * 3); dragY += dragV * dt * 30; if (mode === "film") dragY *= Math.exp(-dt * .9); }
  const t = now / 1000, idle = calm ? 0 : Math.sin(t * .7) * .2, turn = P.ry + spin + dragY + idle, U = Shirt3D.U; U.time.value = calm ? 0 : t;
  const om = tick.last === undefined ? 0 : (turn - tick.last) / dt; tick.last = turn; tick.tw = (tick.tw || 0) + (clamp(-om * .075, -.75, .75) - (tick.tw || 0)) * (1 - Math.exp(-dt * 9)); U.twist.value = tick.tw;
  const f = Math.min(1.36, S.cam.aspect * 1.42 / .8 * (live.userData.kind === "long" ? .82 : .8)); place(live, P, f); live.rotation.set(P.rx + (calm ? 0 : Math.sin(t * .9) * .025), turn, clamp(-om * .02, -.12, .12));
  if (!calm) live.position.y += Math.sin(t * 1.1) * .012;
  ring.visible = P.ring > .02 && mode === "film"; ring.position.copy(live.position); ring.position.y -= .2 * f; ring.scale.setScalar(f * mix(1.7, 1, P.ring) * P.s); ring.material.opacity = clamp(P.ring * 1.6 - .6); ring.rotation.set(.1, -t * .28 - spin * .35, -.05);
  // shirts fan out of the middle one
  if (P.fan > .01 && clones.at !== at) { clones.forEach(c => S.s.remove(c)); clones = SHIRTS.map((s, k) => k === at ? { color: "#f0b417" } : s).map(s => { const c = Shirt3D.plain(s.color, "short"); S.s.add(c); return c; }); clones.at = at; }
  clones.forEach((c, k) => { c.visible = P.fan > .01 && mode === "film"; if (!c.visible) return; const n = clones.length, side = k % 2 ? 1 : -1, step = Math.floor(k / 2) + 1, w = S.cam.position.z * Math.tan(13 * Math.PI / 180) * S.cam.aspect, gap = Math.min(w * .92 / Math.ceil(n / 2), .52);
    c.scale.setScalar(P.s * f * (1 - step * .09)); c.position.set(live.position.x + side * step * gap * P.fan, live.position.y + Math.sin(t * 1.1 + k) * .015, -step * .28 * P.fan - .02); c.rotation.set(0, turn + side * .28 * P.fan, 0); });
  S.r.render(S.s, S.cam);
};

/* ---------- shop cards, each photographed from the 3D shirt ---------- */
const unit = "SHIRTS  /  " + SHIRTS.map(s => s.word).join("  /  ") + "  /  "; $("tape").textContent = (unit + unit).repeat(2);
$("grid").innerHTML = SHIRTS.map((s, i) => `<article class="card" data-i="${i}" style="--b:${esc(s.bg)};--o:${on(s.bg)};--k:${Math.min(40, 88 / s.word.length)}"><button class="shot" type="button" aria-label="Turn ${esc(s.name)} around in 3D"><em aria-hidden="true">${esc(s.word)}</em><canvas width="640" height="652"></canvas><canvas width="640" height="652"></canvas></button>
  <div class="info"><div><b>${esc(s.name)}</b><span>${esc(money(s.price))}</span></div><p>${esc(s.text)}</p><div class="sizes" role="group" aria-label="Size">${s.sizes.map(z => `<button type="button" data-z="${esc(z)}" aria-pressed="${z === mid(s)}">${esc(z)}</button>`).join("")}</div><button class="fill" type="button" data-add>Add to bag</button></div></article>`).join("");
$("grid").onclick = e => { const b = e.target.closest("button"), c = e.target.closest(".card"); if (!b) return; const i = +c.dataset.i;
  if (b.dataset.z) c.querySelectorAll("[data-z]").forEach(x => x.setAttribute("aria-pressed", x === b)); else if (b.dataset.add !== undefined) add({ name: SHIRTS[i].name, size: c.querySelector("[aria-pressed=true]").dataset.z }); else { if (i !== at) choose(i, 1, true); auto(); scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" }); } };
const shots = async () => { let R; try { R = Shirt3D.studio(document.createElement("canvas"), -1024); } catch { return; } R.r.setPixelRatio(1); R.r.setSize(640, 652, false); R.cam.aspect = 640 / 652; R.cam.updateProjectionMatrix();
  for (let i = 0; i < SHIRTS.length; i++) { await new Promise(r => setTimeout(r, 60)); const s = SHIRTS[i], o = Shirt3D.make(s, 1024), cs = document.querySelectorAll(`.card[data-i="${i}"] canvas`), w = Shirt3D.U.twist.value; R.s.add(o); o.scale.setScalar(s.sleeve === "long" ? 1.32 : 1.55); Shirt3D.U.twist.value = 0;
    [-.32, Math.PI - .3].forEach((a, k) => { o.rotation.y = a; R.r.render(R.s, R.cam); cs[k].getContext("2d").drawImage(R.r.domElement, 0, 0); }); Shirt3D.U.twist.value = w; R.s.remove(o); o.userData.free(); }
  R.r.dispose(); R.r.forceContextLoss(); draw(); };

/* ---------- your design ---------- */
let long = false, cSize = "M"; const redo = () => { custom.ink = Shirt3D.lum(custom.color) > .5 ? "#141418" : "#ffffff"; if (S && mode === "studio") get(custom); };
$("cols").innerHTML = COLORS.map(([c, , nm], i) => `<button type="button" style="--c:${esc(c)}" aria-label="${esc(nm || "Colour " + (i + 1))}" aria-pressed="${!i}"></button>`).join("");
$("cols").onclick = e => { const b = e.target.closest("button"); if (!b) return; const i = [...$("cols").children].indexOf(b); [...$("cols").children].forEach(x => x.setAttribute("aria-pressed", x === b)); [custom.color, custom.bg] = COLORS[i]; redo(); spinV += 7; setBg(custom.bg); };
$("cText").oninput = e => { custom.says = e.target.value.toUpperCase(); redo(); };
$("cFile").onchange = e => { const f = e.target.files[0]; if (!f) return; const i = new Image(); i.onload = () => { const k = Math.min(1, 1200 / Math.max(i.width, i.height)), c = document.createElement("canvas"); c.width = i.width * k || 1; c.height = i.height * k || 1; c.getContext("2d").drawImage(i, 0, 0, c.width, c.height); custom.pic = c; redo(); spinV += 7; URL.revokeObjectURL(i.src); }; i.onerror = () => tell("That file is not a picture this browser can open"); i.src = URL.createObjectURL(f); };
$("cClear").onclick = () => { custom.pic = null; $("cFile").value = ""; redo(); };
$("cSleeve").onclick = e => { long = !long; custom.sleeve = long ? "long" : "short"; e.target.textContent = long ? "Short sleeves" : "Long sleeves"; redo(); };
$("cSizes").innerHTML = ["S", "M", "L", "XL"].map(z => `<button type="button" aria-pressed="${z === cSize}">${z}</button>`).join("");
$("cSizes").onclick = e => { const b = e.target.closest("button"); if (!b) return; cSize = b.textContent; [...$("cSizes").children].forEach(x => x.setAttribute("aria-pressed", x === b)); };
$("cAdd").textContent = "Add to bag, " + money(SHOP.customPrice);
$("cAdd").onclick = () => add({ name: "Your design", size: cSize, note: [(COLORS.find(c => c[0] === custom.color)[2] || custom.color).toLowerCase(), long ? "long sleeves" : "short sleeves", custom.says && `word "${custom.says}"`, custom.pic && "with my picture"].filter(Boolean).join(", "), b: custom.color });

/* ---------- bag ---------- */
let bag = []; const cost = b => b.name === "Your design" ? SHOP.customPrice : SHIRTS.find(s => s.name === b.name)?.price; try { bag = JSON.parse(localStorage.bag3d || "[]").filter(b => cost(b) !== undefined); } catch {}
const draw = () => { try { localStorage.bag3d = JSON.stringify(bag); } catch {} const sum = bag.reduce((n, b) => n + b.q * cost(b), 0); $("bagCount").textContent = bag.reduce((n, b) => n + b.q, 0);
  $("bagL").innerHTML = bag.map((b, i) => { const k = SHIRTS.findIndex(s => s.name === b.name), c = k >= 0 && document.querySelector(`.card[data-i="${k}"] canvas`); return `<div class="item">${c ? `<img alt="" src="${c.toDataURL()}" style="--b:${esc(SHIRTS[k].bg)}">` : `<i style="--b:${esc(b.b)}"></i>`}<div><b>${esc(b.name)}</b><small>Size ${esc(b.size)}, ${esc(money(cost(b)))}${b.note ? "<br>" + esc(b.note) : ""}</small></div><div class="qty"><button type="button" data-i="${i}" data-n="-1" aria-label="One less">&minus;</button>${b.q}<button type="button" data-i="${i}" data-n="1" aria-label="One more">+</button></div></div>`; }).join("") || "<p>Nothing here yet.</p>";
  const m = `Hello ${SHOP.name}, I would like to order:\n` + bag.map(b => `${b.q} x ${b.name}, size ${b.size}${b.note ? " (" + b.note + ")" : ""}`).join("\n") + `\nTotal: ${money(sum)}`;
  $("bagF").innerHTML = !bag.length ? "" : `<div class="total"><span>Total</span><span>${esc(money(sum))}</span></div>` + (SHOP.whatsapp ? `<a class="btn fill" target="_blank" rel="noopener" href="https://wa.me/${SHOP.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(m)}">Order on WhatsApp</a>${bag.some(b => /picture/.test(b.note)) ? "<p>Send your picture in the same WhatsApp chat.</p>" : ""}` : `<button class="fill" type="button" disabled>Order on WhatsApp</button><p>Shop owner: add your WhatsApp number in shirts.js to switch this on.</p>`); };
$("bagL").onclick = e => { const b = e.target.closest("button"); if (!b) return; const it = bag[b.dataset.i]; it.q += +b.dataset.n; if (it.q < 1) bag.splice(b.dataset.i, 1); draw(); };
let hush; const tell = t => { $("say").textContent = t; $("say").classList.add("on"); clearTimeout(hush); hush = setTimeout(() => $("say").classList.remove("on"), 2300); };
const add = n => { const o = bag.find(b => b.name === n.name && b.size === n.size && b.note === n.note); if (o) o.q++; else bag.push({ ...n, q: 1 }); draw(); tell(`${n.name}, size ${n.size}, is in your bag`); if (!calm) { $("bagBtn").animate([{ transform: "scale(1)" }, { transform: "scale(1.2) rotate(-3deg)" }, { transform: "scale(1)" }], 380); if (scrollY < innerHeight) spinV += 14; } };
$("bagBtn").onclick = () => $("bag").showModal(); $("bagX").onclick = () => $("bag").close(); $("bag").onclick = e => { if (e.target === $("bag")) $("bag").close(); };

/* ---------- start ---------- */
const wait = Promise.all([document.fonts?.load("900 100px Archivo").catch(() => {}), ...SHIRTS.map(loadPic)]);
Promise.race([wait, new Promise(r => setTimeout(r, 2500))]).then(() => { draw(); choose(0, 1, true); layout(); if (S && !calm) { spin = -2.6; P.s = .55; } auto(); requestAnimationFrame(tick); if (S) setTimeout(shots, 900); });
}

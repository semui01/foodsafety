// "No Safe Season": food poisoning in Japan, updated with MHLW data to 2025.
// Every beat is keyed to a spoken word via wt(line, 'word'). Stage space: 1080 x 1100, ground ~ y 880-1000.

// ---------------------------------------------------------------- palette & data
const C = {
  sum: '#F7B9A0', sum2: '#EE9779', aut: '#F3D29A', aut2: '#E3A85E', win: '#D6E8F2', win2: '#A9CDE3',
  lun: PAL.butter, lun2: '#F2D488', spr: '#F7C6D2', soil: '#A8835E', soil2: '#8C6A49',
  noro: '#8EB8DC', noro2: '#6E9CC8', spore: '#B39AD6', chick: '#E9B988', pink: '#F29FAA',
  leafA: '#E58A3A', leafB: '#C8553D', leafC: '#E9B949', sick: '#B7C58A', blue: '#5E8FB8', note: '#4A3F33',
};
// Monthly averages from MHLW food poisoning statistics (e-Stat table 12), via semui01.github.io/foodsafety
const D = {
  bact: [13.7, 13.4, 19.0, 26.5, 26.9, 40.4, 40.8, 41.0, 40.7, 36.8, 27.5, 22.1],      // bacterial incidents, 2016-2025
  all1721: [64.4, 81.6, 93.8, 84.4, 86.6, 86.2, 75.6, 76.4, 91.8, 100.0, 79.2, 81.8],  // all causes, 2017-2021
  all1625: [75.9, 91.9, 108.1, 93.3, 86.1, 91.3, 80.0, 73.7, 82.2, 94.3, 76.4, 80.8],  // all causes, 2016-2025
  plant: [0.5, 0.2, 1.1, 7.0, 4.7, 2.1, 2.0, 1.9, 5.2, 12.2, 5.3, 0.8],               // plant toxins, 2016-2025
};
const MON = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
const fmt = n => n >= 1000 ? Math.floor(n / 1000) + ',' + String(n % 1000).padStart(3, '0') : String(n);
function CV(cx, cy, sc, fn) { ctx.save(); ctx.translate(cx, cy); ctx.scale(SS * sc, SS * sc); fn(); ctx.restore(); }   // canvas-space anchor
function foot(t, t0, str, y = 1062) { G(540, y, 1, () => writeOn(str, 0, 0, 29, t, t0, .5, { font: F.lab, col: C.note, halo: 7 })); }

// ---------------------------------------------------------------- backgrounds
function mapleLeaf(s = 1, col = PAL.orange, seed = 2100) {
  ctx.save(); ctx.scale(s, s); const pts = [];
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i / 10 * TAU; const r = i % 2 ? 17 : (i === 4 || i === 6 ? 30 : 40); pts.push([Math.cos(a) * r, Math.sin(a) * r]); }
  shp(pts, { fill: col, lw: 3.5, seed, a: .9 }); ln(0, 8, 0, 44, { lw: 3.5, seed: seed + 1, a: .4 }); ctx.restore();
}
function leafFall(t, n = 9, seed = 1, a = 1) {
  for (let k = 0; k < n; k++) {
    const sp = .07 + hsh(seed * 31 + k) * .06, u = (hsh(seed * 7 + k * 3) + t * sp) % 1;
    const x = (hsh(seed * 11 + k * 5) * 1.1 - .05) * W + Math.sin(t * 1.4 + k * 2) * 40 * SS, y = (u * 1.15 - .08) * H, sc = SS * (.8 + hsh(k + seed) * .5);
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(Math.sin(t * 1.8 + k) * .9 + k); ctx.scale(sc, sc);
    mapleLeaf(1, [C.leafA, C.leafB, C.leafC][k % 3], 2100 + k * 3); ctx.restore();
  }
}
function snowFall(t, n = 24, seed = 2) {
  for (let k = 0; k < n; k++) {
    const sp = .05 + hsh(seed * 31 + k) * .05, u = (hsh(seed * 7 + k * 3) + t * sp) % 1;
    const x = hsh(seed * 11 + k * 5) * W + Math.sin(t * 1.2 + k) * 20 * SS, y = (u * 1.1 - .05) * H, r = (5 + hsh(k * 9 + seed) * 7) * SS + 2;
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(30,30,30,.5)'; ctx.stroke(); ctx.restore();
  }
}
function heatWaves(t, seed = 1) {
  for (let k = 0; k < 5; k++) {
    const x = SX(110 + k * 215), u = (t * .35 + k * .23) % 1, y0 = SY(880 - u * 520), pts = [];
    for (let j = 0; j <= 8; j++) pts.push([x + Math.sin(j * 1.2 + t * 4 + k) * 10 * SS, y0 - j * 18 * SS]);
    ctx.save(); ctx.globalAlpha = .5 * Math.sin(u * Math.PI); crv(pts, { lw: 4 * SS + 1, stroke: '#FFFFFF', seed: seed + k, a: .4 }); ctx.restore();
  }
}

// ---------------------------------------------------------------- props
function sunProp(t, s = 1, seed = 2001) {
  ctx.save(); ctx.scale(s, s); ctx.save(); ctx.rotate(t * .25);
  for (let k = 0; k < 10; k++) { const a = k / 10 * TAU, r1 = 122 + 10 * Math.sin(t * 5 + k * 1.7); ln(Math.cos(a) * 98, Math.sin(a) * 98, Math.cos(a) * r1, Math.sin(a) * r1, { lw: 8, seed: seed + k, a: .5 }); }
  ctx.restore(); circ(0, 0, 80, { fill: PAL.yellow, lw: 6, seed, off: [4, 5] }); kawaiiFace('shady', 4, .85, seed + 20); ctx.restore();
}
function seasonIcon(kind, s = 1, seed = 5500) {
  ctx.save(); ctx.scale(s, s);
  if (kind === 'sun') { for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; ln(Math.cos(a) * 52, Math.sin(a) * 52, Math.cos(a) * 72, Math.sin(a) * 72, { lw: 7, seed: seed + k, a: .3 }); } circ(0, 0, 40, { fill: PAL.yellow, lw: 6, seed }); }
  else if (kind === 'leaf') mapleLeaf(1.55, PAL.orange, seed);
  else if (kind === 'snow') { for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI + Math.PI / 2; ln(-Math.cos(a) * 64, -Math.sin(a) * 64, Math.cos(a) * 64, Math.sin(a) * 64, { lw: 9, seed: seed + k, a: .3, stroke: C.blue }); for (const e of [-1, 1]) { const ex = e * Math.cos(a) * 44, ey = e * Math.sin(a) * 44; ln(ex, ey, ex + Math.cos(a + e * 2.4) * 18 * e, ey + Math.sin(a + e * 2.4) * 18 * e, { lw: 6, seed: seed + 10 + k, a: .2, stroke: C.blue }); } } circ(0, 0, 13, { fill: PAL.white, lw: 4, seed: seed + 5 }); }
  else if (kind === 'flower') { for (let k = 0; k < 5; k++) { const a = k / 5 * TAU - Math.PI / 2; circ(Math.cos(a) * 30, Math.sin(a) * 30, 24, { fill: '#F59CB1', lw: 5, seed: seed + k }); } circ(0, 0, 17, { fill: PAL.yellow, lw: 5, seed: seed + 6 }); }
  else if (kind === 'loop') { crv(arcPts(0, 0, 54, 54, -2.4, 2.2, 18), { lw: 10, seed, a: .4 }); const a = 2.2, hx = Math.cos(a) * 54, hy = Math.sin(a) * 54; shp([[hx - 22, hy - 4], [hx + 14, hy - 22], [hx + 6, hy + 18]], { fill: INK, lw: 4, seed: seed + 1 }); ht('12', 0, 4, 46, { font: F.hand }); }
  else if (kind === 'x') { ln(-46, -46, 46, 46, { lw: 14, stroke: PAL.red, seed }); ln(46, -46, -46, 46, { lw: 14, stroke: PAL.red, seed: seed + 1 }); }
  else if (kind.startsWith('cal')) { box(-58, -56, 116, 112, { r: 12, fill: PAL.white, lw: 6, seed }); box(-58, -56, 116, 34, { r: 12, fill: PAL.red, lw: 6, seed: seed + 1 }); ht(kind.split(':')[1], 0, 20, 58, { font: F.hand }); }
  ctx.restore();
}
function monthPage(label, s = 1, seed = 2200, col = PAL.red) {
  ctx.save(); ctx.scale(s, s);
  box(-120, -130, 240, 260, { r: 14, fill: PAL.white, lw: 6, seed, off: [4, 5] }); box(-120, -130, 240, 70, { r: 14, fill: col, lw: 6, seed: seed + 1 });
  for (const k of [-1, 1]) circ(k * 60, -130, 11, { fill: PAL.paper, lw: 4, seed: seed + 2 + k });
  ht(label, 0, -93, 46, { col: '#fff' });
  for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) box(-98 + c * 40, -40 + r * 40, 28, 26, { fill: 'rgba(30,30,30,.08)', stroke: false, seed: seed + 10 + r * 5 + c });
  ctx.restore();
}
// 12-month bar chart; origin = bottom-left of the plot
function monthChart(t, o) {
  const w = o.w || 720, h = o.h || 420, gap = w / 12, bw = gap * .64, m = o.tm !== undefined ? E.io2(P(t, o.tm, o.tm + .9)) : 0, sd = o.seed || 3000;
  for (let i = 0; i < 12; i++) {
    const g0 = o.t0 + i * .04, grow = E.o3(P(t, g0, g0 + .5)), v = o.vals2 ? lerp(o.vals[i], o.vals2[i], m) : o.vals[i];
    const bh = Math.max(0, h * v / o.vmax * grow), x = i * gap + (gap - bw) / 2, hc = o.hi ? o.hi(i) : null;
    if (bh > 3) box(x, -bh, bw, bh, { fill: hc || o.col || PAL.taupe, lw: o.lw || 4.5, seed: sd + i, a: .8 });
    ht(MON[i], x + bw / 2, o.fs ? o.fs * .9 : 32, o.fs || 34, { col: hc ? INK : '#6A5A48' });
    const lab = o.lab ? o.lab(i) : null; if (lab && grow > .9) ht(lab, x + bw / 2, -bh - 30, 36, { halo: 8, haloCol: o.bg || PAL.paper });
  }
  ln(-14, 0, w + 14, 0, { lw: 6, seed: sd + 20, a: .5 });
}
function bracket(x0, x1, y, p, label, seed = 3080) {
  if (p <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(p * 3);
  crv([[x0, y + 18], [x0, y], [lerp(x0, x1, E.o3(p)), y]], { lw: 5, seed }); if (p > .9) ln(x1, y, x1, y + 18, { lw: 5, seed: seed + 1 });
  if (label) ht(label, (x0 + x1) / 2, y - 34, 40, { halo: 8 }); ctx.restore();
}
function germCrowd(t, t0, pts, s = .6, seed = 0, t1) { pts.forEach(([x, y], k) => popG(t, t0 + k * .07, x, y + Math.sin(t * 3 + k) * 6, s, () => germ(t, 1, 780 + seed + k * 13, k % 2 ? 'angry' : 'dizzy'), { t1 })); }
function spore(t, s = 1, seed = 3100, helmet = true, mood = 'angry') {
  ctx.save(); ctx.scale(s, s); ctx.rotate(Math.sin(t * 7 + seed) * .08);
  ell(0, 0, 46, 38, { fill: C.spore, lw: 5, seed, off: [3, 3] });
  for (const k of [-1, 1]) { ctx.beginPath(); ctx.arc(k * 15, -2, 6, 0, TAU); ctx.fillStyle = INK; ctx.fill(); }
  if (mood === 'angry') { ln(-26, -18, -8, -10, { lw: 4.5, seed: seed + 1 }); ln(26, -18, 8, -10, { lw: 4.5, seed: seed + 2 }); crv([[-10, 20], [0, 13], [10, 20]], { lw: 4, seed: seed + 3 }); }
  else crv([[-12, 12], [0, 21], [12, 12]], { lw: 4, seed: seed + 3 });
  if (helmet) { shp(arcPts(0, -28, 40, 34, Math.PI, TAU, 12), { fill: PAL.yellow, lw: 4.5, seed: seed + 4 }); box(-52, -34, 104, 12, { r: 5, fill: PAL.yellow, lw: 4, seed: seed + 5 }); ln(0, -60, 0, -36, { lw: 3, seed: seed + 6 }); }
  ctx.restore();
}
function noro(t, s = 1, seed = 3200, mood = 'angry') {
  ctx.save(); ctx.scale(s, s); ctx.rotate(Math.sin(t * 5 + seed) * .1);
  for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; circ(Math.cos(a) * 46, Math.sin(a) * 46, 11, { fill: C.noro2, lw: 3.5, seed: seed + 10 + k }); }
  circ(0, 0, 44, { fill: C.noro, lw: 5, seed, off: [3, 3] });
  for (const k of [-1, 1]) { ctx.beginPath(); ctx.arc(k * 15, -2, 6.5, 0, TAU); ctx.fillStyle = INK; ctx.fill(); }
  if (mood === 'angry') { ln(-27, -20, -8, -11, { lw: 4.5, seed: seed + 1 }); ln(27, -20, 8, -11, { lw: 4.5, seed: seed + 2 }); crv([[-11, 20], [0, 13], [11, 20]], { lw: 4, seed: seed + 3 }); }
  else if (mood === 'smug') { ln(-24, -14, -6, -12, { lw: 4.5, seed: seed + 1 }); ln(24, -14, 6, -12, { lw: 4.5, seed: seed + 2 }); crv([[-14, 14], [0, 20], [16, 10]], { lw: 4, seed: seed + 3 }); }
  else { crv([[-10, 18], [0, 13], [10, 18]], { lw: 4, seed: seed + 3 }); for (const k of [-1, 1]) crv([[k * 15 - 6, -8], [k * 15 + 6, 4]], { lw: 3, seed: seed + 5 + k }); }
  ctx.restore();
}
function mushroom(s = 1, cap = PAL.red, seed = 3300, spots = true) {
  ctx.save(); ctx.scale(s, s);
  shp([[-20, 0], [-25, -72], [25, -72], [20, 0]], { fill: PAL.cream, lw: 5, seed });
  shp(arcPts(0, -66, 86, 72, Math.PI, TAU, 16), { fill: cap, lw: 5, seed: seed + 1, off: [3, 3] });
  if (spots) [[-42, -96, 12], [6, -118, 10], [46, -90, 11], [-8, -84, 8]].forEach(([x, y, r], k) => circ(x, y, r, { fill: PAL.white, lw: 3, seed: seed + 2 + k }));
  ctx.restore();
}
function skewer(t, s = 1, seed = 3400, cut = 0) {
  ctx.save(); ctx.scale(s, s);
  ln(-240, 0, 240, 0, { lw: 10, stroke: '#C9A27A', seed, a: .3 }); ln(-240, 0, 240, 0, { lw: 3, seed: seed + 1, a: .3 });
  for (let k = 0; k < 4; k++) { const x = -150 + k * 92; ell(x, 0, 44, 38, { fill: C.chick, lw: 5, seed: seed + 2 + k, off: [3, 3] }); crv([[x - 22, -14], [x - 6, -24], [x + 14, -20]], { lw: 4, seed: seed + 8 + k, stroke: 'rgba(120,70,30,.6)' }); }
  if (cut > 0) { const x = -150 + 3 * 92; ell(x + 4, 2, 32 * cut, 26 * cut, { fill: C.pink, lw: 3.5, seed: seed + 20 }); }
  ctx.restore();
}
const TY = c => -70 - c / 100 * 360;          // thermometer: degrees C -> local y
function thermo(t, s = 1, temp = 20, o = {}) {
  ctx.save(); ctx.scale(s, s);
  box(-30, -462, 60, 422, { r: 30, fill: PAL.white, lw: 6, seed: 3500, off: [4, 5] });
  if (o.zone) { ctx.save(); ctx.globalAlpha *= .9; box(-25, TY(60), 50, TY(10) - TY(60), { fill: 'rgba(200,85,61,.28)', stroke: false, seed: 3501 }); ctx.restore(); }
  const top = TY(clamp(temp, 0, 100)); box(-13, top, 26, -44 - top, { r: 12, fill: PAL.red, stroke: false, seed: 3502 });
  circ(0, 0, 52, { fill: PAL.red, lw: 6, seed: 3503 });
  for (let c = 0; c <= 100; c += 10) ln(30, TY(c), c % 50 ? 44 : 54, TY(c), { lw: 3.5, seed: 3510 + c / 10, a: .3 });
  ctx.restore();
}
function bentoHero(t, s = 1, o = {}) {
  ctx.save(); ctx.scale(s, s);
  box(-170, -100, 340, 150, { r: 24, fill: o.col || PAL.yellow, lw: 6, seed: (o.seed || 4100) + 1, off: [5, 6] });
  box(-184, -136, 368, 52, { r: 22, fill: o.lid || '#F7CF6A', lw: 6, seed: (o.seed || 4100) + 2 });
  if (o.face !== 'none') kawaiiFace(o.face || 'happy', -18, 1, (o.seed || 4100) + 4);
  ctx.restore();
}
function appleSlice(x, y, s = 1, seed = 4300, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  shp(arcPts(0, 0, 44, 30, 0, Math.PI, 10), { fill: '#FFF3C9', lw: 4, seed });
  crv(arcPts(0, 0, 44, 30, .05, Math.PI - .05, 10), { lw: 8, stroke: PAL.red, seed: seed + 1 });
  ell(-4, 9, 3, 5, { fill: '#6B4A2A', stroke: false }); ctx.restore();
}
function bentoOpen(t, s = 1, o = {}) {
  ctx.save(); ctx.scale(s, s); const w = 420, h = 280;
  box(-w / 2 - 16, -h / 2 - 16, w + 32, h + 32, { r: 34, fill: PAL.yellow, lw: 6, seed: 4201, off: [5, 6] });
  box(-w / 2, -h / 2, w, h, { r: 22, fill: '#FFF6DA', lw: 4, seed: 4202 });
  const rice = rrPts(-w / 2 + 12, -h / 2 + 12, w / 2 - 34, h - 24, 16);
  shp(rice, { fill: PAL.white, lw: 3, seed: 4205, a: 1.2 });
  if (o.wet > 0) { ctx.save(); ctx.globalAlpha *= o.wet; shp(rice, { fill: 'rgba(140,190,222,.6)', stroke: false, seed: 4206 }); ctx.restore(); }
  circ(-w / 4 - 6, 0, 22, { fill: PAL.red, lw: 3.5, seed: 4207 });
  for (let k = 0; k < 9; k++) ell(-w / 2 + 40 + hsh(k * 3) * (w / 2 - 90), -h / 2 + 30 + hsh(k * 7 + 1) * (h - 60), 4.5, 2.5, { fill: INK, stroke: false, rot: hsh(k) * 3 });
  ln(-10, -h / 2, -10, h / 2, { lw: 4.5, seed: 4203, a: .6 }); ln(-10, 0, w / 2, 0, { lw: 4.5, seed: 4204, a: .6 });
  [[40, -72], [96, -78], [68, -40]].forEach(([x, y], k) => ell(x, y, 30, 25, { fill: '#C98B4A', lw: 3.5, seed: 4210 + k, off: [2, 2] }));
  [[160, -78], [178, -46], [140, -44]].forEach(([x, y], k) => circ(x, y, 18, { fill: '#7DB46C', lw: 3.5, seed: 4220 + k }));
  const fa = o.fruit ? (o.fruitA === undefined ? 1 : o.fruitA) : 0;
  if (fa < 1) { ctx.save(); ctx.globalAlpha *= 1 - fa; [[58, 70], [140, 70]].forEach(([x, y], k) => { box(x - 38, y - 36, 76, 72, { r: 10, fill: PAL.yellow2, lw: 3.5, seed: 4230 + k }); crv(arcPts(x, y, 20, 20, 0, 4.5, 8), { lw: 3, seed: 4234 + k, stroke: '#C9962A' }); }); ctx.restore(); }
  if (fa > 0) { ctx.save(); ctx.globalAlpha *= fa; appleSlice(70, 62, .95, 4240, -.3); appleSlice(140, 80, .95, 4245, .25); [[52, 104], [100, 112]].forEach(([x, y], k) => circ(x, y, 15, { fill: '#9CC86A', lw: 3, seed: 4250 + k })); ctx.restore(); }
  ctx.restore();
}
function fruitBox(t, s = 1, seed = 4400) {
  ctx.save(); ctx.scale(s, s);
  box(-124, -70, 248, 140, { r: 22, fill: 'rgba(220,235,234,.95)', lw: 6, seed, off: [4, 5] });
  box(-132, -94, 264, 30, { r: 14, fill: '#9FC7D9', lw: 5, seed: seed + 1 });
  [[-74, -10], [-52, 20], [-90, 26], [-30, -6]].forEach(([x, y], k) => circ(x, y, 18, { fill: '#9CC86A', lw: 3.5, seed: seed + 3 + k }));
  appleSlice(50, -4, 1, seed + 10, -.2); appleSlice(66, 30, 1, seed + 12, .2);
  ctx.restore();
}
function siliconeCup(t, s = 1, seed = 4500, col = '#F29FB8') {
  ctx.save(); ctx.scale(s, s); const pts = [];
  for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, r = i % 2 ? 112 : 130; pts.push([Math.cos(a) * r, Math.sin(a) * r]); }
  shp(pts, { fill: col, lw: 5, seed, a: .7, off: [4, 5] });
  circ(0, 0, 70, { fill: '#F9CFDC', lw: 4, seed: seed + 1 });
  for (let i = 0; i < 20; i++) { const a = (i + .5) / 20 * TAU; ln(Math.cos(a) * 74, Math.sin(a) * 74, Math.cos(a) * 108, Math.sin(a) * 108, { lw: 3, seed: seed + 2 + i, stroke: 'rgba(30,30,30,.45)', a: .3 }); }
  ctx.restore();
}
function palm(s = 1, seed = 4600) {
  ctx.save(); ctx.scale(s, s);
  [[-36, -66, -.15], [-12, -80, -.05], [12, -78, .05], [34, -66, .15]].forEach(([x, y, r], k) => { ctx.save(); ctx.translate(x, y); ctx.rotate(r); box(-12, -36, 24, 68, { r: 12, fill: PAL.cream, lw: 4.5, seed: seed + k }); ctx.restore(); });
  ctx.save(); ctx.translate(-52, -4); ctx.rotate(-.9); box(-12, -32, 24, 60, { r: 12, fill: PAL.cream, lw: 4.5, seed: seed + 5 }); ctx.restore();
  ell(0, -6, 50, 52, { fill: PAL.cream, lw: 5, seed: seed + 6 }); ctx.restore();
}
function onigiri(t, s = 1, seed = 4700, o = {}) {
  ctx.save(); ctx.scale(s, s);
  shp([[0, -112], [30, -98], [100, 40], [96, 66], [70, 76], [-70, 76], [-96, 66], [-100, 40], [-30, -98]], { fill: PAL.white, lw: 6, seed, off: [4, 5] });
  if (o.sick > 0) { ctx.save(); ctx.globalAlpha *= o.sick * .55; shp([[0, -112], [30, -98], [100, 40], [96, 66], [70, 76], [-70, 76], [-96, 66], [-100, 40], [-30, -98]], { fill: C.sick, stroke: false, seed: seed + 9 }); ctx.restore(); }
  box(-46, 12, 92, 64, { fill: '#2F3B2F', lw: 4, seed: seed + 1 });
  kawaiiFace(o.face || 'happy', -24, .62, seed + 2); ctx.restore();
}
function basket(s = 1, seed = 4800) {
  ctx.save(); ctx.scale(s, s);
  crv(arcPts(0, -20, 70, 82, Math.PI, TAU, 12), { lw: 7, seed, stroke: '#8C6A49' });
  shp([[-92, -20], [92, -20], [72, 62], [-72, 62]], { fill: '#D9A86A', lw: 5, seed: seed + 1, off: [3, 4] });
  for (let k = 0; k < 3; k++) ln(-84 + k * 6, -2 + k * 22, 84 - k * 6, -2 + k * 22, { lw: 3, seed: seed + 2 + k, stroke: 'rgba(30,30,30,.5)' });
  ctx.save(); ctx.translate(-30, -18); mushroom(.35, '#9A6A44', seed + 8, false); ctx.restore(); ctx.save(); ctx.translate(30, -16); mushroom(.3, '#C9A27A', seed + 9, false); ctx.restore();
  ctx.restore();
}
function carrot(s = 1, seed = 4900) {
  ctx.save(); ctx.scale(s, s);
  [[-14, -6, -.45], [0, -12, 0], [14, -6, .45]].forEach(([x, y, r], k) => { ctx.save(); ctx.translate(x, y); ctx.rotate(r); shp([[0, 0], [-12, -42], [0, -66], [12, -42]], { fill: '#7DB46C', lw: 3.5, seed: seed + k }); ctx.restore(); });
  shp([[-32, 0], [32, 0], [7, 160], [0, 170], [-7, 160]], { fill: PAL.orange, lw: 5, seed: seed + 5, off: [3, 3] });
  for (let k = 0; k < 4; k++) ln(-18 + k * 5, 30 + k * 30, -4 + k * 4, 34 + k * 30, { lw: 3, seed: seed + 6 + k });
  ctx.restore();
}
function sweetPotato(s = 1, seed = 4950) { ctx.save(); ctx.scale(s, s); ctx.rotate(.4); ell(0, 0, 92, 44, { fill: '#B5577A', lw: 5, seed, off: [3, 3] }); ln(-92, 0, -122, -6, { lw: 4, seed: seed + 1 }); ln(92, 0, 120, 8, { lw: 4, seed: seed + 2 }); for (let k = 0; k < 3; k++) ln(-40 + k * 36, -14, -30 + k * 36, -6, { lw: 3, seed: seed + 3 + k }); ctx.restore(); }
function riceBowl(t, s = 1, seed = 5000) {
  ctx.save(); ctx.scale(s, s);
  shp(arcPts(0, -20, 104, 56, Math.PI, TAU, 14), { fill: PAL.white, lw: 5, seed });
  shp(arcPts(0, -20, 114, 92, 0, Math.PI, 14), { fill: '#7FA7C9', lw: 5, seed: seed + 1, off: [3, 4] });
  box(-36, 66, 72, 16, { r: 6, fill: '#6A90B2', lw: 4, seed: seed + 2 });
  crv([[-60, 10], [0, 30], [60, 10]], { lw: 3, seed: seed + 3, stroke: 'rgba(255,255,255,.7)' }); ctx.restore();
}
function flame(t, s = 1, seed = 5100, on = 1) {
  if (on <= 0) return; ctx.save(); ctx.scale(s, s * on);
  for (let k = -1; k <= 1; k++) { const h = 84 + 22 * Math.sin(t * 13 + k * 2); shp([[k * 56 - 28, 0], [k * 56 - 8, -h * .6], [k * 56, -h], [k * 56 + 8, -h * .6], [k * 56 + 28, 0]], { fill: k ? PAL.orange : PAL.yellow, lw: 4, seed: seed + k + 1, a: 1.2 }); }
  ctx.restore();
}
function clockProp(t, s = 1, seed = 5200, spin = 0) {
  ctx.save(); ctx.scale(s, s); circ(0, 0, 90, { fill: PAL.white, lw: 6, seed, off: [4, 5] });
  for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; ln(Math.cos(a) * 70, Math.sin(a) * 70, Math.cos(a) * 80, Math.sin(a) * 80, { lw: 4, seed: seed + 1 + k, a: .2 }); }
  const a1 = -Math.PI / 2 + spin * TAU, a2 = -Math.PI / 2 + spin * TAU / 12 + 1;
  ln(0, 0, Math.cos(a1) * 62, Math.sin(a1) * 62, { lw: 6, seed: seed + 20, a: .2 }); ln(0, 0, Math.cos(a2) * 42, Math.sin(a2) * 42, { lw: 8, seed: seed + 21, a: .2 });
  circ(0, 0, 7, { fill: INK, lw: 2, seed: seed + 22 }); ctx.restore();
}
function person(s = 1, sick = 0, seed = 5300) {
  ctx.save(); ctx.scale(s, s);
  shp(rrPts(-32, -44, 64, 74, 26), { fill: sick ? C.sick : PAL.taupe, lw: 4, seed });
  circ(0, -74, 28, { fill: sick ? '#DCE6B2' : PAL.cream, lw: 4, seed: seed + 1 });
  if (sick) { crv([[-12, -64], [-4, -68], [4, -64], [12, -68]], { lw: 3, seed: seed + 2 }); ln(-14, -82, -4, -78, { lw: 3, seed: seed + 3 }); ln(14, -82, 4, -78, { lw: 3, seed: seed + 4 }); }
  else { for (const k of [-1, 1]) { ctx.beginPath(); ctx.arc(k * 10, -78, 3.5, 0, TAU); ctx.fillStyle = INK; ctx.fill(); } crv([[-8, -64], [0, -60], [8, -64]], { lw: 3, seed: seed + 2 }); }
  ctx.restore();
}
function mapPin(s = 1, seed = 5350) { ctx.save(); ctx.scale(s, s); shp([[0, 64], [-42, -8], [-40, -46], [0, -72], [40, -46], [42, -8]], { fill: PAL.red, lw: 5, seed, off: [3, 4] }); circ(0, -30, 16, { fill: PAL.paper, lw: 4, seed: seed + 1 }); ctx.restore(); }
function seasonWheel(t, s = 1, o = {}) {
  ctx.save(); ctx.scale(s, s); const R = 260;
  const segs = [[C.spr, 'SPRING', 'flower'], [C.sum, 'SUMMER', 'sun'], [C.aut, 'AUTUMN', 'leaf'], [C.win, 'WINTER', 'snow']];
  segs.forEach(([col, lab, ic], k) => {
    const a0 = -Math.PI / 2 + k * Math.PI / 2, a1 = a0 + Math.PI / 2, am = (a0 + a1) / 2;
    shp([[0, 0]].concat(arcPts(0, 0, R, R, a0, a1, 12)), { fill: col, lw: 6, seed: 5400 + k, a: .9 });
    const ix = Math.cos(am) * R * .56, iy = Math.sin(am) * R * .56, sw = o.swap ? o.swap(k) : 0;
    if (sw < 1) { ctx.save(); ctx.translate(ix, iy); ctx.scale(1 - sw, 1 - sw); seasonIcon(ic, .95, 5410 + k * 9); ctx.restore(); }
    if (sw > 0) { ctx.save(); ctx.translate(ix, iy); ctx.scale(E.oBack(sw), E.oBack(sw)); [() => germ(t, 1.2, 5450), () => germ(t, 1.2, 5460, 'dizzy'), () => mushroom(.8, PAL.red, 5470), () => noro(t, 1.2, 5480)][k](); ctx.restore(); }
    ht(lab, Math.cos(am) * (R + 70), Math.sin(am) * (R + 62), 44, { halo: 10 });
  });
  ctx.restore();
}
function donut(t, p, R = 180, col = C.blue, seed = 7001) {
  ctx.save(); ctx.lineWidth = 72; ctx.strokeStyle = 'rgba(30,30,30,.08)'; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.stroke();
  if (p > 0) { ctx.strokeStyle = col; ctx.beginPath(); ctx.arc(0, 0, R, -Math.PI / 2, -Math.PI / 2 + TAU * p); ctx.stroke(); } ctx.restore();
  circ(0, 0, R + 36, { lw: 5, seed }); circ(0, 0, R - 36, { fill: PAL.cream, lw: 5, seed: seed + 1 });
}
function checkRow(t, t0, x, y, label, seed) {
  if (t < t0) return; const p = E.oBack(P(t, t0, t0 + .3));
  G(x, y, 1, () => { ctx.save(); ctx.scale(p, p); circ(0, 0, 36, { fill: PAL.yellow, lw: 5, seed }); ctx.restore(); const q = P(t, t0 + .15, t0 + .4); if (q > 0) crv([[-16, 0], [-4, 14], [lerp(-4, 22, q), lerp(14, -18, q)]], { lw: 8, seed: seed + 1 }); writeOn(label, 60, 2, 58, t, t0 + .05, .45, { align: 'left' }); });
}
function bubbles(t, t0, n, cx, cy, spread, seed = 0) {
  for (let k = 0; k < n; k++) { const s0 = t0 + k * .09; if (t < s0) continue; const u = ((t - s0) * .5 + hsh(seed + k) * .3) % 1;
    const x = cx + (hsh(seed + k * 7) - .5) * spread + Math.sin(t * 3 + k) * 10, y = cy - u * 220, r = 10 + hsh(seed + k * 3) * 16;
    ctx.save(); ctx.globalAlpha *= (1 - u) * pop(t, s0, .2); circ(x, y, r, { fill: 'rgba(255,255,255,.85)', lw: 3, seed: seed + 40 + k }); crv(arcPts(x - r * .3, y - r * .3, r * .45, r * .45, 3.4, 4.6, 4), { lw: 2.5, seed: seed + 80 + k, stroke: '#9FC7D9' }); ctx.restore(); }
}

function stampFill(t, t0, x, y, label, o = {}) {   // stampDoodle with a paper backing so it reads over busy art
  if (t < t0) return; const s = lerp(2.2, 1, E.oBack(P(t, t0, t0 + .3))), a = P(t, t0, t0 + .08); const col = o.col || PAL.red, size = o.size || 64;
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot !== undefined ? o.rot : -.1); ctx.scale(s, s); ctx.globalAlpha *= a;
  ctx.font = `400 ${size}px ${F.hand}`; ctx.letterSpacing = '3px'; const w = ctx.measureText(label).width + 44; ctx.letterSpacing = '0px';
  box(-w / 2, -size * .72, w, size * 1.4, { r: 12, fill: o.fill || PAL.cream, stroke: col, lw: 7, seed: 31, a: 1 }); ht(label, 0, 2, size, { col, ls: 3 }); ctx.restore();
}
// ---------------------------------------------------------------- the corner chip: a season badge ("THE PEAK" -> ...)
chip = function (t) {
  const CH = (window.FILM || {}).chip || []; let i = -1; for (let k = 0; k < CH.length; k++) if (t >= CH[k][0]) i = k; if (i < 0) return;
  const cur = CH[i], tEnd = cur[4]; if (tEnd !== undefined && t > tEnd) return;
  const prev = i > 0 ? CH[i - 1] : null, u = P(t, cur[0], cur[0] + .36);
  let show = cur, sx = 1, alpha = 1;
  if (prev) { if (u < .5) { show = prev; sx = Math.cos(u * Math.PI); } else sx = -Math.cos(u * Math.PI); }
  else { sx = E.oBack(u); alpha = P(t, cur[0], cur[0] + .12); }
  if (tEnd !== undefined) alpha *= 1 - P(t, tEnd - .25, tEnd);
  const cx = W - O(124, 124), cy = O(94, 216), r = O(36, 44);
  ctx.save(); ctx.globalAlpha = alpha;
  txt(show[1], cx, cy - O(52, 62), font(400, O(22, 25), F.lab), PAL.ink, 'center', 3);
  ctx.save(); ctx.translate(cx, cy + O(2, 4)); ctx.scale(Math.max(.03, sx), Math.max(.03, prev ? 1 : sx));
  ctx.beginPath(); ctx.arc(3, 4, r, 0, TAU); ctx.fillStyle = 'rgba(30,30,30,.18)'; ctx.fill();
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = PAL.cream; ctx.fill(); ctx.lineWidth = 3.4; ctx.strokeStyle = INK; ctx.stroke();
  ctx.rotate(Math.sin(t * 2) * .05); seasonIcon(show[2], r / 98, 5600); ctx.restore();
  if (show[2] === 'loop') for (let k = 0; k < 3; k++) star4(cx - 32 + k * 32, cy - 34 + (k % 2) * 52, (6 + 3 * Math.sin(t * 4 + k * 2)) * O(1, 1.15), PAL.yellow);
  txt(show[3], cx, cy + O(66, 82), font(400, O(26, 30), F.hand), PAL.ink, 'center', 1);
  ctx.restore();
};

// ---------------------------------------------------------------- timings (all keyed to words) + sound events
const T = {};
T.s01 = 0; T.s02 = B(1); T.s03 = B(2); T.s04 = B(3); T.s05 = B(4); T.s06 = B(5); T.s07 = B(6); T.s08 = B(7); T.s09 = B(9); T.s10 = B(10);
T.s11 = B(11); T.s12 = B(12); T.s13 = B(13); T.s14 = B(14); T.s15 = B(15); T.s16 = B(16); T.s17 = B(17); T.s18 = B(18); T.s19 = B(19); T.s20 = B(20);
T.s21 = B(21); T.s22 = B(22); T.s23 = B(24); T.end = LE(24) + .35;
const WIPES = [[T.s04, C.aut2], [T.s06, PAL.yellow], [T.s10, C.sum2], [T.s14, PAL.yellow], [T.s22, C.sum2]];
WIPES.forEach(([b]) => ev('whoosh', b - .12));
[T.s02, T.s03, T.s05, T.s07, T.s08, T.s09, T.s11, T.s12, T.s13, T.s15, T.s16, T.s17, T.s18, T.s19, T.s20, T.s21, T.s23, T.end].forEach(b => ev('swish', b));

// S01 summer hook: YOU + your bento under the sun
const k01 = { sun: ev('pop', .05), you: ev('pop', .2), th: ev('pop', wt(0, 'think')), title: ev('write', wt(0, 'summer') - .12), tag: ev('pop', .75) };
function heroWithBento(t, o = {}) { return doodle(t, Object.assign({ pose: 'front', front: () => { ctx.translate(0, -78); bentoHero(t, .44, { face: o.bface || 'happy' }); } }, o)); }
function s01(t) {
  fullBg(C.sum); heatWaves(t, 11); band(880, null, C.sum2, 1);
  cam(t, T.s01, T.s02, () => {
    popG(t, k01.sun, 880, 330, 1, () => sunProp(t, 1.05, 2001), { d: .4 });
    const temp = lerp(24, 37, E.io2(P(t, k01.th, k01.th + 1.4)));
    popG(t, k01.th, 160, 770, .85, () => thermo(t, 1, temp), { py: 0 });
    if (t > k01.th) G(160, 852, 1, () => ht(Math.round(temp) + '°C', 0, 0, 54, { halo: 10, haloCol: C.sum }));
    popG(t, k01.you, 560, 1000, 1.1, () => heroWithBento(t, { eyes: 'open', mouth: 'wavy', brows: 'worried', fx: ['sweat'], look: [.4, -.6], seed: 1, bface: 'sleepy' }));
    youTag(t, k01.tag, 560, 1000, -190, -400, 1, T.s02 - .2);
    G(540, 112, 1, () => writeOn('SUMMER = DANGER?', 0, 0, 92, t, k01.title, .55, { bar: PAL.yellow, barSeed: 1 }));
  });
}
// S02 sticky June, sweaty August, germs everywhere
const k02 = { you: ev('pop', T.s02 + .05), jun: ev('pop', wt(1, 'june')), aug: ev('pop', wt(1, 'august')), g: ev('pop', wt(1, 'germs')), ev2: ev('boing', wt(1, 'everywhere')) };
function s02(t) {
  fullBg(C.sum); heatWaves(t, 12); band(900, null, C.sum2, 2);
  cam(t, T.s02, T.s03, () => {
    popG(t, T.s02 + .05, 280, 390, 1, () => { ctx.rotate(-.08); monthPage('JUNE', 1, 2201); if (t > k02.jun) sweat(96, -110, 1.3); }, { d: .3 });
    popG(t, k02.aug, 800, 410, 1, () => { ctx.rotate(.07); monthPage('AUGUST', 1, 2211); sweat(-100, -110, 1.3); }, { d: .3 });
    [[150, 660], [400, 620], [690, 650], [940, 640], [250, 850], [860, 850]].forEach(([x, y], k) => popG(t, (k < 2 ? k02.g : k02.ev2) + k * .07, x, y + Math.sin(t * 3 + k) * 10, .95 + .2 * hsh(k + 3), () => germ(t, 1, 780 + k * 13, k % 3 ? 'angry' : 'dizzy')));
    popG(t, k02.you, 540, 1010, .95, () => doodle(t, { pose: t > k02.g ? 'cover' : 'shrug', eyes: 'squint', mouth: 'wavy', brows: 'worried', fx: ['sweat'], seed: 2 }));
  });
}
// S03 bacteria really do peak in summer (chart)
const k03 = { ch: ev('pop', T.s03 + .05), ti: ev('write', wt(2, 'bacteria') - .1), pk: ev('sparkle', wt(2, 'peak')), ok: ev('stamp', wt(2, 'right')), you: ev('pop', T.s03 + .2), br: ev('write', wt(2, 'june')) };
function s03(t) {
  fullBg(PAL.paper); notebook(.6);
  cam(t, T.s03, T.s04, () => {
    G(450, 125, 1, () => writeOn('BACTERIA', 0, 0, 96, t, k03.ti, .4, { bar: C.sum, barSeed: 2 }));
    G(450, 212, 1, () => writeOn('cases per month, Japan', 0, 0, 40, t, k03.ti + .3, .4, { font: F.lab, col: C.note }));
    G(450, 840, 1, () => { ctx.translate(-360, 0); monthChart(t, { t0: k03.ch, vals: D.bact, vmax: 44, w: 720, h: 430, hi: i => (t > k03.pk && i >= 5 && i <= 8) ? PAL.red : null, col: PAL.taupe, seed: 3001 }); bracket(300 + 5, 540 - 5, -460, P(t, k03.br, k03.br + .5), 'JUN–SEP'); });
    badge(t, k03.ok, 810, 300, "YOU'RE RIGHT", { check: true, size: 50, rot: .06, seed: 3051 });
    popG(t, k03.you, 975, 1010, .72, () => doodle(t, { pose: t > k03.ok ? 'thumb' : 'rest', eyes: t > k03.ok ? 'happy' : 'open', mouth: 'smile', look: [-.7, -.4], seed: 3 }));
    foot(t, k03.ch + .2, 'Bacterial food poisoning, monthly average 2016–2025 · MHLW');
  });
}
// S04 plot twist: the data pointed to October
const k04 = { you: ev('pop', T.s04 + .05), cb: ev('pop', wt(3, 'data')), oct: ev('stamp', wt(3, 'october')) };
function s04(t) {
  fullBg(C.aut); leafFall(t, 9, 4); band(900, null, C.aut2, 4);
  cam(t, T.s04, T.s05, () => {
    const o = t > k04.oct;
    popG(t, k04.you, 300, 1000, 1.08, () => doodle(t, { pose: t > k04.cb ? 'point' : 'chin', eyes: o ? 'wide' : 'open', mouth: o ? 'O' : 'flat', brows: o ? 'up' : 'skeptic', fx: o ? ['excl'] : [], look: [.8, -.3], seed: 4 }));
    youTag(t, k04.you + .35, 300, 1000, -150, -420, 1, k04.cb + .2);
    popG(t, k04.cb, 760, 540, 1, () => {
      ctx.rotate(.04); box(-200, -240, 400, 470, { r: 16, fill: PAL.white, lw: 6, seed: 4401, off: [5, 6] }); ht('THE DATA', 0, -180, 56); ht('2017–2021', 0, -126, 34, { font: F.lab, col: C.note });
      ctx.save(); ctx.translate(-168, 150); monthChart(t, { t0: k04.cb + .1, vals: D.all1721, vmax: 105, w: 336, h: 220, hi: i => (o && i === 9) ? PAL.orange : null, col: PAL.gray2, seed: 4410, fs: 22, lw: 3.5 }); ctx.restore();
    }, { d: .35 });
    G(760, 560, 1, () => stampFill(t, k04.oct, 0, -10, 'OCTOBER!', { col: PAL.red, size: 86, rot: -.12 }));
  });
}
// S05 2017-2021: October led
const k05 = { ch: ev('pop', T.s05 + .05), y1: ev('write', wt(4, '2017') - .08), oct: ev('sparkle', wt(4, 'october')), you: ev('pop', T.s05 + .15) };
function s05(t) {
  fullBg(C.aut); leafFall(t, 6, 5, .6);
  cam(t, T.s05, T.s06, () => {
    G(450, 125, 1, () => writeOn('2017–2021', 0, 0, 100, t, k05.y1, wt(4, '2021') - k05.y1 + .3, { bar: PAL.yellow, barSeed: 1 }));
    G(450, 212, 1, () => writeOn('all food poisoning, cases per month', 0, 0, 40, t, k05.ch + .1, .5, { font: F.lab, col: C.note, halo: 6, haloCol: C.aut }));
    G(450, 840, 1, () => { ctx.translate(-360, 0); monthChart(t, { t0: k05.ch, vals: D.all1721, vmax: 108, w: 720, h: 430, hi: i => (t > k05.oct && i === 9) ? PAL.orange : null, lab: i => (t > k05.oct + .1 && i === 9) ? '100/mo' : null, col: PAL.taupe, seed: 3101, bg: C.aut }); });
    popG(t, k05.you, 975, 1010, .72, () => doodle(t, { pose: t > k05.oct ? 'pointL' : 'chin', eyes: t > k05.oct ? 'wide' : 'open', mouth: t > k05.oct ? 'O' : 'flat', look: [-.8, -.5], seed: 5 }));
    foot(t, k05.ch + .2, 'All causes, monthly average 2017–2021 · MHLW');
  });
}
// S06 data update: the calendar flips to 2025
const k06 = { you: ev('pop', T.s06 + .05), cal: ev('pop', T.s06 + .15), nw: ev('stamp', wt(5, 'latest')), flip: ev('flip', wt(5, '2025') - .18), up: ev('sparkle', wt(5, '2025') + .15) };
function s06(t) {
  fullBg(PAL.paper); notebook();
  cam(t, T.s06, T.s07, () => {
    popG(t, k06.you, 290, 1000, 1.05, () => doodle(t, { cos: ['labcoat', 'glasses'], pose: 'hold', hold: () => { ctx.rotate(-.5); magnifier(.62, 6001); }, look: [.8, -.4], mouth: t > k06.up ? 'grin' : 'smile', teeth: PAL.white, seed: 6, fx: t > k06.up ? ['sparks'] : [] }));
    const fu = P(t, k06.flip, k06.flip + .3), year = fu < .5 ? '2021' : '2025';
    popG(t, k06.cal, 770, 470, 1.25, () => calendar(t, 1, 6010, year, Math.max(.02, Math.abs(Math.cos(fu * Math.PI)))), { d: .35 });
    if (t > k06.up) [[-170, -160, 0], [180, -120, 1.5], [170, 150, 3], [-180, 120, 4.2]].forEach(([x, y, ph], k) => popG(t, k06.up + k * .08, 770 + x, 470 + y, 1, () => twinkle(t, 0, 0, 26, ph)));
    G(770, 760, 1, () => stampDoodle(t, k06.nw, 0, 0, 'NEW DATA', { col: PAL.red, size: 70, rot: -.08 }));
    foot(t, k06.up, 'MHLW final 2025 data, incl. corrections of 30 Sep & 7 Oct 2026');
  });
}
// S07 ten-year view: the bars morph, March leads
const k07 = { ti: ev('write', wt(6, 'ten') - .1), mo: ev('swipe', wt(6, 'ten') + .15), mar: ev('stamp', wt(6, 'march')), you: T.s07 + .05 };
function s07(t) {
  fullBg(PAL.paper); notebook(.6);
  cam(t, T.s07, T.s08, () => {
    G(450, 125, 1, () => { if (t < k07.ti) ht('2017–2021', 0, 0, 100, { alpha: .35 }); writeOn('2016–2025', 0, 0, 100, t, k07.ti, .45, { bar: PAL.yellow, barSeed: 3 }); });
    G(450, 212, 1, () => writeOn('10-year average, all causes', 0, 0, 40, t, k07.ti + .3, .4, { font: F.lab, col: C.note }));
    const mar = t > k07.mar;
    G(450, 840, 1, () => { ctx.translate(-360, 0); monthChart(t, { t0: T.s07 - 2, vals: D.all1721, vals2: D.all1625, tm: k07.mo, vmax: 112, w: 720, h: 430, hi: i => mar ? (i === 2 ? PAL.red : null) : (i === 9 ? PAL.orange : null), lab: i => (mar && i === 2) ? '108/mo' : null, col: PAL.taupe, seed: 3101 }); });
    bigWord(t, k07.mar, 780, 330, 'MARCH?!', 110, { under: PAL.yellow });
    popG(t, k07.you, 975, 1010, .72, () => doodle(t, { pose: mar ? 'both' : 'chin', eyes: mar ? 'wide' : 'open', mouth: mar ? 'O' : 'flat', fx: mar ? ['excl'] : [], look: [-.7, -.5], seed: 7 }));
    foot(t, k07.you, 'All causes, monthly average 2016–2025 · MHLW');
  });
}
// S08 winter makes the most people sick: 46% of patients Dec-Mar
const k08 = { you: ev('pop', T.s08 + .05), w: ev('stamp', wt(7, 'winter')), d: ev('pop', wt(7, 'most')), fill: ev('rise', wt(8, 'half')), dm: ev('write', wt(8, 'december')) };
function s08(t) {
  fullBg(C.win); snowFall(t, 24, 8); band(920, null, '#FFFFFF', 8);
  cam(t, T.s08, T.s09, () => {
    bigWord(t, k08.w, 540, 118, 'WINTER', 124, { under: PAL.white });
    const sh = Math.sin(t * 45) * 2.5;
    popG(t, k08.you, 270 + sh, 1000, 1.02, () => doodle(t, { pose: 'hug', eyes: 'squint', mouth: 'wavy', brows: 'worried', fx: t > k08.fill ? ['sweat'] : [], seed: 8, look: [.5, 0] }));
    youTag(t, k08.you + .4, 270, 1000, -150, -420, 1, k08.d + .3);
    const p = .46 * E.o3(P(t, k08.fill, k08.fill + 1.0));
    popG(t, k08.d, 740, 540, 1, () => { donut(t, p, 180, C.blue); ht(Math.round(p * 100) + '%', 0, -14, 104); ht('of patients', 0, 58, 38, { font: F.lab }); }, { d: .35 });
    G(740, 835, 1, () => writeOn('fell ill DEC–MAR', 0, 0, 62, t, k08.dm, .45, { bar: PAL.white, barSeed: 2 }));
    foot(t, k08.d + .3, 'Patients by month of onset, Japan 2016–2025 · MHLW');
  });
}
// S09 no safe season: each season's trap
const k09 = { wh: ev('pop', T.s09 + .05), no: ev('stamp', wt(9, 'safe')), you: ev('pop', T.s09 + .25), tr: wt(9, 'own') - .2 };
[0, 1, 2, 3].forEach(k => ev('pop', k09.tr + k * .12));
function s09(t) {
  fullBg(PAL.paper);
  cam(t, T.s09, T.s10, () => {
    popG(t, k09.wh, 540, 590, .86, () => seasonWheel(t, 1, { swap: k => E.o3(P(t, k09.tr + k * .12, k09.tr + k * .12 + .3)) }), { d: .4 });
    G(540, 150, 1, () => stampDoodle(t, k09.no, 0, 0, 'NO SAFE SEASON', { col: PAL.red, size: 84, rot: -.06 }));
    popG(t, k09.you, 965, 1010, .74, () => doodle(t, { pose: 'shrug', eyes: 'open', mouth: 'flat', brows: 'worried', look: [-.7, -.6], seed: 9 }));
  });
}
// S10 warm months: Campylobacter from undercooked chicken
const k10 = { sk: ev('pop', T.s10 + .05), you: ev('pop', T.s10 + .2), g: ev('boing', wt(10, 'campylo')), nm: ev('write', wt(10, 'campylo') + .15), cut: ev('squish', wt(10, 'undercooked')), b: ev('stamp', wt(10, 'chicken') + .15) };
function s10(t) {
  fullBg(C.sum); heatWaves(t, 13); band(900, null, C.sum2, 10);
  cam(t, T.s10, T.s11, () => {
    const cut = E.oBack(P(t, k10.cut, k10.cut + .3));
    popG(t, k10.sk, 640, 500, 1.2, () => { ctx.rotate(-.12); skewer(t, 1, 3401, cut); }, { d: .35 });
    if (cut > .5) G(640, 500, 1, () => { arrowDoodle(250, -190, 170, -60, { head: 20 }); ht('PINK INSIDE', 250, -232, 50, { halo: 10, haloCol: C.sum }); });
    popG(t, k10.g, 400, 300, 1.4, () => germ(t, 1, 3420, 'angry'));
    G(400, 168, 1, () => writeOn('CAMPYLOBACTER', 0, 0, 64, t, k10.nm, .5, { halo: 10, haloCol: C.sum }));
    popG(t, k10.you, 220, 1000, .98, () => doodle(t, { pose: t > k10.cut ? 'cover' : 'rest', eyes: t > k10.g ? 'wide' : 'open', mouth: t > k10.cut ? 'frown' : 'smile', brows: t > k10.g ? 'worried' : null, look: [.7, -.5], seed: 10 }));
    badge(t, k10.b, 720, 760, '69% IN APR–OCT', { size: 54, seed: 3460, col: PAL.white, rot: -.04 });
    foot(t, k10.b, 'Campylobacter incidents by month, Japan 2016–2025 · MHLW');
  });
}
// S11 October: poisonous mushrooms
const k11 = { you: ev('pop', T.s11 + .05), m: ev('pop', T.s11 + .15), pois: ev('stamp', wt(11, 'poisonous')), ch: ev('pop', wt(11, 'plant')), pk: ev('sparkle', wt(11, 'peak')), tip: ev('stamp', wt(11, 'fall')) };
function s11(t) {
  fullBg(C.aut); leafFall(t, 9, 11); band(880, null, C.aut2, 11);
  cam(t, T.s11, T.s12, () => {
    popG(t, k11.you, 250, 1000, 1.0, () => doodle(t, { pose: 'hold', hold: () => { ctx.translate(0, 98); basket(.9, 4801); }, eyes: t > k11.pois ? 'wide' : 'happy', mouth: t > k11.pois ? 'O' : 'smile', look: [.8, .3], seed: 11 }));
    popG(t, k11.m, 610, 930, 1.25, () => mushroom(1, PAL.red, 3301, true), { py: 0 });
    popG(t, k11.m + .1, 790, 950, .9, () => mushroom(1, '#9A6A44', 3311, false), { py: 0 });
    popG(t, k11.m + .2, 930, 925, 1.05, () => mushroom(1, '#E9D9B8', 3321, true), { py: 0 });
    G(610, 820, 1, () => stampDoodle(t, k11.pois, 0, 0, 'TOXIC', { col: PAL.red, size: 56, rot: -.1 }));
    G(640, 155, 1, () => writeOn('PLANT TOXINS', 0, 0, 64, t, k11.ch, .4, { bar: PAL.white, barSeed: 1 }));
    popG(t, k11.ch + .1, 640, 470, 1, () => { ctx.translate(-240, 0); monthChart(t, { t0: k11.ch + .1, vals: D.plant, vmax: 13, w: 480, h: 210, hi: i => (t > k11.pk && i === 9) ? PAL.orange : null, col: PAL.white, seed: 3331, fs: 28, lw: 4 }); }, { py: 0 });
    badge(t, k11.tip, 680, 640, "NOT SURE? DON'T EAT IT", { size: 44, col: PAL.white, seed: 3341, rot: .03 });
    foot(t, k11.ch + .2, 'Plant toxins incl. wild mushrooms, monthly average 2016–2025 · MHLW');
  });
}
// S12 winter: norovirus, 7 in 10 outbreaks Dec-Mar
const k12 = { you: ev('pop', T.s12 + .05), strip: ev('pop', T.s12 + .12), v: ev('boing', wt(12, 'norovirus')), nm: ev('write', wt(12, 'norovirus') + .25), sev: ev('write', wt(12, 'seven')), dm: ev('sparkle', wt(12, 'december')) };
function s12(t) {
  fullBg(C.win); snowFall(t, 26, 12); band(920, null, '#FFFFFF', 12);
  cam(t, T.s12, T.s13, () => {
    popG(t, k12.strip, 540, 150, 1, () => { for (let i = 0; i < 12; i++) { const hi = t > k12.dm + (i === 11 ? 0 : (i + 1) * .08) && (i <= 2 || i === 11); const x = -451 + i * 76; box(x, -36, 70, 72, { r: 10, fill: hi ? C.blue : PAL.white, lw: 4, seed: 6200 + i }); ht(MON[i], x + 35, 2, 40, { col: hi ? '#fff' : INK }); } }, { d: .35 });
    const sh = Math.sin(t * 45) * 2.5;
    popG(t, k12.you, 260 + sh, 1000, 1.0, () => doodle(t, { pose: t > k12.v ? 'cover' : 'hug', eyes: t > k12.v ? 'wide' : 'squint', mouth: 'wavy', brows: 'worried', look: [.7, -.4], seed: 12 }));
    popG(t, k12.v, 720, 450, 2.1, () => noro(t, 1, 3201, 'angry'));
    G(720, 630, 1, () => writeOn('NOROVIRUS', 0, 0, 72, t, k12.nm, .4, { halo: 10, haloCol: C.win }));
    G(720, 760, 1, () => { writeOn('7 IN 10 OUTBREAKS', 0, 0, 56, t, k12.sev, .45, { bar: PAL.white, barSeed: 3 }); writeOn('hit DEC–MAR', 0, 74, 56, t, wt(12, 'december') - .05, .4, { halo: 10, haloCol: C.win }); });
    foot(t, k12.sev, 'Norovirus incidents, Japan 2016–2025: 72% in Dec–Mar · MHLW');
  });
}
// S13 Hyogo, Feb 2025: one caterer's bento, 2,307 ill
const k13 = { pin: ev('pop', T.s13 + .05), st: ev('stamp', wt(13, 'february')), pile: ev('pop', wt(13, 'caterers')), c0: wt(13, 'bento'), c1: wt(13, '2307') + .45, ppl: wt(13, 'bento') + .1, sick: ev('fume', wt(13, 'sick')) };
for (let x = k13.c0; x < k13.c1; x += .14) ev('tick', x);
ev('stamp', k13.c1);
function s13(t) {
  fullBg(PAL.paper); notebook(.5);
  cam(t, T.s13, T.s14, () => {
    popG(t, k13.pin, 270, 230, 1, () => { mapPin(1, 5351); ht('HYOGO, JAPAN', 0, 110, 50, { halo: 8 }); }, { py: 64 });
    G(270, 440, 1, () => stampDoodle(t, k13.st, 0, 0, 'FEB 2025', { col: PAL.red, size: 66, rot: -.1 }));
    [[270, 950, 0], [270, 850, 1], [270, 750, 2], [270, 650, 3]].forEach(([x, y, k]) => popG(t, k13.pile + k * .1, x + (k % 2 ? 10 : -8), y, .62, () => bentoHero(t, 1, { face: 'none', seed: 4600 + k * 10, col: k % 2 ? PAL.yellow : '#E9A93A' }), { py: 50 }));
    if (t > k13.pile + .3) G(270, 1008, 1, () => ht("caterer's bento", 0, 0, 40, { font: F.lab, col: C.note }));
    const n = Math.round(2307 * E.o2(P(t, k13.c0, k13.c1)));
    if (t > k13.c0 - .05) popG(t, k13.c0 - .05, 740, 300, 1, () => { ht(fmt(n), 0, 0, 150, { halo: 14 }); ht('PEOPLE ILL', 0, 100, 56); });
    for (let k = 0; k < 10; k++) { const x = 740 - 220 + (k % 5) * 110, y = 610 + Math.floor(k / 5) * 170, t0 = k13.ppl + k * .05;
      popG(t, t0, x, y, .9, () => person(1, (k % 2 === 0) && t > k13.c0 + .3 + k * .22 ? 1 : 0, 5300 + k * 7), { py: 0 }); }
    if (t > k13.c1 - .1) G(740, 850, 1, () => writeOn('~1 in 2 who ate it got sick', 0, 0, 44, t, k13.c1 - .1, .5, { font: F.hand, bar: C.sick, barSeed: 2 }));
    foot(t, k13.st, 'MHLW outbreak list: Hyogo, 8 Feb 2025 · norovirus · 4,832 ate, 2,307 ill');
  });
}
// S14 your lunchbox: trap 1, slow cooling
const k14 = { b: ev('pop', T.s14 + .05), you: ev('pop', T.s14 + .15), tag: ev('write', wt(14, 'your')), open: ev('magic', wt(14, 'open')), slow: ev('tick', wt(14, 'slow')) };
function s14(t) {
  fullBg(C.lun); dots(t, 'rgba(255,255,255,.55)', 14); band(860, null, C.lun2, 14);
  cam(t, T.s14, T.s15, () => {
    const op = t > k14.open;
    popG(t, k14.you, 220, 1000, 1.02, () => doodle(t, { pose: op ? 'both' : 'present', eyes: op ? 'happy' : 'open', mouth: op ? 'grin' : 'smile', teeth: PAL.white, look: [.8, -.2], seed: 14, fx: op ? ['sparks'] : [] }));
    popG(t, k14.b, 650, 620, 1.15, () => bentoHero(t, 1, { face: 'happy' }), { py: 50, t1: k14.open });
    nameTag(t, k14.tag, 650, 620, 120, -260, 'YOUR BENTO', 1, k14.open + .1);
    if (t > k14.open && t < k14.open + .8) { const u = P(t, k14.open, k14.open + .8); G(650 + u * 300, 470 - Math.sin(u * Math.PI) * 220 + u * 120, 1, () => { ctx.rotate(u * 2.4); ctx.globalAlpha *= 1 - u; box(-210, -30, 420, 60, { r: 22, fill: '#F7CF6A', lw: 6, seed: 4102 }); }); }
    popG(t, k14.open, 650, 620, 1.0, () => bentoOpen(t, 1, { fruit: true }), { d: .35 });
    if (t > k14.open) G(650, 450, 1, () => fumes(t, 0, 0, 3, .55, 4290, 'rgba(255,255,255,.95)'));
    popG(t, k14.slow, 890, 240, .85, () => clockProp(t, 1, 5201, (t - k14.slow) * 1.2));
    G(890, 370, 1, () => writeOn('hours...', 0, 0, 46, t, k14.slow + .2, .4, { halo: 8, haloCol: C.lun }));
  });
}
// S15 soil bacteria make spores: rice, stews, root vegetables
const k15 = { soil: ev('pop', T.s15 + .05), rice: ev('pop', wt(15, 'rice')), stew: ev('pop', wt(15, 'stews')), root: ev('rise', wt(15, 'root')), sp: ev('pop', wt(15, 'spores')), nm: ev('write', wt(15, 'spores') + .25) };
function s15(t) {
  fullBg(PAL.paper); band(660, null, C.soil, 15);
  for (let k = 0; k < 26; k++) { const x = SX(hsh(k * 5 + 2) * 1080), y = SY(700 + hsh(k * 9 + 4) * 380); ctx.beginPath(); ctx.arc(x, y, (4 + hsh(k) * 6) * SS, 0, TAU); ctx.fillStyle = C.soil2; ctx.fill(); }
  cam(t, T.s15, T.s16, () => {
    [[130, 980], [420, 1040], [560, 860], [700, 1020]].forEach(([x, y], k) => popG(t, k15.soil + k * .06, x, y, .4, () => spore(t, 1, 3150 + k * 7, false, 'smile')));
    G(150, 760, 1, () => writeOn('SOIL', 0, 0, 64, t, k15.soil, .35, { col: PAL.cream }));
    popG(t, k15.rice, 220, 580, 1.0, () => riceBowl(t, 1, 5001), { py: 80 });
    popG(t, k15.stew, 530, 580, 1.0, () => pot(1, '#B8743A', 5011, 'STEW'), { py: 80 });
    const rise = E.oBack(P(t, k15.root, k15.root + .5));
    G(800, 700 - rise * 150, 1, () => carrot(1, 4901));
    if (t > k15.root) popG(t, k15.root + .1, 900, 880, 1, () => sweetPotato(.85, 4951));
    [[300, 440], [620, 430], [900, 420]].forEach(([x, y], k) => popG(t, k15.sp + k * .1, x, y + Math.sin(t * 5 + k) * 8, .85, () => spore(t, 1, 3160 + k * 11, true, 'angry')));
    G(540, 150, 1, () => writeOn('SPORES', 0, 0, 100, t, k15.nm, .4, { bar: PAL.lav, barSeed: 1 }));
    G(540, 250, 1, () => writeOn('e.g. C. perfringens, B. cereus', 0, 0, 40, t, k15.nm + .25, .45, { font: F.lab, col: C.note }));
  });
}
// S16 spores survive boiling, then wake up as the food cools
const k16 = { pot: ev('pop', T.s16 + .05), sp: ev('boing', wt(16, 'survive')), b: ev('stamp', wt(16, 'boiling')), off: ev('click', wt(16, 'wake') - .3), wake: ev('pop', wt(16, 'wake')), cool: ev('pop', wt(16, 'cools')) };
function s16(t) {
  fullBg(PAL.paper); notebook(.4);
  cam(t, T.s16, T.s17, () => {
    const on = 1 - P(t, k16.off, k16.off + .3), woke = t > k16.wake;
    G(540, 1000, 1, () => { box(-270, 0, 540, 60, { r: 10, fill: PAL.dark, lw: 5, seed: 6301 }); });
    G(540, 1000, 1, () => flame(t, 1, 5101, on));
    popG(t, k16.pot, 540, 860, 2.0, () => { pot(1, '#B8743A', 5021, ''); if (on > .1) for (let k = 0; k < 6; k++) { const u = (t * 1.6 + k * .37) % 1; circ(-60 + k * 24, -72 - u * 10, 5 + u * 7, { lw: 2.5, fill: '#D99A5A', seed: 6310 + k }); } fumes(t, 0, -90, 3, .45, 6320, 'rgba(255,255,255,.9)'); }, { py: 80 });
    [[400, 560], [540, 520], [680, 560]].forEach(([x, y], k) => { const hop = on > .1 ? Math.abs(Math.sin(t * 6 + k * 1.3)) * 60 : 0;
      popG(t, k16.sp + k * .08, x, y - hop, 1.0, () => spore(t, 1, 3170 + k * 9, !woke, woke ? 'angry' : 'smile')); });
    if (woke) [[300, 430], [780, 430], [420, 380], [660, 380], [250, 600], [830, 600]].forEach(([x, y], k) => popG(t, k16.cool + k * .07, x, y + Math.sin(t * 4 + k) * 6, .8, () => spore(t, 1, 3190 + k * 7, false, 'angry')));
    if (woke && t < k16.wake + .7) [[400, 480], [540, 440], [680, 480]].forEach(([x, y], k) => { const u = P(t, k16.wake, k16.wake + .7); G(x + (k - 1) * 120 * u, y - 200 * u + 300 * u * u, 1, () => { ctx.rotate(u * 5 * (k - 1 || 1)); ctx.globalAlpha *= 1 - u; shp(arcPts(0, 0, 40, 34, Math.PI, TAU, 10), { fill: PAL.yellow, lw: 4.5, seed: 6330 + k }); }); });
    const temp = t < k16.off ? 100 : lerp(100, 32, E.io2(P(t, k16.off, k16.off + 1.4)));
    popG(t, k16.pot + .15, 925, 820, .72, () => thermo(t, 1, temp), { py: 0 });
    G(925, 890, 1, () => ht(Math.round(temp) + '°C', 0, 0, 50, { halo: 10 }));
    G(250, 230, 1, () => stampDoodle(t, k16.b, 0, 0, 'HEAT-PROOF', { col: PAL.red, size: 66, rot: -.1 }));
  });
}
// S17 keep it hot or cold
const k17 = { th: ev('pop', T.s17 + .05), z: ev('write', T.s17 + .3), hot: ev('sparkle', wt(17, 'hot')), cold: ev('ping', wt(17, 'cold')), nev: ev('stamp', wt(17, 'never')) };
function s17(t) {
  fullBg(C.lun); dots(t, 'rgba(255,255,255,.5)', 17);
  cam(t, T.s17, T.s18, () => {
    const temp = t < k17.hot ? 35 : t < k17.cold ? lerp(35, 85, E.io2(P(t, k17.hot, k17.hot + .4))) : t < k17.nev ? lerp(85, 3, E.io2(P(t, k17.cold, k17.cold + .5))) : lerp(3, 35, E.io2(P(t, k17.nev, k17.nev + .4)));
    popG(t, k17.th, 540, 960, 1.4, () => thermo(t, 1, temp, { zone: true }), { py: 0 });
    G(540, 960, 1, () => { const zy = 1.4 * (TY(35)); writeOn('GERM ZONE', -270, zy - 10, 54, t, k17.z, .4, { col: PAL.red, halo: 8, haloCol: C.lun }); writeOn('~10–60°C', -270, zy + 44, 40, t, k17.z + .2, .4, { font: F.lab, halo: 6, haloCol: C.lun }); });
    popG(t, k17.hot, 260, 380, 1, () => { riceBowl(t, .75, 5031); fumes(t, 0, -60, 3, .4, 6400, 'rgba(255,255,255,.95)'); ht('HOT', 0, 110, 60, { col: PAL.red, halo: 8, haloCol: C.lun }); });
    popG(t, k17.cold, 830, 790, 1, () => { box(-70, -110, 140, 220, { r: 16, fill: '#E8F1F5', lw: 6, seed: 6410, off: [4, 5] }); ln(-70, -20, 70, -20, { lw: 5, seed: 6411 }); ln(48, -90, 48, -50, { lw: 7, seed: 6412 }); ln(48, 0, 48, 50, { lw: 7, seed: 6413 }); ht('COLD', 0, 150, 60, { col: C.blue, halo: 8, haloCol: C.lun }); });
    popG(t, k17.nev, 830, 330, .75, () => { clockProp(t, 1, 5211, (t - k17.nev) * .8); xMark(0, 0, 80, P(t, k17.nev + .1, k17.nev + .4)); });
    foot(t, k17.z, 'Germs grow most easily between about 10 and 60°C (Tokyo food safety guidance)');
  });
}
// S18 trap 2: moisture, pack fruit separately
const k18 = { b: ev('pop', T.s18 + .05), m: ev('write', wt(18, 'moisture')), lk: ev('drop', wt(18, 'leaks')), g: ev('pop', wt(18, 'leaks') + .55), sep: ev('whoosh2', wt(18, 'separately') - .1), box: ev('pop', wt(18, 'separately') + .1), ok: ev('stamp', wt(18, 'separately') + .5) };
function s18(t) {
  fullBg(C.lun); dots(t, 'rgba(255,255,255,.55)', 18); band(900, null, C.lun2, 18);
  cam(t, T.s18, T.s19, () => {
    const wet = E.o2(P(t, k18.lk, k18.lk + 1)) * (1 - P(t, k18.sep, k18.sep + .5)), fa = 1 - P(t, k18.sep, k18.sep + .3);
    popG(t, k18.b, 420, 560, 1.22, () => {
      bentoOpen(t, 1, { fruit: true, fruitA: fa, wet });
      if (t > k18.lk && t < k18.sep + .3) for (let k = 0; k < 5; k++) { const u = ((t - k18.lk) * .9 + k * .2) % 1; ctx.save(); ctx.globalAlpha *= Math.sin(u * Math.PI) * (1 - P(t, k18.sep, k18.sep + .3)); ctx.translate(lerp(80, -120 + k * 12, u), lerp(70, -60 + k * 30, u)); drop(.7, '#8FC3E3', 6500 + k); ctx.restore(); }
      [[-150, 40], [-90, -80]].forEach(([x, y], k) => { const s = pop(t, k18.g + k * .12) * popOut(t, k18.sep + .2); if (s <= .001) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); germ(t, .5, 6510 + k * 9, 'angry'); ctx.restore(); });
    }, { d: .35 });
    if (t > k18.sep - .1 && t < k18.box + .1) { const u = P(t, k18.sep - .1, k18.box + .1); G(lerp(560, 880, u), lerp(620, 860, u) - Math.sin(u * Math.PI) * 160, 1, () => { appleSlice(0, 0, 1.2, 6520, u * 4); }); }
    popG(t, k18.box, 880, 860, .9, () => fruitBox(t, 1, 4401), { py: 70 });
    badge(t, k18.ok, 900, 690, 'SEPARATE', { check: true, size: 46, seed: 6530, rot: .05 });
    G(430, 165, 1, () => writeOn('MOISTURE', 0, 0, 96, t, k18.m, .4, { bar: PAL.sky, barSeed: 2 }));
    foot(t, k18.box, 'MAFF bento tips: pack juicy fruit and raw veg in a separate container');
  });
}
// S19 silicone cups: wash, then dry completely
const k19 = { cup: ev('pop', T.s19 + .05), mg: ev('pop', wt(19, 'silicone')), dr: ev('drop', wt(19, 'cups')), w: ev('splash', wt(19, 'wash')), d: ev('swipe', wt(19, 'dry')), ok: ev('stamp', wt(19, 'completely')) };
function s19(t) {
  fullBg(C.lun); dots(t, 'rgba(255,255,255,.55)', 19);
  cam(t, T.s19, T.s20, () => {
    const dry = P(t, k19.d, k19.d + .6);
    popG(t, k19.cup, 470, 540, 1.55, () => {
      siliconeCup(t, 1, 4501);
      if (t > k19.dr) for (let k = 0; k < 8; k++) { const a = (k * 2.5 + .5) / 20 * TAU; ctx.save(); ctx.globalAlpha *= (1 - dry) * pop(t, k19.dr + k * .05, .25); ctx.translate(Math.cos(a) * 92, Math.sin(a) * 92); if (k % 3 === 2) circ(0, 0, 9, { fill: PAL.yellow2, lw: 2.5, seed: 6600 + k }); else drop(.42, '#8FC3E3', 6610 + k); ctx.restore(); }
      if (t > k19.d) { ctx.save(); const u = P(t, k19.d, k19.d + .6); ctx.translate(lerp(-160, 160, u), lerp(-60, 60, u)); ctx.rotate(-.3); box(-60, -36, 120, 72, { r: 12, fill: '#9FC7D9', lw: 5, seed: 6620 }); ctx.restore(); }
      if (dry >= 1) twinkle(t, 60, -70, 26, 1);
    }, { d: .35 });
    if (t > k19.w && t < k19.d + .4) G(470, 640, 1, () => bubbles(t, k19.w, 10, 0, 0, 260, 6640));
    const mx = lerp(900, 700, E.io2(P(t, k19.mg, k19.mg + .6)));
    popG(t, k19.mg, mx, 380, 1.1, () => { ctx.rotate(-.5); magnifier(1, 6650); });
    if (t > k19.dr + .2) G(820, 210, 1, () => writeOn('GROOVES', 0, 0, 64, t, k19.dr + .2, .4, { halo: 8, haloCol: C.lun }));
    badge(t, k19.ok, 520, 900, 'WASH + DRY', { check: true, size: 58, seed: 6660, rot: -.04 });
  });
}
// S20 trap 3: norovirus rides from your hands to the food
const k20 = { you: ev('pop', T.s20 + .05), on: ev('pop', T.s20 + .2), h: ev('pop', wt(20, 'hands')), ride: ev('boing', wt(20, 'rides')), land: ev('squish', wt(20, 'food')) };
function s20(t) {
  fullBg(PAL.paper); band(880, null, C.win, 20);
  cam(t, T.s20, T.s21, () => {
    const up = t > k20.h - .2, landed = t > k20.land;
    popG(t, k20.you, 320, 1000, 1.05, () => {
      doodle(t, { pose: up ? 'both' : 'rest', eyes: landed ? 'wide' : 'open', mouth: landed ? 'O' : 'smile', brows: landed ? 'worried' : null, look: [.8, -.2], seed: 20 });
      [[-111, -250], [111, -250]].forEach(([x, y], k) => { if (k === 1 && t > k20.ride) return; const s = pop(t, k20.h + k * .12); if (s <= 0) return; ctx.save(); ctx.translate(x / 1.05, y / 1.05); ctx.scale(s, s); noro(t, .42, 3230 + k * 9, 'smug'); ctx.restore(); });
    });
    popG(t, k20.on, 790, 830, 1.15, () => { ell(0, 80, 150, 30, { fill: PAL.white, lw: 5, seed: 6701 }); onigiri(t, 1, 4701, { face: landed ? 'wow' : 'happy', sick: P(t, k20.land, k20.land + .5) }); }, { py: 80 });
    if (t > k20.ride) { const u = clamp(P(t, k20.ride, k20.land)); const x0 = SX(320) + 111 * SS, y0 = SY(1000 - 250), x1 = SX(790) + 40 * SS, y1 = SY(830 - 150);
      CV(lerp(x0, x1, u), lerp(y0, y1, u) - Math.sin(u * Math.PI) * 220 * SS, landed ? .55 : .45, () => noro(t, 1, 3239, 'smug')); }
  });
}
// S21 wash with soap and water; hand gel works poorly on norovirus
const k21 = { tap: ev('pop', T.s21 + .05), soap: ev('splash', wt(21, 'soap')), wat: ev('pour', wt(21, 'water')), gel: ev('pop', wt(21, 'gel')), poor: ev('stamp', wt(21, 'poorly')) };
function s21(t) {
  fullBg(PAL.paper); band(900, null, C.win, 21);
  cam(t, T.s21, T.s22, () => {
    popG(t, k21.tap, 330, 230, 1, () => { box(-150, -40, 190, 50, { r: 16, fill: PAL.gray2, lw: 6, seed: 6801 }); box(10, -40, 50, 110, { r: 14, fill: PAL.gray2, lw: 6, seed: 6802 }); box(-110, -90, 60, 50, { r: 10, fill: PAL.gray2, lw: 5, seed: 6803 }); }, { py: -40 });
    if (t > k21.wat) G(330, 230, 1, () => { const L = 360 * E.o2(P(t, k21.wat, k21.wat + .3)); for (let k = 0; k < 3; k++) crv([[24 + k * 8, 72], [26 + k * 8 + Math.sin(t * 20 + k) * 3, 72 + L * .5], [28 + k * 8, 72 + L]], { lw: 6, stroke: '#6FA8D0', seed: 6810 + k }); });
    const rub = t > k21.soap ? Math.sin(t * 16) * 14 : 0;
    popG(t, k21.tap + .1, 355, 700, 1, () => { ctx.save(); ctx.translate(-56 + rub, 0); ctx.rotate(.25); palm(1, 6820); ctx.restore(); ctx.save(); ctx.translate(56 - rub, 0); ctx.rotate(-.25); ctx.scale(-1, 1); palm(1, 6830); ctx.restore(); });
    [[230, 560], [470, 600], [340, 820]].forEach(([x, y], k) => { const gone = P(t, k21.soap + .3 + k * .15, k21.soap + .6 + k * .15); if (gone >= 1) return; popG(t, k21.tap + .2 + k * .06, x, y, .5 * (1 - gone), () => noro(t, 1, 3250 + k * 7, gone > 0 ? 'dizzy' : 'angry')); });
    if (t > k21.soap) G(355, 720, 1, () => bubbles(t, k21.soap, 12, 0, 0, 280, 6840));
    G(355, 950, 1, () => writeOn('SOAP + WATER, 20+ sec', 0, 0, 46, t, k21.wat + .2, .5, { halo: 8, haloCol: C.win }));
    popG(t, k21.gel, 820, 690, 1.6, () => bottle(1, '#BFE3EC', 'GEL', 6850), { py: 60 });
    popG(t, k21.gel + .25, 900, 470, .7, () => noro(t, 1, 3270, 'smug'));
    G(820, 600, 1, () => stampFill(t, k21.poor, 0, 0, 'NOT ENOUGH', { col: PAL.red, size: 62, rot: -.1 }));
    foot(t, k21.gel, "CDC: hand sanitizer doesn't work well against norovirus");
  });
}
// S22 callback: not a summer problem, an all-year problem
const k22 = { sun: ev('pop', T.s22 + .05), you: ev('pop', T.s22 + .1), x: ev('swipe', wt(22, 'summer')), all: ev('stamp', wt(23, 'allyear') + .15), st: ev('whoosh2', wt(23, 'allyear') - .15), gd: ev('sparkle', wt(23, 'guard')) };
[0, 1, 2, 3].forEach(k => ev('pop', k22.all + .15 + k * .1));
function s22(t) {
  fullBg(C.sum);
  const sw = E.io2(P(t, k22.st, k22.st + .6));
  if (sw > 0) { const cols = [C.spr, C.sum, C.aut, C.win]; for (let k = 0; k < 4; k++) { ctx.fillStyle = cols[k]; ctx.fillRect(W * k / 4 - 1, 0, W / 4 + 2, H * clamp(sw * 1.6 - k * .2)); } }
  if (sw < 1) { ctx.save(); ctx.globalAlpha = 1 - sw; heatWaves(t, 22); ctx.restore(); }
  band(880, null, mixHex(C.sum2, '#D9C7A2', sw), 22);
  cam(t, T.s22, T.s23, () => {
    popG(t, k22.sun, 880, 330, 1, () => sunProp(t, 1.05, 2001), { d: .4, t1: k22.st + .1 });
    G(540, 112, 1, () => { writeOn('SUMMER = DANGER?', 0, 0, 92, t, T.s22 - 2, .1, { bar: PAL.yellow, barSeed: 1 }); const p = P(t, k22.x, k22.x + .4); if (p > 0) crv([[-330, 6], [lerp(-330, 330, E.o3(p)), -6]], { lw: 12, stroke: PAL.red, seed: 6901 }); });
    G(540, 248, 1, () => stampDoodle(t, k22.all, 0, 0, 'ALL YEAR', { col: PAL.red, size: 96, rot: -.08 }));
    ['flower', 'sun', 'leaf', 'snow'].forEach((ic, k) => popG(t, k22.all + .15 + k * .1, [130, 380, 700, 950][k], 450 + Math.sin(t * 2 + k) * 8, 1, () => seasonIcon(ic, 1, 6910 + k * 9)));
    const g = t > k22.gd;
    popG(t, k22.you, 560, 1000, 1.1, () => heroWithBento(t, { eyes: g ? 'happy' : (t > k22.all ? 'wide' : 'open'), mouth: g ? 'grin' : (t > k22.all ? 'O' : 'wavy'), teeth: PAL.white, brows: g ? null : 'worried', fx: g ? ['sparks', 'sparksL'] : ['sweat'], look: [.2, -.6], seed: 1 }));
    popG(t, k22.gd, 860, 760, 1.2, () => shield(1, PAL.yellow, 6950));
  });
}
// S23 final checklist
const k23 = { you: ev('pop', T.s23 + .05), b: ev('pop', T.s23 + .15), c1: ev('write', wt(24, 'fruit')), c2: ev('write', wt(24, 'rice')), c3: ev('write', wt(24, 'wash')) };
function s23(t) {
  fullBg(C.lun); dots(t, 'rgba(255,255,255,.55)', 23); band(880, null, C.lun2, 23);
  cam(t, T.s23, T.end, () => {
    popG(t, k23.you, 220, 1000, 1.05, () => doodle(t, { pose: 'thumb', eyes: 'happy', mouth: 'grin', teeth: PAL.white, fx: ['sparks'], look: [.6, -.3], seed: 23 }));
    popG(t, k23.b, 640, 800, .72, () => bentoOpen(t, 1, { fruit: false }));
    popG(t, k23.c1 + .1, 915, 820, .68, () => fruitBox(t, 1, 4411), { py: 70 });
    checkRow(t, k23.c1, 430, 250, 'FRUIT SEPARATE', 7001);
    checkRow(t, k23.c2, 430, 380, 'RICE HOT OR COLD', 7011);
    checkRow(t, k23.c3, 430, 510, 'WASH HANDS', 7021);
  });
}
// S24 end card
const k24 = { ti: ev('stamp', T.end + .1), you: ev('pop', T.end + .3), ic: T.end + .5, sig: ev('write', T.end + .8) };
function s24(t) {
  fullBg(PAL.paper); G(540, 650, 1, () => wash(0, 0, 340, 340, PAL.yellow, 2, .85));
  popG(t, k24.ti, 540, 150, 1, () => { ht('NO SAFE', 0, 0, 110); brushLocal(-250, 128, 500, 120, PAL.yellow, 1, E.o3(P(t, k24.ti + .1, k24.ti + .5))); ht('SEASON', 0, 125, 120); }, { d: .35 });
  ['flower', 'sun', 'leaf', 'snow'].forEach((ic, k) => popG(t, k24.ic + k * .08, [210, 870, 210, 870][k], [520, 520, 790, 790][k] + Math.sin(t * 2 + k) * 8, .9, () => seasonIcon(ic, 1, 7100 + k * 9)));
  popG(t, k24.you, 540, 990, 1.1, () => heroWithBento(t, { eyes: 'happy', mouth: 'grin', teeth: PAL.white, fx: ['sparks'], seed: 24 }));
  G(540, 1040, 1, () => writeOn('The Curious Doodle', 0, 0, 44, t, k24.sig, .6, { col: '#5A4A3A' }));
  G(540, 1086, 1, () => writeOn('Data: MHLW food poisoning statistics · semui01.github.io/foodsafety', 0, 0, 26, t, k24.sig + .3, .5, { font: F.lab, col: C.note }));
}

window.FILM = {
  title: 'No Safe Season',
  scenes: [s01, s02, s03, s04, s05, s06, s07, s08, s09, s10, s11, s12, s13, s14, s15, s16, s17, s18, s19, s20, s21, s22, s23, s24]
    .map((draw, i) => ({ start: [T.s01, T.s02, T.s03, T.s04, T.s05, T.s06, T.s07, T.s08, T.s09, T.s10, T.s11, T.s12, T.s13, T.s14, T.s15, T.s16, T.s17, T.s18, T.s19, T.s20, T.s21, T.s22, T.s23, T.end][i], draw })),
  wipes: WIPES.map(([b, c]) => [b, .55, c]),
  chapters: [[T.s04, 'PLOT TWIST', 'OCTOBER?', T.s06], [T.s06, 'DATA UPDATE', 'MHLW, TO 2025', T.s10],
    [T.s10, 'SEASON TRAP 1', 'WARM MONTHS', T.s11], [T.s11, 'SEASON TRAP 2', 'OCTOBER', T.s12], [T.s12, 'SEASON TRAP 3', 'WINTER', T.s14],
    [T.s14, 'LUNCHBOX TRAP 1', 'SLOW COOLING', T.s18], [T.s18, 'LUNCHBOX TRAP 2', 'MOISTURE', T.s20], [T.s20, 'LUNCHBOX TRAP 3', 'YOUR HANDS', T.s22],
    [T.s22, 'LAST STOP', 'ALL YEAR', T.end]],
  chipStyle: 'season',
  chip: [[1.2, 'THE PEAK', 'sun', 'SUMMER?'], [wt(3, 'october'), 'THE PEAK', 'leaf', 'OCTOBER'], [wt(6, 'march'), 'BUSIEST', 'cal:3', 'MARCH'],
    [wt(7, 'winter'), 'MOST SICK', 'snow', 'WINTER'], [wt(9, 'safe'), 'SAFE TIME', 'x', 'NONE'],
    [T.s10 + .3, 'RISK NOW', 'sun', 'WARM'], [T.s11 + .3, 'RISK NOW', 'leaf', 'OCTOBER'], [T.s12 + .3, 'RISK NOW', 'snow', 'WINTER'],
    [T.s14 + .3, 'RISK NOW', 'loop', 'ALL YEAR', T.end]],
  hits: [[k04.oct, 5, .3], [k09.no, 6, .3], [k13.c1, 7, .35], [k21.poor, 5, .3], [k22.all, 6, .3]],
  flashes: [],
  events: EV,
};
FILM.chip.forEach(c => ev('chip', c[0]));

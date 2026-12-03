// Squishy props: kawaii foam toys that squash (o.sq, vertical press) or get squeezed (o.hsq, from the sides) and slowly rise back.
// Local coords: origin at the bottom centre of the toy, ~200 units wide at scale 1.

// slow-rise curve: 0 before tPress, presses to 1 in `pd` seconds, holds, then creeps back over `rise` seconds
function slowRise(t, tPress, tRelease, rise = 3, pd = .22) {
  if (t < tPress) return 0;
  if (t < tRelease) return E.o3(P(t, tPress, tPress + pd));
  const u = P(t, tRelease, tRelease + rise); return (1 - E.o3(u)) * (1 - .0) + Math.sin(u * Math.PI * 3) * .015 * (1 - u);
}
// bounce-landing squash after a drop: spike at tLand, wobble out
function landSquash(t, tLand, amp = .45) { if (t < tLand) return 0; const u = t - tLand; return amp * Math.exp(-u * 7) * Math.cos(u * 22); }

const SQ = {
  toast: { body: PAL.crust, face: -78 }, peach: { body: '#F8B39B', face: -78 }, strawberry: { body: '#EC7A80', face: -84 }, panda: { body: '#FDFBF6', face: -86 },
  cat: { body: '#F3E3CF', face: -80 }, donut: { body: '#E9C08A', face: -36 }, banana: { body: '#F7D768', face: -58 }, knockoff: { body: '#B9B79C', face: -78 },
};
function heartPts(s = 1) { return [[0, 22], [-30, -2], [-28, -24], [-14, -32], [0, -20], [14, -32], [28, -24], [30, -2]].map(([x, y]) => [x * s, y * s]); }
function heart(x, y, s = 1, col = '#F27C93', seed = 3) { ctx.save(); ctx.translate(x, y); shp(heartPts(s), { fill: col, lw: Math.max(2.5, 4 * s), seed, a: .6 }); ctx.restore(); }
function kawaiiFace(mode, y, s = 1, seed = 0) {
  ctx.save(); ctx.translate(0, y); ctx.scale(s, s);
  const blush = (a = .75) => { ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = PAL.blush; for (const k of [-1, 1]) { ctx.beginPath(); ctx.ellipse(k * 50, 18, 16, 9, 0, 0, TAU); ctx.fill(); } ctx.restore(); };
  const dotEye = (x) => { ctx.beginPath(); ctx.ellipse(x, 0, 8, 10, 0, 0, TAU); ctx.fillStyle = INK; ctx.fill(); ctx.beginPath(); ctx.arc(x - 2.5, -3.5, 3, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); };
  if (mode === 'squeeze') { for (const k of [-1, 1]) crv([[k * 34 - k * 10, -10], [k * 26, 0], [k * 34 - k * 10, 10]].map(([x, y]) => [k < 0 ? x : x, y]), { lw: 5, seed: seed + k, a: .4 }); ell(0, 16, 8, 7, { fill: INK, lw: 2, seed: seed + 3, a: .3 }); blush(1); }
  else if (mode === 'sleepy') { for (const k of [-1, 1]) crv(arcPts(k * 30, -4, 11, 8, Math.PI * .15, Math.PI * .85), { lw: 4.5, seed: seed + k, a: .4 }); crv(arcPts(0, 8, 9, 7, Math.PI * .2, Math.PI * .8), { lw: 4, seed: seed + 5, a: .4 }); blush(.8); }
  else if (mode === 'wow') { for (const k of [-1, 1]) { ctx.beginPath(); ctx.arc(k * 30, -2, 11, 0, TAU); ctx.fillStyle = INK; ctx.fill(); ctx.beginPath(); ctx.arc(k * 30 - 3, -6, 4, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); } ell(0, 18, 7, 9, { fill: INK, lw: 2, seed: seed + 3, a: .3 }); blush(.8); }
  else if (mode === 'shady') { ctx.beginPath(); ctx.arc(-30, -4, 9, 0, TAU); ctx.fillStyle = INK; ctx.fill(); ln(18, 0, 42, -6, { lw: 5, seed: seed + 1 }); crv([[-18, 18], [-4, 12], [8, 20], [22, 12]], { lw: 4, seed: seed + 2 }); }
  else { dotEye(-30); dotEye(30); crv([[-10, 8], [-5, 14], [0, 9], [5, 14], [10, 8]], { lw: 4, seed: seed + 4, a: .3 }); blush(.85); }
  ctx.restore();
}
function squishy(kind, t, o = {}) {
  const sd = o.seed || 0, K = SQ[kind] || SQ.toast;
  const sq = clamp(o.sq || 0, -.3, 1), hsq = clamp(o.hsq || 0, 0, 1);
  const jig = o.still ? 0 : Math.sin(t * 3.1 + sd) * .018;
  const sy = (1 - .6 * sq) * (1 + .22 * hsq) * (1 + jig), sx = (1 + .34 * sq) * (1 - .3 * hsq) * (1 - jig * .7);
  const face = o.face || (sq > .45 || hsq > .45 ? 'squeeze' : 'happy');
  ctx.save(); ctx.scale(sx, sy);
  if (o.shadow !== false) { ctx.save(); ctx.globalAlpha *= .16; ctx.beginPath(); ctx.ellipse(0, 2, 108, 14, 0, 0, TAU); ctx.fillStyle = INK; ctx.fill(); ctx.restore(); }
  if (kind === 'toast') {
    const p = []; arcPts(-48, -122, 60, 60, Math.PI * .92, Math.PI * 1.75, 10).forEach(q => p.push(q)); arcPts(48, -122, 60, 60, Math.PI * 1.25, Math.PI * 2.08, 10).forEach(q => p.push(q)); p.push([102, -60], [98, -6], [-98, -6], [-102, -60]);
    shp(p, { fill: PAL.crust, lw: 6, seed: sd + 1, a: 1.1 }); shp(insetPts(p, .8, 0, -78), { fill: PAL.crumb, lw: 3, seed: sd + 2, stroke: 'rgba(30,30,30,.35)', a: .8 });
    for (let k = 0; k < 7; k++) circ(-50 + hsh(k * 31 + sd) * 100, -130 + hsh(k * 17 + sd) * 90, 3, { fill: 'rgba(214,170,110,.6)', stroke: false });
  } else if (kind === 'peach') {
    ell(0, -96, 104, 94, { fill: K.body, lw: 6, seed: sd + 1 }); ctx.save(); ctx.globalAlpha *= .35; ctx.beginPath(); ctx.ellipse(-40, -130, 40, 30, -.5, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore();
    crv([[0, -188], [10, -150], [6, -120]], { lw: 4, seed: sd + 2, stroke: 'rgba(160,70,60,.6)' }); ell(36, -196, 30, 14, { fill: PAL.leaf, lw: 4, seed: sd + 3, rot: -.4 }); ln(4, -186, 10, -204, { lw: 5, seed: sd + 4 });
  } else if (kind === 'strawberry') {
    shp([[0, -4], [-62, -50], [-98, -112], [-94, -160], [-50, -186], [0, -178], [50, -186], [94, -160], [98, -112], [62, -50]], { fill: K.body, lw: 6, seed: sd + 1, a: 1.2 });
    for (let k = 0; k < 14; k++) { const x = -66 + (k % 5) * 33 + (Math.floor(k / 5) % 2) * 16, y = -150 + Math.floor(k / 5) * 38; if (Math.abs(x) < 80 - (y + 150) * .3) ell(x, y, 3.5, 5.5, { fill: PAL.butter, stroke: false }); }
    shp([[-70, -176], [-36, -196], [-20, -224], [0, -196], [20, -224], [36, -196], [70, -176], [30, -170], [0, -180], [-30, -170]], { fill: PAL.leaf, lw: 4.5, seed: sd + 2 });
  } else if (kind === 'panda') {
    circ(-66, -176, 28, { fill: INK, lw: 3, seed: sd + 1 }); circ(66, -176, 28, { fill: INK, lw: 3, seed: sd + 2 });
    ell(0, -98, 108, 96, { fill: K.body, lw: 6, seed: sd + 3 });
    for (const k of [-1, 1]) { ctx.save(); ctx.translate(k * 30, -86); ctx.rotate(k * .5); ctx.beginPath(); ctx.ellipse(0, 0, 20, 26, 0, 0, TAU); ctx.fillStyle = INK; ctx.fill(); ctx.restore(); }
  } else if (kind === 'cat') {
    shp([[-92, -130], [-80, -210], [-36, -176]], { fill: K.body, lw: 5, seed: sd + 1 }); shp([[92, -130], [80, -210], [36, -176]], { fill: K.body, lw: 5, seed: sd + 2 });
    shp([[-80, -150], [-74, -190], [-50, -168]], { fill: PAL.pink, stroke: false }); shp([[80, -150], [74, -190], [50, -168]], { fill: PAL.pink, stroke: false });
    ell(0, -94, 108, 92, { fill: K.body, lw: 6, seed: sd + 3 }); for (const k of [-1, 1]) for (const j of [0, 1]) ln(k * 62, -64 + j * 12, k * 104, -70 + j * 18, { lw: 3, seed: sd + 4 + j });
  } else if (kind === 'donut') {
    ell(0, -66, 112, 66, { fill: K.body, lw: 6, seed: sd + 1 });
    const ic = []; for (let k = 0; k <= 24; k++) { const a = Math.PI + k / 24 * Math.PI; ic.push([Math.cos(a) * 104, -70 + Math.sin(a) * 58 + (k % 2 ? 10 : 0) * Math.sin(k)]); } ic.push([100, -70], [70, -50], [0, -44], [-70, -50], [-100, -70]);
    shp(ic, { fill: PAL.pink, lw: 4, seed: sd + 2 }); ell(0, -92, 30, 14, { fill: PAL.paper, lw: 4, seed: sd + 3 });
    for (let k = 0; k < 12; k++) { const a = hsh(k * 7 + sd) * TAU, r = 50 + hsh(k * 3) * 30; ln(Math.cos(a) * r - 5, -92 + Math.sin(a) * r * .45, Math.cos(a) * r + 5, -92 + Math.sin(a) * r * .45 - 3, { lw: 5, stroke: [PAL.yellow, '#7FB7E0', PAL.mint, '#fff'][k % 4], seed: sd + 10 + k, a: .2 }); }
  } else if (kind === 'banana') {
    shp([[-122, -118], [-96, -62], [-50, -30], [0, -20], [50, -30], [96, -62], [122, -118], [108, -122], [78, -96], [36, -82], [0, -80], [-36, -82], [-78, -96], [-108, -122]], { fill: K.body, lw: 6, seed: sd + 1, a: 1 });
    crv([[-90, -78], [-40, -54], [40, -54], [90, -78]], { lw: 3, seed: sd + 4, stroke: 'rgba(160,120,30,.5)' });
    ell(-118, -122, 9, 9, { fill: '#7A5A3A', lw: 3, seed: sd + 2 }); shp([[112, -118], [124, -140], [136, -136], [126, -114]], { fill: '#8A6A3A', lw: 3, seed: sd + 3 });
  } else if (kind === 'knockoff') {
    const p = []; arcPts(-40, -112, 70, 56, Math.PI * .95, Math.PI * 1.7, 10).forEach(q => p.push(q)); arcPts(52, -100, 46, 50, Math.PI * 1.3, Math.PI * 2.1, 8).forEach(q => p.push(q)); p.push([96, -48], [90, -6], [-104, -2], [-110, -66]);
    shp(p, { fill: '#AEB08A', lw: 6, seed: sd + 1, a: 2.2 }); shp(insetPts(p, .78, 0, -70), { fill: '#C8C7A2', lw: 3, seed: sd + 2, stroke: 'rgba(30,30,30,.3)', a: 1.5 });
    crv([[-60, -150], [-40, -124], [-58, -104]], { lw: 3, seed: sd + 3, stroke: 'rgba(30,30,30,.5)' }); crv([[60, -60], [40, -40]], { lw: 3, seed: sd + 4, stroke: 'rgba(30,30,30,.5)' });
  }
  if (o.dimple) { const dm = clamp(o.dimple); ctx.save(); ctx.globalAlpha *= .35 * dm; ctx.beginPath(); ctx.ellipse(o.dx || 40, o.dy || -120, 26 * dm + 6, 16 * dm + 4, 0, 0, TAU); ctx.fillStyle = 'rgba(120,60,40,1)'; ctx.fill(); ctx.restore(); }
  ctx.restore();
  // the face squashes with the body but stays readable
  ctx.save(); ctx.scale(sx, sy); kawaiiFace(face, K.face, kind === 'donut' ? .8 : 1, sd + 50); ctx.restore();
  if (sq > .5) for (const k of [-1, 1]) { ctx.save(); ctx.globalAlpha *= (sq - .5) * 2; crv([[k * 150 * sx * .75, -40], [k * 168 * sx * .75, -60]], { lw: 5, seed: sd + 60 + k }); crv([[k * 150 * sx * .75, -10], [k * 172 * sx * .75, -14]], { lw: 5, seed: sd + 62 + k }); ctx.restore(); }
}
// a thick noodle arm reaching down from above with a big mitten hand (palm down)
function pressArm(t, x, yTop, yHand, s = 1, seed = 70) {
  ctx.save(); ctx.translate(x, 0);
  shp([[-26 * s, yTop], [26 * s, yTop], [24 * s, yHand - 40 * s], [-24 * s, yHand - 40 * s]], { fill: PAL.cream, lw: 6, seed, a: 1 });
  ell(0, yHand - 26 * s, 64 * s, 40 * s, { fill: PAL.cream, lw: 6, seed: seed + 1 });
  for (const k of [-1, 0, 1]) crv([[k * 24 * s, yHand - 6 * s], [k * 24 * s, yHand - 20 * s]], { lw: 4, seed: seed + 2 + k, stroke: 'rgba(30,30,30,.45)' });
  ctx.restore();
}
// a pointing finger coming in from the side (dir 1 = from the left)
function pokeHand(x, y, dir = 1, s = 1, seed = 90) {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir * s, s);
  shp([[-420, -30], [-120, -30], [-120, 30], [-420, 30]], { fill: PAL.cream, lw: 6, seed, a: 1 });
  ell(-90, 0, 50, 42, { fill: PAL.cream, lw: 6, seed: seed + 1 });
  shp([[-60, -16], [0, -14], [6, 0], [0, 14], [-60, 14]], { fill: PAL.cream, lw: 6, seed: seed + 2, a: .8 });
  ctx.restore();
}
function stopwatch(t, x, y, secs, s = 1, seed = 110) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  box(-18, -134, 36, 26, { r: 6, fill: PAL.taupe, lw: 5, seed }); circ(0, 0, 112, { fill: PAL.cream, lw: 7, seed: seed + 1, off: [4, 5] });
  for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; ln(Math.cos(a) * 92, Math.sin(a) * 92, Math.cos(a) * 102, Math.sin(a) * 102, { lw: 4, seed: seed + 2 + k, a: .2 }); }
  ctx.save(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 86, -Math.PI / 2, -Math.PI / 2 + TAU * (secs % 5) / 5); ctx.closePath(); ctx.fillStyle = 'rgba(242,182,61,.45)'; ctx.fill(); ctx.restore();
  const a = -Math.PI / 2 + TAU * (secs % 5) / 5; ln(0, 0, Math.cos(a) * 80, Math.sin(a) * 80, { lw: 7, seed: seed + 20, a: .3 }); circ(0, 0, 9, { fill: INK, lw: 2, seed: seed + 21 });
  ht(secs.toFixed(1) + 's', 0, 168, 58);
  ctx.restore();
}
// heart-rate style line: amp/freq fall as calm (0..1) rises
function calmMeter(t, x, y, w, h, calm, seed = 130) {
  ctx.save(); ctx.translate(x, y);
  box(-w / 2, -h / 2, w, h, { r: 18, fill: '#2E3A3A', lw: 6, seed, off: [4, 5] });
  ctx.save(); ctx.beginPath(); ctx.rect(-w / 2 + 12, -h / 2 + 12, w - 24, h - 24); ctx.clip();
  const pts = []; for (let i = 0; i <= 90; i++) { const u = i / 90, xx = -w / 2 + 14 + u * (w - 28), ph = u * 14 + t * 5; const spike = Math.max(0, Math.sin(ph * (2.2 - 1.2 * calm))) ** 14;
    const yy = -(spike * (1 - calm) * h * .38 + Math.sin(ph * .9) * h * (.06 + .12 * calm) + noise(ph * 2 + seed) * h * .08 * (1 - calm)); pts.push([xx, yy]); }
  ctx.lineWidth = 5; ctx.strokeStyle = calm > .5 ? '#9BE3B5' : '#F4A17A'; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach(([a, b], i) => i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.stroke();
  ctx.restore(); ctx.restore();
}
function phone(t, x, y, s = 1, seed = 150, inner) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  box(-170, -320, 340, 640, { r: 46, fill: INK, lw: 6, seed, off: [5, 6] }); box(-150, -280, 300, 560, { r: 24, fill: '#FDF7EC', lw: 3, seed: seed + 1 });
  box(-40, -306, 80, 14, { r: 7, fill: '#444', stroke: false, seed: seed + 2 });
  ctx.save(); ctx.beginPath(); ctx.roundRect(-150, -280, 300, 560, 24); ctx.clip(); if (inner) inner(t); ctx.restore();
  ctx.restore();
}
function shelf(x, y, w, rows = 2, gap = 230, seed = 170) {
  ctx.save(); ctx.translate(x, y);
  ln(-w / 2, -rows * gap - 20, -w / 2, 30, { lw: 8, seed, stroke: '#9A7651' }); ln(w / 2, -rows * gap - 20, w / 2, 30, { lw: 8, seed: seed + 1, stroke: '#9A7651' });
  for (let r = 0; r < rows; r++) box(-w / 2 - 14, -r * gap, w + 28, 22, { r: 4, fill: '#C9A27A', lw: 5, seed: seed + 2 + r });
  ctx.restore();
}
function warnSign(t, x, y, s = 1, seed = 190) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(t * 6) * .04); shp([[0, -120], [118, 92], [-118, 92]], { fill: PAL.yellow, lw: 8, seed, a: .8, off: [4, 6] }); ln(0, -48, 0, 22, { lw: 18, seed: seed + 1 }); circ(0, 56, 10, { fill: INK, lw: 2, seed: seed + 2 }); ctx.restore(); }
function fumes(t, x, y, n = 3, s = 1, seed = 210, col = '#9FAE86') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (let k = 0; k < n; k++) { const u = ((t * .45 + k / n) % 1); const pts = []; for (let j = 0; j <= 10; j++) { const v = j / 10; pts.push([(k - (n - 1) / 2) * 60 + Math.sin(v * 7 + t * 3 + k) * 18 * (1 + v), -v * 220 * (.5 + u)]); }
    ctx.save(); ctx.globalAlpha *= (1 - u) * .9; crv(pts, { lw: 9, stroke: col, seed: seed + k, a: .6 }); ctx.restore(); }
  ctx.restore();
}
function scent(t, x, y, s = 1, seed = 230, col = '#F59CB1') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (let k = 0; k < 3; k++) { const u = ((t * .5 + k / 3) % 1); const pts = []; for (let j = 0; j <= 8; j++) { const v = j / 8; pts.push([(k - 1) * 34 + Math.sin(v * 6 + t * 2 + k * 2) * 16, -v * 150 - u * 40]); }
    ctx.save(); ctx.globalAlpha *= Math.sin(u * Math.PI) * .9; crv(pts, { lw: 6, stroke: col, seed: seed + k, a: .5 }); ctx.restore(); }
  ctx.restore();
}
function labelTag(lines, s = 1, seed = 250, rot = -.06) {
  ctx.save(); ctx.scale(s, s); ctx.rotate(rot);
  shp([[-150, -110], [130, -110], [160, -80], [160, 110], [-150, 110]], { fill: '#FFFDF4', lw: 6, seed, off: [4, 5] }); circ(-118, -78, 12, { fill: PAL.paper, lw: 4, seed: seed + 1 });
  lines.forEach(([txt_, size, col], k) => ht(txt_, -110 + 18, -50 + k * 54, size || 40, { align: 'left', col: col || INK, font: F.hand }));
  ctx.restore();
}
function giftBox(t, s = 1, seed = 270, open = 0, label = '') {
  ctx.save(); ctx.scale(s, s);
  box(-130, -170, 260, 170, { fill: PAL.pink, lw: 6, seed, off: [4, 5] }); box(-18, -170, 36, 170, { fill: PAL.yellow, lw: 4, seed: seed + 1 });
  if (label) { box(-110, -128, 220, 56, { r: 10, fill: PAL.cream, lw: 4, seed: seed + 2 }); ht(label, 0, -98, 40); }
  ctx.save(); ctx.translate(-140, -170); ctx.rotate(-open * .9); box(0, -40, 280, 40, { r: 6, fill: PAL.pink, lw: 6, seed: seed + 3 }); box(122, -40, 36, 40, { fill: PAL.yellow, lw: 4, seed: seed + 4 }); ctx.restore();
  ctx.restore();
}
function calendar(t, s = 1, seed = 290, year = '2002', flip = 1) {
  ctx.save(); ctx.scale(s, s);
  box(-130, -150, 260, 300, { r: 16, fill: PAL.white, lw: 6, seed, off: [4, 5] }); box(-130, -150, 260, 74, { r: 16, fill: PAL.berry, lw: 6, seed: seed + 1 });
  for (const k of [-1, 1]) { circ(k * 70, -150, 12, { fill: PAL.paper, lw: 4, seed: seed + 2 + k }); }
  ht('YEAR', 0, -112, 36, { col: '#fff' }); ctx.save(); ctx.scale(1, Math.max(.02, flip)); ht(year, 0, 30, 96); ctx.restore();
  ctx.restore();
}
function babyBundle(t, s = 1, seed = 310) {
  ctx.save(); ctx.scale(s, s); ctx.rotate(Math.sin(t * 2.2) * .07);
  ell(0, 0, 110, 58, { fill: PAL.sky, lw: 6, seed, off: [3, 4] }); crv([[-60, -40], [-20, 10], [40, 40]], { lw: 3, seed: seed + 1, stroke: 'rgba(30,30,30,.35)' });
  circ(-64, -26, 46, { fill: PAL.cream, lw: 5, seed: seed + 2 });
  for (const k of [-1, 1]) crv(arcPts(-64 + k * 16, -30, 8, 6, Math.PI * .15, Math.PI * .85), { lw: 4, seed: seed + 3 + k, a: .3 });
  crv(arcPts(-64, -14, 8, 6, Math.PI * .2, Math.PI * .8), { lw: 3.5, seed: seed + 6, a: .3 }); ctx.save(); ctx.globalAlpha *= .6; ctx.fillStyle = PAL.blush; ctx.beginPath(); ctx.ellipse(-88, -14, 9, 5, 0, 0, TAU); ctx.ellipse(-40, -14, 9, 5, 0, 0, TAU); ctx.fill(); ctx.restore();
  ctx.restore();
}
function clipboard(s = 1, seed = 330) { ctx.save(); ctx.scale(s, s); ctx.rotate(-.15); box(-46, -64, 92, 124, { r: 8, fill: '#C9A27A', lw: 5, seed }); box(-36, -50, 72, 100, { fill: PAL.white, lw: 3, seed: seed + 1 }); for (let k = 0; k < 4; k++) ln(-26, -30 + k * 20, 24, -30 + k * 20, { lw: 3, seed: seed + 2 + k, stroke: 'rgba(30,30,30,.5)' }); box(-18, -72, 36, 16, { r: 4, fill: PAL.taupe, lw: 3, seed: seed + 9 }); ctx.restore(); }
function eyeIcon(s = 1, seed = 350) { ctx.save(); ctx.scale(s, s); shp([[-80, 0], [-40, -40], [40, -40], [80, 0], [40, 40], [-40, 40]], { fill: PAL.white, lw: 6, seed, a: .8 }); circ(0, 0, 28, { fill: '#7FB7E0', lw: 4, seed: seed + 1 }); circ(0, 0, 12, { fill: INK, lw: 2, seed: seed + 2 }); ctx.restore(); }
function shopFront(s = 1, seed = 370, sign = 'SHOP', col = PAL.mint) {
  ctx.save(); ctx.scale(s, s);
  box(-220, -360, 440, 360, { fill: PAL.cream, lw: 6, seed });
  for (let k = 0; k < 6; k++) shp([[-240 + k * 80, -360], [-160 + k * 80, -360], [-170 + k * 80, -300], [-230 + k * 80, -300]], { fill: k % 2 ? PAL.white : col, lw: 4, seed: seed + 1 + k });
  box(-190, -270, 220, 170, { fill: PAL.sky, lw: 5, seed: seed + 10 }); box(60, -270, 120, 270, { fill: '#C9A27A', lw: 5, seed: seed + 11 }); circ(80, -130, 7, { fill: INK, lw: 2, seed: seed + 12 });
  box(-170, -440, 340, 70, { r: 12, fill: PAL.white, lw: 5, seed: seed + 13 }); ht(sign, 0, -404, 46);
  ctx.restore();
}
function breathRing(t, x, y, r, a = 1) { ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(0, 0, r * (1 - k * .16), 0, TAU); ctx.lineWidth = 5; ctx.strokeStyle = `rgba(242,182,61,${.55 - k * .15})`; ctx.stroke(); } ctx.restore(); }

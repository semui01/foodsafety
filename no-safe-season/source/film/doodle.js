// Hand-drawn ink primitives, the Curious Doodle character rig and a prop library.
// Every wobble is a pure function of (shape seed, BOIL) where BOIL = floor(t*8): lines "boil" at 8 fps like hand-drawn animation.
let BOIL = 0;
function setBoil(t) { BOIL = Math.floor(t * 8); }
const INK = '#1E1E1E';

// ---------------------------------------------------------------- core wobbly geometry
function wobPts(pts, closed, a = 1.6, seed = 0, step = 14) {
  const res = []; const n = pts.length, segs = closed ? n : n - 1; let s = 0;
  for (let i = 0; i < segs; i++) {
    const p = pts[i], q = pts[(i + 1) % n]; const dx = q[0] - p[0], dy = q[1] - p[1]; const L = Math.hypot(dx, dy) || 1;
    const k = Math.max(1, Math.ceil(L / step)); const nx = -dy / L, ny = dx / L;
    for (let j = 0; j < k; j++) { const u = j / k; res.push([p[0] + dx * u, p[1] + dy * u, nx, ny, s + L * u]); } s += L;
  }
  if (!closed) { const p = pts[n - 1], q = pts[n - 2] || p; const dx = p[0] - q[0], dy = p[1] - q[1], L = Math.hypot(dx, dy) || 1; res.push([p[0], p[1], -dy / L, dx / L, s]); }
  const o = seed * 17.17 + BOIL * 3.71;
  return res.map(([x, y, nx, ny, d]) => { const w = noise(d / 60 + o) * a + noise(d / 19 + o * 1.37 + 50) * a * .35; return [x + nx * w, y + ny * w]; });
}
function trace(pts, closed) {
  const n = pts.length; ctx.beginPath(); if (n < 2) return;
  if (closed) {
    const m0 = [(pts[n - 1][0] + pts[0][0]) / 2, (pts[n - 1][1] + pts[0][1]) / 2]; ctx.moveTo(m0[0], m0[1]);
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; ctx.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }
    ctx.closePath();
  } else {
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < n - 1; i++) { const p = pts[i], q = pts[i + 1]; ctx.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }
    ctx.lineTo(pts[n - 1][0], pts[n - 1][1]);
  }
}
function inkStyle(lw, col = INK) { ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; }
// Draw a polygon / polyline: o = {closed=true, fill, stroke=INK, lw=5, a=1.6, seed=0, off=[2,3] fill misregistration}
function shp(pts, o = {}) {
  const closed = o.closed !== false, seed = o.seed || 0, a = o.a !== undefined ? o.a : 1.6;
  if (o.fill && closed) {
    const off = o.off || [0, 0]; const fp = o.fa === 0 ? pts : wobPts(pts, true, a * .6, seed + 99);
    ctx.save(); ctx.translate(off[0], off[1]); trace(fp, true); ctx.fillStyle = o.fill; if (o.falpha !== undefined) ctx.globalAlpha *= o.falpha; ctx.fill(); ctx.restore();
  }
  if (o.stroke !== false && o.stroke !== null) { inkStyle(o.lw || 5, o.stroke || INK); trace(wobPts(pts, closed, a, seed), closed); ctx.stroke(); }
}
function arcPts(cx, cy, rx, ry, a0, a1, n = 0, rot = 0) {
  n = n || Math.max(8, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 12)); const out = []; const c = Math.cos(rot), s = Math.sin(rot);
  for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, x = Math.cos(a) * rx, y = Math.sin(a) * ry; out.push([cx + x * c - y * s, cy + x * s + y * c]); } return out;
}
// Hand-drawn ellipse: filled cleanly, stroked as an open loop that overshoots its start a little.
function ell(cx, cy, rx, ry, o = {}) {
  const seed = o.seed || 0, rot = o.rot || 0;
  if (o.fill) { ctx.save(); const off = o.off || [0, 0]; ctx.beginPath(); ctx.ellipse(cx + off[0], cy + off[1], rx, ry, rot, 0, TAU); ctx.fillStyle = o.fill; if (o.falpha !== undefined) ctx.globalAlpha *= o.falpha; ctx.fill(); ctx.restore(); }
  if (o.stroke === false) return;
  const a0 = -1.9 + hsh(seed * 13 + 7) * 1.2, over = o.over !== undefined ? o.over : .22;
  inkStyle(o.lw || 5, o.stroke || INK); trace(wobPts(arcPts(cx, cy, rx, ry, a0, a0 + TAU + over, 0, rot), false, o.a !== undefined ? o.a : 1.4, seed), false); ctx.stroke();
}
const circ = (x, y, r, o = {}) => ell(x, y, r, r, o);
function ln(x1, y1, x2, y2, o = {}) { const bow = o.bow || 0; const mx = (x1 + x2) / 2 - (y2 - y1) * bow, my = (y1 + y2) / 2 + (x2 - x1) * bow; shp([[x1, y1], [mx, my], [x2, y2]], Object.assign({ closed: false }, o)); }
function crv(pts, o = {}) { shp(pts, Object.assign({ closed: false }, o)); }
function rrPts(x, y, w, h, r) { const p = []; const q = (cx, cy, a0) => arcPts(cx, cy, r, r, a0, a0 + Math.PI / 2, 4).forEach(v => p.push(v)); q(x + w - r, y + r, -Math.PI / 2); q(x + w - r, y + h - r, 0); q(x + r, y + h - r, Math.PI / 2); q(x + r, y + r, Math.PI); return p; }
function box(x, y, w, h, o = {}) { shp(o.r ? rrPts(x, y, w, h, o.r) : [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], o); }
function hsh(n) { n = n | 0; n = Math.imul(n ^ (n >>> 16), 0x45d9f3b); n = Math.imul(n ^ (n >>> 16), 0x45d9f3b); n = n ^ (n >>> 16); return (n >>> 0) / 4294967296; }

// ---------------------------------------------------------------- text, pops, fx
function ht(s, x, y, size, o = {}) {
  ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); if (o.alpha !== undefined) ctx.globalAlpha *= o.alpha;
  ctx.font = `${o.w || 400} ${size}px ${o.font || F.hand}`; ctx.textAlign = o.align || 'center'; ctx.textBaseline = o.base || 'middle';
  ctx.letterSpacing = (o.ls || 0) + 'px';
  if (o.halo) { ctx.lineWidth = o.halo; ctx.strokeStyle = o.haloCol || PAL.paper; ctx.lineJoin = 'round'; ctx.strokeText(s, 0, 0); }
  if (o.outline) { ctx.lineWidth = o.outline; ctx.strokeStyle = o.outCol || INK; ctx.lineJoin = 'round'; ctx.strokeText(s, 0, 0); }
  ctx.fillStyle = o.col || INK; ctx.fillText(s, 0, 0); ctx.letterSpacing = '0px'; ctx.restore();
}
function twriter(s, p) { return s.slice(0, Math.round(s.length * clamp(p))); }
const pop = (t, t0, d = .34) => t < t0 ? 0 : E.oBack(P(t, t0, t0 + d));
const popOut = (t, t1, d = .2) => t1 === undefined ? 1 : 1 - E.i2(P(t, t1, t1 + d));
// Draw fn at (x,y) scaled by a pop-in (and optional pop-out). Returns false when invisible.
function popAt(t, t0, x, y, fn, o = {}) {
  const s = pop(t, t0, o.d || .34) * popOut(t, o.t1, o.dOut || .2); if (s <= .001) return false;
  ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); ctx.scale(s * (o.sc || 1), s * (o.sc || 1)); if (o.alpha !== undefined) ctx.globalAlpha *= o.alpha; fn(s); ctx.restore(); return true;
}
function star(x, y, r, col = PAL.yellow, lw) {
  ctx.save(); ctx.translate(x, y); const pts = []; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 - Math.PI / 2, rr = k % 2 ? r * .3 : r; pts.push([Math.cos(a) * rr, Math.sin(a) * rr]); }
  shp(pts, { fill: col, lw: lw || Math.max(2, r * .13), a: .6, seed: 5 }); ctx.restore();
}
function twinkle(t, x, y, r, ph = 0, col) { const k = .55 + .45 * Math.sin(t * 6 + ph); star(x, y, r * k, col); }
function sparks(x, y, s = 1, col = PAL.yellow, seed = 0, flip = 1) { // three excited marks (like the character sheet)
  ctx.save(); ctx.translate(x, y); ctx.scale(s * flip, s);
  [[-12, -40, 4], [16, -30, 3.6], [30, -6, 3.2]].forEach(([a, b], k) => { const ang = Math.atan2(b, a); const r0 = 6, r1 = 30 - k * 4;
    crv([[Math.cos(ang) * r0 + a * .2, Math.sin(ang) * r0 + b * .2], [Math.cos(ang) * r1 + a * .2, Math.sin(ang) * r1 + b * .2]], { lw: 9, stroke: col, seed: seed + k, a: .8 }); });
  ctx.restore();
}
function sweat(x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shp([[0, -22], [12, 0], [10, 10], [0, 15], [-10, 10], [-12, 0]], { fill: '#CFE3E8', lw: 3.5, seed: 3 }); ctx.restore(); }
function qmark(x, y, size = 60, col = INK) { ht('?', x, y, size, { col, halo: 8 }); }
function arrowDoodle(x1, y1, x2, y2, o = {}) {
  const bow = o.bow !== undefined ? o.bow : .15; ln(x1, y1, x2, y2, Object.assign({ lw: 5, bow, seed: 4 }, o));
  const mx = (x1 + x2) / 2 - (y2 - y1) * bow, my = (y1 + y2) / 2 + (x2 - x1) * bow; const a = Math.atan2(y2 - my, x2 - mx), h = o.head || 20;
  crv([[x2 + Math.cos(a + 2.6) * h, y2 + Math.sin(a + 2.6) * h], [x2, y2], [x2 + Math.cos(a - 2.6) * h, y2 + Math.sin(a - 2.6) * h]], { lw: o.lw || 5, seed: 6, a: .6 });
}
// underline / scribble highlight
function underline(x, y, w, p = 1, col = PAL.yellow, lw = 10, seed = 2) { if (p <= 0) return; crv([[x, y], [x + w * .5 * p, y + 3], [x + w * p, y - 2]], { lw, stroke: col, seed, a: 1.2 }); }
function stampDoodle(t, t0, x, y, label, o = {}) {
  if (t < t0) return; const s = lerp(2.2, 1, E.oBack(P(t, t0, t0 + .3))), a = P(t, t0, t0 + .08); const col = o.col || PAL.red, size = o.size || 64;
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot !== undefined ? o.rot : -.1); ctx.scale(s, s); ctx.globalAlpha *= a;
  ctx.font = `400 ${size}px ${F.hand}`; ctx.letterSpacing = '3px'; const w = ctx.measureText(label).width + 44; ctx.letterSpacing = '0px';
  box(-w / 2, -size * .72, w, size * 1.4, { r: 12, stroke: col, lw: 7, seed: 31, a: 1 }); ht(label, 0, 2, size, { col, ls: 3 }); ctx.restore();
}

// ---------------------------------------------------------------- watercolour washes (pre-rendered)
const WASH = {};
function gauss(r) { let u = 0; for (let i = 0; i < 4; i++) u += r(); return (u - 2) / .58; }
function makeWash(col, seed) {
  const c = mkCanvas(512, 512), g = c.getContext('2d'), r = rng(seed);
  const base = []; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; const rr = 186 + (r() - .5) * 26; base.push([256 + Math.cos(a) * rr, 256 + Math.sin(a) * rr, .45 + r() * .7]); }
  const deform = (poly, d) => { if (!d) return poly; const out = []; for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length]; out.push(p); const L = Math.hypot(q[0] - p[0], q[1] - p[1]), v = (p[2] + q[2]) / 2; out.push([(p[0] + q[0]) / 2 + gauss(r) * L * .22 * v, (p[1] + q[1]) / 2 + gauss(r) * L * .22 * v, v * (.75 + r() * .4)]); } return deform(out, d - 1); };
  const b2 = deform(base, 2); g.fillStyle = col;
  for (let k = 0; k < 34; k++) { const poly = deform(b2, 3); g.globalAlpha = .05; g.beginPath(); poly.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill(); }
  g.globalAlpha = .06; for (let i = 0; i < 400; i++) { const a = r() * TAU, rr = r() * 170; g.beginPath(); g.arc(256 + Math.cos(a) * rr, 256 + Math.sin(a) * rr, 2 + r() * 10, 0, TAU); g.fill(); }
  return c;
}
function wash(x, y, rx, ry, col, k = 0, alpha = 1) {
  const key = col + k; if (!WASH[key]) WASH[key] = makeWash(col, 900 + k * 37 + col.charCodeAt(2));
  ctx.save(); ctx.globalAlpha *= alpha; ctx.drawImage(WASH[key], x - rx * 1.376, y - ry * 1.376, rx * 2.752, ry * 2.752); ctx.restore();
}

// ---------------------------------------------------------------- character rig
// Local coords: origin on the ground between the feet, head radius 100, up is -y.
const POSES = {
  rest: { L: [-30, 84], R: [30, 84] }, hips: { L: [-26, 50], R: [26, 50], bend: 1 }, wave: { L: [-30, 84], R: [62, -74] },
  point: { L: [-30, 84], R: [104, -18] }, pointL: { L: [-104, -18], R: [30, 84] }, pointUp: { L: [-30, 84], R: [34, -98] },
  both: { L: [-74, -72], R: [74, -72] }, shrug: { L: [-74, -6], R: [74, -6] }, chin: { L: [-30, 84], R: [-26, -66] },
  hold: { L: [-30, 84], R: [66, 14] }, holdL: { L: [-66, 14], R: [30, 84] }, holdUp: { L: [-30, 84], R: [74, -56] },
  present: { L: [-30, 84], R: [112, 26] }, presentL: { L: [-112, 26], R: [30, 84] }, oath: { L: [-30, 84], R: [40, -76] },
  cover: { L: [-4, -58], R: [8, -60] }, holdBoth: { L: [-44, 12], R: [44, 12] }, cheer: { L: [-90, -40], R: [90, -40] },
  look: { L: [-30, 84], R: [6, -88] }, // hand shading eyes
  thumb: { L: [-30, 84], R: [58, -62] }, cheek: { L: [-30, 84], R: [24, -98] }, nose: { L: [-30, 84], R: [-14, -92] },
  hug: { L: [-24, 22], R: [24, 22] }, front: { L: [-40, 14], R: [40, 14] },
};
function lerpPose(a, b, u) { const A = POSES[a] || a, B = POSES[b] || b; return { L: [lerp(A.L[0], B.L[0], u), lerp(A.L[1], B.L[1], u)], R: [lerp(A.R[0], B.R[0], u), lerp(A.R[1], B.R[1], u)], bend: B.bend || A.bend }; }
// keyed poses: [[t, 'pose'], ...] -> pose object at time t (0.28 s blends)
function poseAt(t, keys) { let i = 0; while (i < keys.length - 1 && t >= keys[i + 1][0]) i++; const u = i > 0 ? E.io2(P(t, keys[i][0], keys[i][0] + .28)) : 1; return i > 0 ? lerpPose(keys[i - 1][1], keys[i][1], u) : (POSES[keys[0][1]] || keys[0][1]); }
function ik(sx, sy, hx, hy, l1, l2, side) {
  let dx = hx - sx, dy = hy - sy, d = Math.hypot(dx, dy); const mx = (l1 + l2) * .995; if (d > mx) { dx *= mx / d; dy *= mx / d; d = mx; } d = Math.max(d, 1e-3);
  const a = Math.atan2(dy, dx), c = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), b = Math.acos(c);
  const e1 = [sx + Math.cos(a + b) * l1, sy + Math.sin(a + b) * l1], e2 = [sx + Math.cos(a - b) * l1, sy + Math.sin(a - b) * l1];
  const el = (side * (e1[0] - e2[0]) > 0) ? e1 : e2; return { e: el, h: [sx + dx, sy + dy] };
}
const DEF = { hero: true, look: [0, 0], eyes: 'open', mouth: 'smile', teeth: null, brows: null, pose: 'rest', fx: [], cos: [], bob: 1, seed: 1, skin: PAL.cream, scarf: true, tilt: 0, legs: 'stand', walk: 0, blink: true, flip: 1, hairCol: INK, hold: null, holdL: null, gloss: true };
function doodle(t, opt) {
  const o = Object.assign({}, DEF, opt); const sd = o.seed * 101;
  const has = k => o.cos.includes(k);
  const bob = Math.sin(t * TAU * 1.05 + o.seed * 1.7) * 3.5 * o.bob;
  const pose = typeof o.pose === 'string' ? POSES[o.pose] : o.pose;
  ctx.save(); ctx.scale(o.flip, 1);
  // long hair behind everything
  if (has('heianHair')) { shp([[-90, -300], [-104, -230], [-112, -150], [-106, -80], [-116, -30], [-96, -6], [96, -6], [116, -30], [106, -80], [112, -150], [104, -230], [90, -300]], { fill: INK, lw: 4, seed: sd + 1, a: 1.6 }); }
  if (has('veil')) { shp([[-110, -330], [-130, -150], [-120, -10], [120, -10], [130, -150], [110, -330]], { fill: PAL.cream, lw: 4, seed: sd + 2 }); }
  // legs
  const hipY = -62 + bob * .3, wph = o.walk ? Math.sin(t * TAU * 2.2) * 18 * o.walk : 0;
  if (o.legs === 'sit') {
    crv([[-16, hipY], [-40, hipY + 6], [-46, hipY + 50]], { lw: 5, seed: sd + 3 }); crv([[16, hipY], [40, hipY + 6], [46, hipY + 50]], { lw: 5, seed: sd + 4 });
    ell(-52, hipY + 54, 17, 9, { fill: INK, lw: 3, seed: sd + 5 }); ell(52, hipY + 54, 17, 9, { fill: INK, lw: 3, seed: sd + 6 });
  } else if (!has('robe') && !has('kimono') && !has('gown')) {
    const fL = [-30 + wph, -9], fR = [30 - wph, -9 + (o.walk ? Math.max(0, -Math.sin(t * TAU * 2.2)) * -10 * o.walk : 0)];
    crv([[-15, hipY], [(-15 + fL[0]) / 2 - 3, (hipY + fL[1]) / 2], fL], { lw: 5, seed: sd + 3 }); crv([[15, hipY], [(15 + fR[0]) / 2 + 3, (hipY + fR[1]) / 2], fR], { lw: 5, seed: sd + 4 });
    ell(fL[0] - 8, fL[1] + 1, 18, 9.5, { fill: INK, lw: 3, seed: sd + 5, rot: -.12 }); ell(fR[0] + 8, fR[1] + 1, 18, 9.5, { fill: INK, lw: 3, seed: sd + 6, rot: .12 });
  }
  if (has('katana')) { ctx.save(); ctx.translate(0, -82 + bob * .5); ctx.rotate(.2); crv([[-130, 0], [40, 4]], { lw: 8, seed: sd + 35 }); crv([[40, 4], [96, 2]], { lw: 12, stroke: PAL.taupe, seed: sd + 36 }); crv([[40, 4], [96, 2]], { lw: 3, seed: sd + 38 }); ell(40, 4, 6, 14, { fill: PAL.yellow, lw: 3, seed: sd + 37 }); ctx.restore(); }
  // body
  ctx.save(); ctx.translate(0, bob * .5);
  if (has('robe')) { shp([[-36, -150], [36, -150], [92, -4], [-92, -4]], { fill: PAL.red, lw: 5, seed: sd + 7, off: [3, 3] }); crv([[-30, -140], [-62, -4]], { lw: 3, stroke: PAL.yellow, seed: sd + 8 }); crv([[30, -140], [62, -4]], { lw: 3, stroke: PAL.yellow, seed: sd + 9 }); }
  else if (has('kimono')) { shp([[-40, -150], [40, -150], [58, -4], [-58, -4]], { fill: o.kimonoCol || PAL.taupe, lw: 5, seed: sd + 7, off: [3, 3] }); box(-46, -110, 92, 26, { fill: PAL.yellow, lw: 4, seed: sd + 10 }); crv([[-6, -150], [10, -112]], { lw: 4, seed: sd + 11 }); crv([[6, -150], [-10, -112]], { lw: 4, seed: sd + 12 }); }
  else if (has('gown')) { shp([[-34, -150], [34, -150], [44, -104], [96, -4], [-96, -4], [-44, -104]], { fill: o.gownCol || PAL.red, lw: 5, seed: sd + 7, off: [3, 3] }); for (let k = -2; k <= 2; k++) crv([[k * 12, -100], [k * 30, -10]], { lw: 2.5, seed: sd + 20 + k, stroke: 'rgba(30,30,30,.5)' }); }
  else ell(0, -104, 40, 50, { fill: o.skin, lw: 5, seed: sd + 7 });
  if (has('toga')) { shp([[-40, -138], [-14, -150], [42, -60], [30, -56], [-38, -88]], { fill: PAL.white, lw: 4, seed: sd + 13 }); crv([[-22, -124], [22, -70]], { lw: 2.5, seed: sd + 14, stroke: 'rgba(30,30,30,.55)' }); }
  if (has('kamishimo')) { shp([[-36, -150], [-86, -160], [-74, -128], [-30, -126]], { fill: PAL.taupe, lw: 4, seed: sd + 15 }); shp([[36, -150], [86, -160], [74, -128], [30, -126]], { fill: PAL.taupe, lw: 4, seed: sd + 16 }); shp([[-38, -126], [38, -126], [46, -60], [-46, -60]], { fill: PAL.taupe, lw: 4, seed: sd + 17 }); }
  if (has('labcoat')) { shp([[-40, -146], [40, -146], [50, -60], [-50, -60]], { fill: PAL.white, lw: 4, seed: sd + 18 }); crv([[0, -146], [0, -62]], { lw: 3, seed: sd + 19 }); }
  if (has('suit')) { shp([[-40, -146], [40, -146], [46, -64], [-46, -64]], { fill: INK, lw: 4, seed: sd + 18 }); shp([[-10, -146], [10, -146], [0, -112]], { fill: PAL.white, lw: 3, seed: sd + 19 }); }
  ctx.restore();
  if (o.front) { ctx.save(); ctx.translate(0, bob * .5); o.front(t); ctx.restore(); }
  // arms
  const shY = -132 + bob * .5, side = (k) => k === 'L' ? -1 : 1;
  for (const k of ['L', 'R']) {
    const sx = side(k) * 32, tgt = pose[k]; const hx = sx + tgt[0] * (k === 'L' ? 1 : 1) - (k === 'L' ? 0 : 0), hy = shY + tgt[1];
    const r = ik(sx, shY, hx, hy, 54, 52, (pose.bend ? -1 : 1) * side(k) * (tgt[1] < -20 ? 1 : 1));
    crv([[sx, shY], r.e, r.h], { lw: 5, seed: sd + 30 + (k === 'L' ? 0 : 1), a: 1 });
    const held = k === 'R' ? o.hold : o.holdL; if (held) { ctx.save(); ctx.translate(r.h[0], r.h[1]); if (k === 'L') ctx.scale(-1, 1); held(t); ctx.restore(); }
    circ(r.h[0], r.h[1], 13, { fill: o.skin, lw: 4, seed: sd + 32 + (k === 'L' ? 0 : 1) });
    if (o.pose === 'thumb' && k === 'R') crv([[r.h[0] - 2, r.h[1] - 10], [r.h[0] - 4, r.h[1] - 30]], { lw: 6, seed: sd + 36 });
    if ((o.pose === 'point' && k === 'R') || (o.pose === 'pointL' && k === 'L') || (o.pose === 'pointUp' && k === 'R')) { const a = Math.atan2(r.h[1] - r.e[1], r.h[0] - r.e[0]); crv([[r.h[0] + Math.cos(a) * 8, r.h[1] + Math.sin(a) * 8], [r.h[0] + Math.cos(a) * 26, r.h[1] + Math.sin(a) * 26]], { lw: 5, seed: sd + 34 }); }
  }
  // scarf / collars
  ctx.save(); ctx.translate(0, bob * .6);
  if (has('ruff')) { const pts = []; for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, rr = i % 2 ? 60 : 72; pts.push([Math.cos(a) * rr * 1.05, -150 + Math.sin(a) * rr * .42]); } shp(pts, { fill: PAL.white, lw: 4, seed: sd + 40 }); }
  else if (o.scarf && o.hero && !has('kimono') && !has('robe')) {
    shp([[-50, -164], [-20, -150], [20, -150], [50, -164], [54, -146], [24, -130], [-24, -130], [-54, -146]], { fill: PAL.yellow, lw: 4.5, seed: sd + 41, off: [2, 3] });
    if (!o.front) { shp([[-36, -140], [-20, -138], [-14, -92], [-34, -94]], { fill: PAL.yellow, lw: 4, seed: sd + 42, off: [2, 3] });
    crv([[-30, -94], [-31, -84]], { lw: 3, seed: sd + 43 }); crv([[-22, -93], [-21, -84]], { lw: 3, seed: sd + 44 }); }
  }
  ctx.restore();
  // head
  ctx.save(); ctx.translate(0, -250 + bob); ctx.rotate(o.tilt);
  if (has('heianHair')) { shp([[-96, -40], [-70, -92], [0, -104], [70, -92], [96, -40], [100, 40], [80, 30], [70, -40], [0, -70], [-70, -40], [-80, 30], [-100, 40]], { fill: INK, lw: 4, seed: sd + 50 }); }
  circ(0, 0, 100, { fill: o.skin, lw: 5.5, seed: sd + 51 });
  if (has('heianHair')) { shp([[-98, -30], [-60, -88], [0, -102], [60, -88], [98, -30], [84, -44], [30, -70], [0, -60], [-30, -70], [-84, -44]], { fill: INK, lw: 3, seed: sd + 52 }); }
  if (has('redhair')) { const pts = []; for (let i = 0; i <= 16; i++) { const a = Math.PI + i / 16 * Math.PI, rr = i % 2 ? 100 : 122; pts.push([Math.cos(a) * rr, Math.sin(a) * rr * .92 + 6]); } pts.push([86, -10], [60, -66], [0, -80], [-60, -66], [-86, -10]); shp(pts, { fill: '#C2603B', lw: 4, seed: sd + 53 }); }
  if (has('topknot')) { shp([[-100, 6], [-96, -40], [-70, -70], [-44, -80], [-40, -50], [-80, -20], [-84, 20]], { fill: INK, lw: 3.5, seed: sd + 54 }); shp([[100, 6], [96, -40], [70, -70], [44, -80], [40, -50], [80, -20], [84, 20]], { fill: INK, lw: 3.5, seed: sd + 55 }); shp([[-14, -96], [-10, -128], [26, -138], [30, -124], [6, -118], [12, -96]], { fill: INK, lw: 3.5, seed: sd + 56 }); }
  if (has('edoHair')) { shp([[-104, 0], [-112, -60], [-70, -100], [70, -100], [112, -60], [104, 0], [86, -30], [40, -64], [-40, -64], [-86, -30]], { fill: INK, lw: 4, seed: sd + 57 }); ell(0, -122, 70, 46, { fill: INK, lw: 4, seed: sd + 58 }); box(-56, -100, 112, 18, { r: 8, fill: PAL.yellow, lw: 3.5, seed: sd + 59 }); crv([[60, -134], [110, -160]], { lw: 5, seed: sd + 60 }); circ(116, -164, 9, { fill: PAL.red, lw: 3, seed: sd + 61 }); }
  if (has('empressHair')) { shp([[-104, 10], [-112, -60], [-60, -110], [60, -110], [112, -60], [104, 10], [86, -36], [0, -70], [-86, -36]], { fill: INK, lw: 4, seed: sd + 62 }); shp([[-30, -104], [-20, -150], [0, -128], [20, -150], [30, -104]], { fill: PAL.yellow, lw: 3.5, seed: sd + 63 }); }
  // face
  face(t, o, sd);
  // hair tufts + hairclip (hero identity)
  const coverTop = has('conical') || has('topknot') || has('edoHair') || has('heianHair') || has('tophat') || has('empressHair') || has('redhair') || has('helmet');
  if (o.hero && !coverTop) { crv([[-22, -96], [-28, -116], [-38, -128]], { lw: 5, seed: sd + 70 }); crv([[-2, -99], [-1, -122], [4, -138]], { lw: 5, seed: sd + 71 }); crv([[18, -96], [26, -114], [36, -124]], { lw: 5, seed: sd + 72 }); }
  if (has('laurel')) { for (let k = 0; k < 7; k++) { const a = Math.PI * (1.08 + k * .12); const x = Math.cos(a) * 100, y = Math.sin(a) * 100; ell(x, y, 18, 9, { fill: PAL.ochre, lw: 3, seed: sd + 80 + k, rot: a + 1.9 }); ell(-x, y, 18, 9, { fill: PAL.ochre, lw: 3, seed: sd + 90 + k, rot: -a - 1.9 + Math.PI }); } }
  if (has('crown')) { shp([[-46, -86], [-52, -132], [-26, -108], [0, -140], [26, -108], [52, -132], [46, -86]], { fill: PAL.yellow, lw: 4, seed: sd + 100 }); circ(0, -110, 6, { fill: PAL.red, lw: 2.5, seed: sd + 101 }); }
  if (has('tophat')) { box(-58, -148, 116, 62, { fill: INK, lw: 4, seed: sd + 102 }); box(-86, -96, 172, 14, { r: 6, fill: INK, lw: 4, seed: sd + 103 }); box(-58, -108, 116, 10, { fill: PAL.red, lw: 3, seed: sd + 104 }); }
  if (has('conical')) { shp([[-150, -44], [0, -150], [150, -44], [0, -30]], { fill: PAL.sand, lw: 5, seed: sd + 105, off: [3, 3] }); for (let k = -2; k <= 2; k++) crv([[0, -146], [k * 52, -40]], { lw: 2.5, seed: sd + 106 + k, stroke: 'rgba(30,30,30,.45)' }); }
  if (has('helmet')) { shp([[-108, -10], [-100, -80], [0, -112], [100, -80], [108, -10], [70, -30], [-70, -30]], { fill: INK, lw: 4, seed: sd + 107 }); shp([[-10, -104], [-60, -170], [-40, -100]], { fill: PAL.yellow, lw: 4, seed: sd + 108 }); shp([[10, -104], [60, -170], [40, -100]], { fill: PAL.yellow, lw: 4, seed: sd + 109 }); }
  if (has('sunglasses')) { box(-62, -46, 56, 34, { r: 12, fill: INK, lw: 4, seed: sd + 110 }); box(6, -46, 56, 34, { r: 12, fill: INK, lw: 4, seed: sd + 111 }); ln(-6, -34, 6, -34, { lw: 4, seed: sd + 112 }); crv([[-50, -38], [-40, -40]], { lw: 3, stroke: 'rgba(255,255,255,.7)', seed: sd + 113 }); }
  if (has('monocle')) { circ(34, -12, 30, { lw: 4, seed: sd + 114 }); crv([[60, 4], [72, 60], [64, 120]], { lw: 2.5, seed: sd + 115 }); }
  if (has('mustache')) { shp([[0, 34], [-20, 26], [-52, 38], [-64, 30], [-40, 50], [-8, 46], [0, 40], [8, 46], [40, 50], [64, 30], [52, 38], [20, 26]], { fill: INK, lw: 3, seed: sd + 116 }); }
  if (has('headmirror')) { crv([[-96, -40], [0, -78], [96, -40]], { lw: 6, seed: sd + 117 }); circ(-20, -80, 24, { fill: PAL.glass, lw: 4, seed: sd + 118 }); circ(-20, -80, 8, { fill: PAL.ink, lw: 2, seed: sd + 119 }); }
  if (has('glasses')) { circ(-30, -10, 22, { lw: 4, seed: sd + 121, fill: 'rgba(220,235,234,.35)' }); circ(30, -10, 22, { lw: 4, seed: sd + 122, fill: 'rgba(220,235,234,.35)' }); ln(-8, -12, 8, -12, { lw: 4, seed: sd + 123 }); }
  if (has('beard')) { shp([[-70, 40], [-50, 92], [0, 112], [50, 92], [70, 40], [40, 70], [-40, 70]], { fill: o.hairCol || INK, lw: 3, seed: sd + 120 }); }
  if (o.hero) flower(-70, -72, 1, sd + 130, has('conical') ? 0.95 : 1);
  ctx.restore();
  // fx
  const fx = o.fx || [];
  if (fx.includes('sparks')) sparks(104, -360 + bob, 1.2, PAL.yellow, sd + 140);
  if (fx.includes('sparksL')) sparks(-104, -360 + bob, 1.2, PAL.yellow, sd + 141, -1);
  if (fx.includes('sweat')) sweat(96, -320 + bob, 1.3);
  if (fx.includes('q')) qmark(112, -390 + bob, 84);
  if (fx.includes('excl')) ht('!', 116, -392 + bob, 96, { col: PAL.yellow, outline: 9 });
  ctx.restore();
}
function flower(x, y, s, seed, a = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-.2);
  for (let k = 0; k < 5; k++) { const ang = -Math.PI / 2 + k * TAU / 5; circ(Math.cos(ang) * 22, Math.sin(ang) * 22, 19, { fill: PAL.yellow, lw: 4, seed: seed + k, a: .9 }); }
  circ(0, 0, 17, { fill: PAL.yellow2, lw: 4, seed: seed + 6, a: .8 });
  ht('?', 1, 2, 30, { font: F.hand, col: INK }); ctx.restore();
}
function face(t, o, sd) {
  const blink = o.blink && ((t + o.seed * .73) % 3.4) < .11;
  const eyes = blink && o.eyes === 'open' ? 'blink' : o.eyes;
  const lx = clamp(o.look[0], -1, 1), ly = clamp(o.look[1], -1, 1);
  if (o.hero) {
    for (const s of [-1, 1]) {
      const ex = s * 34, ey = -14;
      if (eyes === 'open' || eyes === 'wide') {
        const rx = eyes === 'wide' ? 30 : 27, ry = eyes === 'wide' ? 36 : 31;
        ell(ex, ey, rx, ry, { fill: PAL.white, lw: 4.5, seed: sd + 200 + s, a: .9, over: .12 });
        const pr = eyes === 'wide' ? 9.5 : 12.5; const px = ex + lx * (rx - pr - 3), py = ey + ly * (ry - pr - 4);
        ctx.beginPath(); ctx.arc(px, py, pr, 0, TAU); ctx.fillStyle = INK; ctx.fill();
        ctx.beginPath(); ctx.arc(px - pr * .35, py - pr * .4, pr * .32, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill();
      } else if (eyes === 'happy') { crv(arcPts(ex, ey + 8, 18, 16, Math.PI * 1.1, Math.PI * 1.9), { lw: 5, seed: sd + 202 + s }); }
      else if (eyes === 'heart') { ctx.save(); ctx.translate(ex, ey); const hs = 1 + .12 * Math.sin(t * 10); ctx.scale(hs * 1.5, hs * 1.5); shp([[0, 12], [-16, -2], [-14, -14], [-6, -17], [0, -10], [6, -17], [14, -14], [16, -2]], { fill: '#E9737B', lw: 3, seed: sd + 208 + s, a: .5 }); ctx.restore(); }
      else if (eyes === 'blink' || eyes === 'closed') { crv(arcPts(ex, ey - 6, 18, 12, Math.PI * .15, Math.PI * .85), { lw: 5, seed: sd + 204 + s }); }
      else if (eyes === 'squint') { ell(ex, ey, 27, 31, { fill: PAL.white, lw: 4.5, seed: sd + 200 + s, a: .9 }); ctx.save(); ctx.beginPath(); ctx.ellipse(ex, ey, 26, 30, 0, 0, TAU); ctx.clip(); ctx.fillStyle = o.skin; ctx.fillRect(ex - 30, ey - 34, 60, 30); ctx.restore(); ln(ex - 26, ey - 4, ex + 26, ey - 4, { lw: 5, seed: sd + 206 + s }); ctx.beginPath(); ctx.arc(ex + lx * 10, ey + 8, 10, 0, TAU); ctx.fillStyle = INK; ctx.fill(); }
    }
  } else {
    for (const s of [-1, 1]) {
      const ex = s * 30 + lx * 8, ey = -10 + ly * 8;
      if (eyes === 'happy') crv(arcPts(ex, ey + 6, 12, 10, Math.PI * 1.1, Math.PI * 1.9), { lw: 5, seed: sd + 210 + s });
      else if (eyes === 'blink' || eyes === 'closed') crv([[ex - 11, ey], [ex + 11, ey]], { lw: 5, seed: sd + 212 + s });
      else { ctx.beginPath(); ctx.ellipse(ex, ey, eyes === 'wide' ? 12 : 9, eyes === 'wide' ? 14 : 11, 0, 0, TAU); ctx.fillStyle = INK; ctx.fill(); }
    }
  }
  // brows
  const b = o.brows; const by = o.hero ? -60 : -40;
  if (b === 'up') { crv(arcPts(-34, by - 6, 24, 10, Math.PI * 1.15, Math.PI * 1.85), { lw: 5, seed: sd + 220 }); crv(arcPts(34, by - 6, 24, 10, Math.PI * 1.15, Math.PI * 1.85), { lw: 5, seed: sd + 221 }); }
  else if (b === 'worried') { ln(-56, by + 4, -16, by - 8, { lw: 5, seed: sd + 222 }); ln(16, by - 8, 56, by + 4, { lw: 5, seed: sd + 223 }); }
  else if (b === 'angry') { ln(-56, by - 8, -16, by + 6, { lw: 6, seed: sd + 224 }); ln(16, by + 6, 56, by - 8, { lw: 6, seed: sd + 225 }); }
  else if (b === 'skeptic') { ln(-54, by, -16, by, { lw: 5, seed: sd + 226 }); crv(arcPts(34, by - 10, 22, 10, Math.PI * 1.15, Math.PI * 1.85), { lw: 5, seed: sd + 227 }); }
  // mouth
  mouth(t, o, sd);
  if (o.blush) { ell(-62, 24, 16, 9, { fill: 'rgba(200,85,61,.35)', stroke: false }); ell(62, 24, 16, 9, { fill: 'rgba(200,85,61,.35)', stroke: false }); }
}
function mouth(t, o, sd) {
  const m = o.mouth, my = o.hero ? 46 : 40;
  if (m === 'smile') {
    const pts = [[-32, my - 8], [0, my - 5], [32, my - 8], [26, my + 12], [0, my + 26], [-26, my + 12]];
    ctx.save(); trace(pts, true); ctx.fillStyle = INK; ctx.fill(); ctx.clip(); ctx.beginPath(); ctx.ellipse(4, my + 24, 17, 11, 0, 0, TAU); ctx.fillStyle = PAL.orange; ctx.fill(); ctx.restore();
    shp(pts, { lw: 4.5, seed: sd + 300, a: .8 });
  } else if (m === 'grin' || m === 'grit') {
    const tc = o.teeth || PAL.white, dark = tc === INK;
    const top = m === 'grit' ? my - 6 : my - 10, bot = m === 'grit' ? my + 22 : my + 34, w = m === 'grit' ? 40 : 44;
    const pts = [[-w, top], [-w * .5, top + 3], [0, top + 4], [w * .5, top + 3], [w, top], [w * .7, (top + bot) / 2 + 2], [0, bot], [-w * .7, (top + bot) / 2 + 2]];
    ctx.save(); trace(pts, true); ctx.fillStyle = tc; ctx.fill(); ctx.clip();
    const mid = top + (bot - top) * .56;
    inkStyle(2.2, dark ? 'rgba(255,255,255,.22)' : 'rgba(30,30,30,.55)');
    ctx.beginPath(); ctx.moveTo(-w, mid - 5); ctx.quadraticCurveTo(0, mid + 5, w, mid - 5); ctx.stroke();
    for (const k of [-1.5, -.5, .5, 1.5]) { ctx.beginPath(); ctx.moveTo(k * 17, top + 2); ctx.lineTo(k * 17 * .98, mid - 1 + Math.abs(k) * -1.5); ctx.stroke(); }
    if (dark && o.gloss) { inkStyle(3.4, 'rgba(255,255,255,.85)'); ctx.beginPath(); ctx.moveTo(-30, top + 8); ctx.lineTo(-21, top + 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(3, top + 9); ctx.lineTo(13, top + 8); ctx.stroke(); }
    if (!dark && o.gloss && tc === PAL.white) { inkStyle(2.6, 'rgba(255,255,255,1)'); }
    ctx.restore(); shp(pts, { lw: 4.5, seed: sd + 301, a: .8 });
  } else if (m === 'o') { ell(0, my + 6, 13, 16, { fill: INK, lw: 4, seed: sd + 302 }); }
  else if (m === 'O') { ell(0, my + 8, 20, 26, { fill: INK, lw: 4, seed: sd + 302 }); ctx.save(); ctx.beginPath(); ctx.ellipse(0, my + 8, 19, 25, 0, 0, TAU); ctx.clip(); ctx.beginPath(); ctx.ellipse(2, my + 30, 14, 9, 0, 0, TAU); ctx.fillStyle = PAL.orange; ctx.fill(); ctx.restore(); }
  else if (m === 'flat') ln(-22, my + 4, 22, my + 4, { lw: 5, seed: sd + 303 });
  else if (m === 'wavy') crv([[-30, my + 6], [-15, my], [0, my + 8], [15, my], [30, my + 6]], { lw: 5, seed: sd + 304 });
  else if (m === 'frown') crv(arcPts(0, my + 22, 26, 16, Math.PI * 1.15, Math.PI * 1.85), { lw: 5, seed: sd + 305 });
  else if (m === 'smirk') crv([[-24, my + 4], [4, my + 8], [26, my - 6]], { lw: 5, seed: sd + 306 });
  else if (m === 'closed') crv(arcPts(0, my - 6, 26, 18, Math.PI * .15, Math.PI * .85), { lw: 5, seed: sd + 307 });
}

// ---------------------------------------------------------------- props
// Big lips with a row of teeth (billboards, close-ups). Origin at mouth centre.
function bigSmile(w, teeth = PAL.white, o = {}) {
  const h = w * .42, sd = o.seed || 400;
  const outer = [[-w / 2, 0], [-w * .3, -h * .55], [-w * .1, -h * .5], [0, -h * .42], [w * .1, -h * .5], [w * .3, -h * .55], [w / 2, 0], [w * .3, h * .55], [0, h * .62], [-w * .3, h * .55]];
  shp(outer, { fill: o.lip || PAL.lips, lw: 6, seed: sd, off: [3, 4] });
  const inner = [[-w * .42, 0], [-w * .2, -h * .2], [0, -h * .16], [w * .2, -h * .2], [w * .42, 0], [w * .2, h * .3], [0, h * .34], [-w * .2, h * .3]];
  ctx.save(); trace(inner, true); ctx.fillStyle = teeth; ctx.fill(); ctx.clip(); const dark = teeth === INK;
  inkStyle(3, dark ? 'rgba(255,255,255,.22)' : 'rgba(30,30,30,.5)');
  ctx.beginPath(); ctx.moveTo(-w * .45, h * .06); ctx.quadraticCurveTo(0, h * .14, w * .45, h * .06); ctx.stroke();
  for (let k = -3; k <= 3; k++) { if (!k) continue; ctx.beginPath(); ctx.moveTo(k * w * .095, -h * .3); ctx.lineTo(k * w * .093, h * .07 + Math.abs(k) * -h * .01); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(0, -h * .3); ctx.lineTo(0, h * .09); ctx.stroke();
  if (dark) { inkStyle(5, 'rgba(255,255,255,.8)'); ctx.beginPath(); ctx.moveTo(-w * .26, -h * .08); ctx.lineTo(-w * .17, -h * .1); ctx.stroke(); ctx.beginPath(); ctx.moveTo(w * .04, -h * .09); ctx.lineTo(w * .14, -h * .1); ctx.stroke(); }
  ctx.restore(); shp(inner, { lw: 5, seed: sd + 1 });
}
// Tooth cross-section (scientific diagram). Origin at the centre of the crown top area; size ~ 300 tall at s=1.
function toothShape(s = 1) {
  const p = [[-120, -60], [-128, -120], [-96, -150], [-50, -146], [0, -128], [50, -146], [96, -150], [128, -120], [120, -60], [100, 10], [80, 120], [62, 190], [40, 196], [24, 120], [0, 80], [-24, 120], [-40, 196], [-62, 190], [-80, 120], [-100, 10]];
  return p.map(([x, y]) => [x * s, y * s]);
}
function insetPts(pts, k, cx = 0, cy = 0) { return pts.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k]); }
function skull(s = 1, teeth = INK, seed = 500) {
  ctx.save(); ctx.scale(s, s);
  shp([[-90, 20], [-100, -50], [-70, -110], [0, -130], [70, -110], [100, -50], [90, 20], [60, 40], [56, 80], [-56, 80], [-60, 40]], { fill: '#F3EBD7', lw: 5, seed });
  ell(-38, -24, 26, 28, { fill: INK, lw: 3, seed: seed + 1 }); ell(38, -24, 26, 28, { fill: INK, lw: 3, seed: seed + 2 });
  shp([[0, 6], [-12, 30], [12, 30]], { fill: INK, lw: 3, seed: seed + 3 });
  box(-46, 46, 92, 30, { r: 8, fill: teeth, lw: 4, seed: seed + 4 }); for (let k = -2; k <= 2; k++) ln(k * 15 + 7, 46, k * 15 + 7, 76, { lw: 2.5, stroke: teeth === INK ? 'rgba(255,255,255,.35)' : INK, seed: seed + 5 + k, a: .3 });
  if (teeth === INK) { inkStyle(3, 'rgba(255,255,255,.75)'); ctx.beginPath(); ctx.moveTo(-34, 54); ctx.lineTo(-24, 54); ctx.stroke(); }
  ctx.restore();
}
function magnifier(s = 1, seed = 520) { ctx.save(); ctx.scale(s, s); circ(0, 0, 70, { fill: 'rgba(220,235,234,.35)', lw: 9, seed }); ln(50, 50, 120, 120, { lw: 18, seed: seed + 1 }); crv(arcPts(0, 0, 50, 50, 3.6, 4.4), { lw: 5, stroke: 'rgba(255,255,255,.9)', seed: seed + 2 }); ctx.restore(); }
function cup(s = 1, liquid = PAL.yellow, seed = 540) { ctx.save(); ctx.scale(s, s); shp([[-46, -60], [46, -60], [34, 20], [10, 30], [10, 60], [36, 70], [-36, 70], [-10, 60], [-10, 30], [-34, 20]], { fill: PAL.ochre, lw: 5, seed }); shp([[-42, -50], [42, -50], [36, -14], [-36, -14]], { fill: liquid, lw: 3, seed: seed + 1, a: .6 }); ctx.restore(); }
function spray(s = 1, seed = 560) { ctx.save(); ctx.scale(s, s); box(-40, -40, 80, 130, { r: 18, fill: '#BFD9DE', lw: 5, seed }); box(-24, -86, 48, 46, { fill: PAL.white, lw: 5, seed: seed + 1 }); shp([[24, -84], [70, -74], [70, -60], [24, -56]], { fill: PAL.white, lw: 4, seed: seed + 2 }); crv([[-24, -60], [-56, -40], [-50, 0]], { lw: 5, seed: seed + 3 }); box(-26, 10, 52, 40, { fill: PAL.white, lw: 3.5, seed: seed + 4 }); ctx.restore(); }
function column(h = 420, seed = 580) { box(-40, -h, 80, h, { fill: PAL.cream, lw: 5, seed }); box(-58, -h - 24, 116, 26, { fill: PAL.cream, lw: 5, seed: seed + 1 }); box(-58, -10, 116, 18, { fill: PAL.cream, lw: 5, seed: seed + 2 }); for (let k = -1; k <= 1; k++) ln(k * 18, -h + 6, k * 18, -16, { lw: 3, seed: seed + 3 + k, stroke: 'rgba(30,30,30,.55)' }); }
function dog(s = 1, teeth = PAL.white, seed = 600) {
  ctx.save(); ctx.scale(s, s);
  ell(0, 0, 90, 52, { fill: PAL.sand, lw: 5, seed });                                      // body
  [[-56, 40], [-26, 46], [30, 46], [60, 40]].forEach(([x, y], k) => ln(x, y, x + (k % 2 ? 4 : -4), y + 58, { lw: 6, seed: seed + 1 + k }));
  crv([[86, -16], [118, -50], [112, -72]], { lw: 6, seed: seed + 6 });                       // tail
  circ(-96, -60, 56, { fill: PAL.sand, lw: 5, seed: seed + 7 });                              // head
  shp([[-130, -104], [-150, -60], [-126, -70]], { fill: PAL.taupe, lw: 4, seed: seed + 8 }); shp([[-66, -108], [-40, -66], [-64, -76]], { fill: PAL.taupe, lw: 4, seed: seed + 9 });
  ctx.beginPath(); ctx.arc(-112, -72, 7, 0, TAU); ctx.arc(-78, -72, 7, 0, TAU); ctx.fillStyle = INK; ctx.fill();
  ell(-96, -48, 12, 9, { fill: INK, lw: 3, seed: seed + 10 });
  const pts = [[-128, -30], [-64, -30], [-74, -6], [-118, -6]]; ctx.save(); trace(pts, true); ctx.fillStyle = teeth; ctx.fill(); ctx.clip(); inkStyle(2.5, 'rgba(30,30,30,.7)'); for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(-120 + k * 12, -32); ctx.lineTo(-120 + k * 12, -4); ctx.stroke(); } ctx.restore(); shp(pts, { lw: 4, seed: seed + 11 });
  ctx.restore();
}
function ghost(t, s = 1, teeth = PAL.white, seed = 620) {
  ctx.save(); ctx.scale(s, s); ctx.translate(0, Math.sin(t * 3) * 8);
  const pts = [[-80, 60], [-84, -40], [-50, -110], [0, -126], [50, -110], [84, -40], [80, 60], [56, 86], [40, 64], [20, 90], [0, 66], [-20, 90], [-40, 64], [-56, 86]];
  shp(pts, { fill: '#FBFAF6', lw: 5, seed });
  ell(-30, -50, 13, 18, { fill: INK, lw: 2, seed: seed + 1 }); ell(30, -50, 13, 18, { fill: INK, lw: 2, seed: seed + 2 });
  const mp = [[-40, -8], [40, -8], [30, 18], [-30, 18]]; ctx.save(); trace(mp, true); ctx.fillStyle = teeth; ctx.fill(); ctx.clip(); inkStyle(2.5, 'rgba(30,30,30,.7)'); for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(k * 14, -8); ctx.lineTo(k * 14, 20); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(-40, 5); ctx.lineTo(40, 5); ctx.stroke(); ctx.restore(); shp(mp, { lw: 4, seed: seed + 3 });
  ctx.restore();
}
function castle(s = 1, seed = 640) {
  ctx.save(); ctx.scale(s, s);
  box(-170, -40, 340, 60, { fill: PAL.taupe, lw: 5, seed });                                         // stone base
  const tier = (w, y, h, k) => { box(-w / 2, y - h, w, h, { fill: PAL.cream, lw: 5, seed: seed + k }); shp([[-w / 2 - 40, y - h], [w / 2 + 40, y - h], [w / 2 - 10, y - h - 46], [-w / 2 + 10, y - h - 46]], { fill: INK, lw: 4, seed: seed + k + 10 }); for (let j = -1; j <= 1; j++) box(j * w * .28 - 10, y - h + 18, 20, 26, { fill: INK, lw: 2.5, seed: seed + k + 20 + j }); };
  tier(260, -40, 70, 1); tier(190, -156, 64, 2); tier(120, -266, 58, 3);
  shp([[-30, -370], [0, -400], [30, -370]], { fill: INK, lw: 4, seed: seed + 4 });
  ctx.restore();
}
function tree(s = 1, col = PAL.yellow, seed = 660) { ctx.save(); ctx.scale(s, s); ln(0, 0, 0, -120, { lw: 8, seed }); crv([[0, -70], [-30, -100]], { lw: 5, seed: seed + 1 }); wash(0, -150, 80, 70, col, seed % 5, .95); circ(-30, -150, 40, { stroke: false, fill: col, falpha: .5 }); ctx.restore(); }
function pot(s = 1, liquid = '#7A5A3A', seed = 680, label) {
  ctx.save(); ctx.scale(s, s);
  shp([[-90, -70], [90, -70], [100, 20], [70, 80], [-70, 80], [-100, 20]], { fill: PAL.taupe, lw: 5, seed, off: [3, 3] });
  ell(0, -70, 90, 20, { fill: liquid, lw: 5, seed: seed + 1 });
  if (label) ht(label, 0, 14, 40, { font: F.hand, col: INK });
  ctx.restore();
}
function nail(len = 90, seed = 700) { ln(0, 0, len, 0, { lw: 8, seed, stroke: '#8A5A3A' }); ln(0, -12, 0, 12, { lw: 9, seed: seed + 1, stroke: '#8A5A3A' }); }
function bottle(s = 1, col = PAL.sage, label = '', seed = 720) { ctx.save(); ctx.scale(s, s); shp([[-34, -40], [-14, -70], [-14, -100], [14, -100], [14, -70], [34, -40], [40, 60], [-40, 60]], { fill: col, lw: 5, seed }); box(-16, -116, 32, 18, { fill: PAL.taupe, lw: 4, seed: seed + 1 }); if (label) { box(-30, -6, 60, 40, { fill: PAL.cream, lw: 3.5, seed: seed + 2 }); ht(label, 0, 15, 26, { font: F.lab }); } ctx.restore(); }
function gallnut(s = 1, seed = 740) { ctx.save(); ctx.scale(s, s); const pts = []; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, r = 30 + (i % 3 === 0 ? 9 : 0) + Math.sin(i * 2.3) * 4; pts.push([Math.cos(a) * r, Math.sin(a) * r]); } shp(pts, { fill: '#B08A5A', lw: 4, seed }); ctx.restore(); }
function brush(len = 160, seed = 760) { ln(0, 0, len, 0, { lw: 10, seed, stroke: PAL.ochre }); ln(0, 0, len, 0, { lw: 3, seed: seed + 1 }); shp([[len, -12], [len + 40, -6], [len + 56, 0], [len + 40, 6], [len, 12]], { fill: INK, lw: 3, seed: seed + 2 }); }
function germ(t, s = 1, seed = 780, mood = 'angry') {
  ctx.save(); ctx.scale(s, s); const w = Math.sin(t * 9 + seed) * .08; ctx.rotate(w);
  const pts = []; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, r = 40 + Math.sin(i * 3 + t * 6 + seed) * 5; pts.push([Math.cos(a) * r, Math.sin(a) * r]); }
  shp(pts, { fill: '#B7C58A', lw: 4.5, seed }); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + .3; crv([[Math.cos(a) * 42, Math.sin(a) * 42], [Math.cos(a) * 58, Math.sin(a) * 58]], { lw: 4, seed: seed + 1 + k }); }
  if (mood === 'angry') { ln(-24, -16, -6, -8, { lw: 5, seed: seed + 9 }); ln(24, -16, 6, -8, { lw: 5, seed: seed + 10 }); }
  ctx.beginPath(); ctx.arc(-14, 0, 6, 0, TAU); ctx.arc(14, 0, 6, 0, TAU); ctx.fillStyle = INK; ctx.fill();
  if (mood === 'dizzy') { crv([[-10, 20], [0, 14], [10, 20]], { lw: 4, seed: seed + 11 }); } else crv([[-12, 22], [0, 16], [12, 22]], { lw: 4, seed: seed + 11 });
  ctx.restore();
}
function drop(s = 1, col = '#A9CFE0', seed = 800) { ctx.save(); ctx.scale(s, s); shp([[0, -30], [16, -4], [18, 10], [10, 22], [0, 25], [-10, 22], [-18, 10], [-16, -4]], { fill: col, lw: 4, seed }); crv([[-8, 4], [-6, 14]], { lw: 3, stroke: 'rgba(255,255,255,.9)', seed: seed + 1 }); ctx.restore(); }
function shield(s = 1, col = PAL.yellow, seed = 820) { ctx.save(); ctx.scale(s, s); shp([[0, -90], [70, -70], [66, 10], [0, 90], [-66, 10], [-70, -70]], { fill: col, lw: 6, seed, off: [3, 4] }); crv([[-30, -6], [-6, 22], [36, -34]], { lw: 10, seed: seed + 1 }); ctx.restore(); }
function sugarLoaf(s = 1, seed = 840) { ctx.save(); ctx.scale(s, s); shp([[0, -150], [60, 40], [56, 54], [-56, 54], [-60, 40]], { fill: PAL.white, lw: 5, seed }); box(-62, 30, 124, 28, { fill: '#5E7FA8', lw: 4, seed: seed + 1 }); for (let k = 0; k < 6; k++) ln(-30 + k * 12, -60 + k * 14, -24 + k * 12, -56 + k * 14, { lw: 2, stroke: 'rgba(30,30,30,.35)', seed: seed + 2 + k }); ctx.restore(); }
function tag(label, s = 1, seed = 860, col = PAL.yellow) { ctx.save(); ctx.scale(s, s); ctx.font = `400 40px ${F.hand}`; const w = ctx.measureText(label).width + 50; shp([[-24, -30], [w - 24, -30], [w - 24, 30], [-24, 30], [-50, 0]], { fill: col, lw: 4.5, seed }); circ(-30, 0, 6, { fill: PAL.paper, lw: 3, seed: seed + 1 }); ht(label, w / 2 - 22, 2, 40); ctx.restore(); }
function scroll(w, h, s = 1, seed = 880, p = 1) { ctx.save(); ctx.scale(s, s); const hh = h * p; box(-w / 2, -h / 2, w, hh, { fill: '#F4E9CC', lw: 5, seed }); box(-w / 2 - 14, -h / 2 - 16, w + 28, 26, { r: 12, fill: PAL.ochre, lw: 5, seed: seed + 1 }); box(-w / 2 - 14, -h / 2 + hh - 10, w + 28, 26, { r: 12, fill: PAL.ochre, lw: 5, seed: seed + 2 }); ctx.restore(); }
function ship(t, s = 1, seed = 900) {
  ctx.save(); ctx.scale(s, s); ctx.rotate(Math.sin(t * 2) * .03);
  shp([[-200, -10], [200, -10], [170, 60], [-180, 60]], { fill: INK, lw: 5, seed });
  box(-110, -70, 200, 60, { fill: PAL.cream, lw: 5, seed: seed + 1 }); for (let k = 0; k < 4; k++) circ(-80 + k * 46, -40, 10, { fill: PAL.glass, lw: 3, seed: seed + 2 + k });
  box(-10, -170, 46, 100, { fill: INK, lw: 4, seed: seed + 6 }); box(-14, -150, 54, 16, { fill: PAL.red, lw: 3, seed: seed + 7 });
  ln(-150, -10, -150, -200, { lw: 6, seed: seed + 8 }); ln(130, -10, 130, -180, { lw: 6, seed: seed + 9 });
  for (let k = 0; k < 4; k++) { const u = ((t * .5 + k * .25) % 1); circ(12 + u * 60, -190 - u * 110, 18 + u * 30, { fill: PAL.gray2, lw: 3.5, seed: seed + 10 + k, falpha: 1 - u * .6 }); }
  ctx.restore();
}
function waves(t, w, y, seed = 920, col = '#9FB8BE') { for (let r = 0; r < 2; r++) { const pts = []; for (let x = -w / 2; x <= w / 2; x += 30) pts.push([x, y + r * 34 + Math.sin(x / 40 + t * 3 + r) * 9]); crv(pts, { lw: 5, seed: seed + r, stroke: r ? col : INK }); } }
function camera(s = 1, seed = 940) {
  ctx.save(); ctx.scale(s, s);
  ln(0, 60, -60, 220, { lw: 6, seed }); ln(0, 60, 60, 220, { lw: 6, seed: seed + 1 }); ln(0, 60, 0, 230, { lw: 6, seed: seed + 2 });
  box(-90, -40, 160, 100, { r: 10, fill: INK, lw: 5, seed: seed + 3 }); shp([[70, -10], [130, -36], [130, 46], [70, 24]], { fill: INK, lw: 5, seed: seed + 4 });
  circ(-50, -86, 44, { fill: PAL.cream, lw: 5, seed: seed + 5 }); circ(36, -86, 44, { fill: PAL.cream, lw: 5, seed: seed + 6 }); circ(-50, -86, 10, { fill: INK, lw: 3, seed: seed + 7 }); circ(36, -86, 10, { fill: INK, lw: 3, seed: seed + 8 });
  ctx.restore();
}
function clapper(s = 1, seed = 960, label = '1928', open = 0) {
  ctx.save(); ctx.scale(s, s);
  box(-110, -40, 220, 140, { fill: INK, lw: 5, seed }); ht(label, 0, 34, 64, { col: PAL.white }); ht('TAKE 1', 0, 80, 26, { font: F.lab, col: PAL.yellow });
  ctx.save(); ctx.translate(-110, -40); ctx.rotate(-open * .5); box(0, -34, 220, 34, { fill: PAL.white, lw: 5, seed: seed + 1 }); for (let k = 0; k < 5; k++) shp([[14 + k * 44, -34], [36 + k * 44, -34], [24 + k * 44, 0], [2 + k * 44, 0]], { fill: INK, lw: 2, seed: seed + 2 + k, a: .4 }); ctx.restore();
  ctx.restore();
}
function globe(t, s = 1, seed = 980) {
  ctx.save(); ctx.scale(s, s); circ(0, 0, 160, { fill: '#BFD3D6', lw: 6, seed });
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 156, 0, TAU); ctx.clip(); const sh = (t * 30) % 320;
  for (let k = -1; k <= 1; k++) { ctx.save(); ctx.translate(sh + k * 320 - 160, 0); shp([[-60, -100], [10, -120], [40, -60], [0, -10], [-40, 30], [-80, -20]], { fill: PAL.sage, lw: 4, seed: seed + 1 }); shp([[60, 20], [110, 0], [130, 60], [90, 120], [60, 80]], { fill: PAL.sage, lw: 4, seed: seed + 2 }); ctx.restore(); }
  ctx.restore(); crv(arcPts(0, 0, 160, 60, 0, Math.PI), { lw: 3, stroke: 'rgba(30,30,30,.4)', seed: seed + 3 }); ctx.restore();
}
function mirror(s = 1, seed = 1000) { ctx.save(); ctx.scale(s, s); ell(0, 0, 170, 220, { fill: PAL.ochre, lw: 6, seed }); ell(0, 0, 146, 196, { fill: '#E4EFEE', lw: 5, seed: seed + 1 }); crv([[-90, -110], [-60, -150]], { lw: 8, stroke: 'rgba(255,255,255,.9)', seed: seed + 2 }); crv([[-100, -60], [-86, -80]], { lw: 8, stroke: 'rgba(255,255,255,.9)', seed: seed + 3 }); ctx.restore(); }
function billboard(t, w, h, teeth = PAL.white, seed = 1020, extra) {
  ln(-w * .3, 0, -w * .3, 260, { lw: 10, seed }); ln(w * .3, 0, w * .3, 260, { lw: 10, seed: seed + 1 });
  box(-w / 2, -h, w, h, { fill: PAL.cream, lw: 7, seed: seed + 2 }); box(-w / 2 + 16, -h + 16, w - 32, h - 32, { fill: '#BFD3D6', stroke: false, seed: seed + 3 });
  if (extra) extra(); ctx.save(); ctx.translate(0, -h / 2); bigSmile(w * .62, teeth, { seed: seed + 4 }); ctx.restore();
}
function noteCard(lines, w, h, s = 1, seed = 1040, rot = -.04) { ctx.save(); ctx.scale(s, s); ctx.rotate(rot); box(-w / 2, -h / 2, w, h, { fill: '#FFFDF4', lw: 5, seed }); for (let k = 0; k < lines.length; k++) ht(lines[k][0], -w / 2 + 30, -h / 2 + 50 + k * 50, lines[k][1] || 38, { align: 'left', font: lines[k][2] || F.hand, col: lines[k][3] || INK }); ctx.restore(); }

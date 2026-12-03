// Shared scene helpers for Curious Doodle films (loaded after engine.js, doodle.js, squish.js; before scenes.js).
// All positions are stage coordinates (1080 x 1100) unless a comment says canvas.
const EV = {};                                                   // sound events, exported via stills.js EV=1
const ev = (k, t) => { (EV[k] = EV[k] || []).push(+t.toFixed(3)); return t; };
const B = i => LB(i);                                            // scene boundary just before narration line i
const pulse = (t, t0, d = .5) => t < t0 || t > t0 + d ? 0 : Math.sin(P(t, t0, t0 + d) * Math.PI);
function at(x, y, sc, fn) { G(x, y, sc, fn); }
function popG(t, t0, x, y, sc, fn, o = {}) {
  const s = pop(t, t0, o.d || .34) * popOut(t, o.t1, o.dOut || .22); if (s <= .001) return false;
  G(x, y, sc, () => { const py = o.py || 0; ctx.translate(0, py); ctx.scale(s, s); ctx.translate(0, -py); if (o.alpha !== undefined) ctx.globalAlpha *= o.alpha; fn(s); }); return true;
}
function writeOn(str, x, y, size, t, t0, dur = .45, o = {}) {
  if (t < t0) return; const p = E.o2(P(t, t0, t0 + dur)); const out = popOut(t, o.t1, .2); if (out <= 0) return;
  ctx.save(); ctx.globalAlpha *= out; ctx.font = `${o.w || 400} ${size}px ${o.font || F.hand}`; ctx.letterSpacing = (o.ls || 0) + 'px'; const w = ctx.measureText(str).width; ctx.letterSpacing = '0px';
  const al = o.align || 'center'; const x0 = al === 'center' ? x - w / 2 : al === 'left' ? x : x - w;
  if (o.bar) brushLocal(x0 - 26, y + size * .05, w + 52, size * 1.25, o.bar, o.barSeed || 0, E.o3(P(t, t0 - .05, t0 + dur * .7)));
  ctx.beginPath(); ctx.rect(x0 - 30, y - size * 1.2, (w + 60) * p, size * 2.6); ctx.clip();
  ht(str, x, y, size, o); ctx.restore();
}
function brushLocal(x, y, w, h, col, seed, reveal) { if (reveal <= 0) return; const img = BRUSH_TINT(col, seed % 4); ctx.save(); ctx.beginPath(); ctx.rect(x - 4, y - h, (w + 8) * reveal, h * 2); ctx.clip(); ctx.drawImage(img, x, y - h * .5, w, h); ctx.restore(); }
function GL(cx, fn) { G(cx, 0, 1, () => { ctx.translate(-cx, 0); fn(); }); }
function cam(t, t0, t1, fn, z1 = 1.05, cx = 540, cy = 560) { const z = lerp(1, z1, E.io2(P(t, t0, t1))); ctx.save(); ctx.translate(SX(cx), SY(cy)); ctx.scale(z, z); ctx.translate(-SX(cx), -SY(cy)); fn(); ctx.restore(); }
function band(y0, y1, col, seed = 0, edge = true) {
  const a = SY(y0), b = y1 === null ? H + 20 : SY(y1); ctx.fillStyle = col; ctx.fillRect(-20, a, W + 40, b - a);
  if (edge) { const pts = []; for (let x = -40; x <= W + 40; x += 60) pts.push([x, a]); crv(pts, { lw: 5 * SS + 1, seed, a: 2.2 * SS + .5 }); }
}
function fullBg(col) { ctx.fillStyle = col; ctx.fillRect(-20, -20, W + 40, H + 40); }
function dots(t, col = 'rgba(255,255,255,.55)', seed = 1) { // soft polka dots on pastel backdrops
  ctx.save(); ctx.fillStyle = col; const step = 150 * SS + 40;
  for (let y = -step; y < H + step; y += step) for (let x = -step; x < W + step; x += step) { const o = (Math.round(y / step) % 2) * step / 2; ctx.beginPath(); ctx.arc(x + o + (t * 6 % step), y, 7 * SS + 3, 0, TAU); ctx.fill(); }
  ctx.restore();
}
function nameTag(t, t0, hx, hy, ox, oy, label, flip = 1, t1) {
  const s = pop(t, t0, .3) * popOut(t, t1); if (s <= 0) return;
  G(hx, hy, 1, () => { ctx.translate(ox, oy); ctx.scale(s * flip, s); crv([[0, 0], [30, 26], [44, 70]], { lw: 5, seed: 77 }); crv([[30, 58], [44, 72], [56, 54]], { lw: 5, seed: 78 }); ctx.scale(flip, 1); ht(label, -18 * flip, -24, 52, { col: INK, halo: 10, rot: -.06 }); });
}
function badge(t, t0, x, y, label, o = {}) {
  popG(t, t0, x, y, o.sc || 1, () => { ctx.rotate(o.rot || -.06); ctx.font = `400 ${o.size || 64}px ${F.hand}`; const tw = ctx.measureText(label).width, w = tw + (o.check ? 150 : 70), h = (o.size || 64) * 1.45;
    box(-w / 2, -h / 2, w, h, { r: 18, fill: o.col || PAL.yellow, lw: 6, seed: o.seed || 90, off: [4, 5] }); ht(label, o.check ? -40 : 0, 3, o.size || 64);
    if (o.check) crv([[tw / 2 - 6, 2], [tw / 2 + 16, 26], [tw / 2 + 52, -22]], { lw: 10, seed: (o.seed || 90) + 1 }); }, { t1: o.t1 });
}
function bigWord(t, t0, x, y, word, size = 120, o = {}) { // bouncy headline word
  popG(t, t0, x, y, 1, () => { ctx.rotate(o.rot || -.04); ht(word, 0, 0, size, { col: o.col || INK, halo: o.halo || 16, haloCol: o.haloCol || PAL.paper }); if (o.under) underline(-size * word.length * .2, size * .55, size * word.length * .4, E.o3(P(t, t0 + .1, t0 + .5)), o.under, 14); }, { d: .32, t1: o.t1 });
}
function floatHearts(t, t0, x, y, n = 3, seed = 0, dur = 1.6) { // hearts drifting up from a point
  for (let k = 0; k < n; k++) { const s0 = t0 + k * .14; if (t < s0 || t > s0 + dur) continue; const u = P(t, s0, s0 + dur);
    G(x + (hsh(seed + k * 7) - .5) * 120 + Math.sin(u * 6 + k) * 18, y - u * 260, 1, () => { ctx.globalAlpha *= 1 - E.i2(u); heart(0, 0, .55 + .3 * hsh(seed + k), ['#F27C93', '#F59CB1', '#E9737B'][k % 3], seed + k); }); }
}
function youTag(t, t0, hx, hy, ox, oy, flip = 1, t1) { nameTag(t, t0, hx, hy, ox, oy, 'YOU', flip, t1); } // the hero tracker label
function xMark(x, y, r, p, col = PAL.red) { if (p <= 0) return; const a = clamp(p * 2), b = clamp(p * 2 - 1); ln(x - r, y - r, lerp(x - r, x + r, a), lerp(y - r, y + r, a), { lw: 10, stroke: col, seed: 61 }); if (b > 0) ln(x + r, y - r, lerp(x + r, x - r, b), lerp(y - r, y + r, b), { lw: 10, stroke: col, seed: 62 }); }
function notebook(alpha = 1) { ctx.save(); ctx.globalAlpha = .35 * alpha; ctx.strokeStyle = '#9DB7C0'; ctx.lineWidth = 2; for (let y = SY(-40); y < H; y += 56 * SS + 14) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); } ctx.strokeStyle = '#D98C7A'; ctx.beginPath(); ctx.moveTo(O(150, 110), 0); ctx.lineTo(O(150, 110), H); ctx.stroke(); ctx.restore(); }
function mixHex(a, b, u) { const pa = [1, 3, 5].map(i => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map(i => parseInt(b.slice(i, i + 2), 16)); return '#' + pa.map((v, i) => Math.round(lerp(v, pb[i], clamp(u))).toString(16).padStart(2, '0')).join(''); }
function polyPath(pts) { ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); }

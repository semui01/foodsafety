// Curious Doodle engine: cream paper, ink, dark-box word-timed captions, checkpoint tags, a corner chip (mood face or colour swatch),
// coloured dry-brush wipes. Restyled from the script-to-motion-video engine.
// render(t) must be a pure function of t (deterministic, no Math.random, no Date).
// Load order: timeline.js (window.TL, window.DUR) -> engine.js -> doodle.js -> scenes.js (defines window.FILM).
// Orientation: ?v selects 9:16. Use O(landscapeValue, portraitValue) for hard-coded positions.
const V = new URLSearchParams(location.search).has('v');
const W = V ? 1080 : 1920, H = V ? 1920 : 1080;
const O = (h, v) => V ? v : h;
const DUR = window.DUR || 60;
const TL = window.TL || [];
const cv = document.getElementById('c'); cv.width = W; cv.height = H;
const ctx = cv.getContext('2d');

// ---------------------------------------------------------------- math
const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const P = (t, a, b) => clamp((t - a) / (b - a));
const vis = (t, a, b, fi = .4, fo = .3) => P(t, a, a + fi) * (1 - P(t, b - fo, b));
const E = {
  io: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
  io2: t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
  o2: t => 1 - (1 - t) * (1 - t),
  o3: t => 1 - Math.pow(1 - t, 3), i2: t => t * t, i3: t => t * t * t,
  oExp: t => t >= 1 ? 1 : 1 - Math.pow(2, -10 * t), iExp: t => t <= 0 ? 0 : Math.pow(2, 10 * t - 10),
  oBack: t => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
  oEl: t => t <= 0 ? 0 : t >= 1 ? 1 : Math.pow(2, -9 * t) * Math.sin((t * 10 - .75) * (TAU / 3)) + 1,
};
function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const NP = (() => { const r = rng(7), a = []; for (let i = 0; i < 1024; i++) a.push(r()); return a; })();
function noise(x) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(NP[i & 1023], NP[(i + 1) & 1023], u) * 2 - 1; }

// ---------------------------------------------------------------- palette & type
const PAL = {
  paper: '#F9F3E3', paper2: '#F2E8D0', ink: '#1E1E1E', yellow: '#F2B63D', yellow2: '#F8D47F', taupe: '#B6A893',
  sand: '#EADBB6', ochre: '#DDB46A', sage: '#C9CBA6', gray: '#DDD7CA', gray2: '#C9C2B2', red: '#C8553D', orange: '#E58A3A',
  cream: '#FFFAEE', white: '#FFFFFF', ivory: '#EFE1B8', glass: '#DCEBEA', lips: '#C65A4A', dark: '#2B2622',
  pink: '#F7BFCD', peach: '#F8C2A2', mint: '#C6E8D6', lav: '#DCCFF2', sky: '#C6E1EF', butter: '#FBE7AE', berry: '#E9737B', crust: '#DFA25F', crumb: '#FDE9C4', leaf: '#9CC89B', blush: '#F59CB1',
};
const F = { d: '"Inter Display","Inter",sans-serif', cap: '"Inter",sans-serif', hand: '"Gochi Hand","Patrick Hand",cursive', lab: '"Patrick Hand","Gochi Hand",cursive', kal: '"Kalam","Patrick Hand",cursive', jp: '"Yomogi","IPAGothic",sans-serif', m: '"DejaVu Sans Mono",monospace' };
const font = (w, s, fam = F.d) => `${w} ${s}px ${fam}`;
function txt(s, x, y, f, col, align = 'left', ls = 0, base = 'alphabetic') {
  ctx.font = f; ctx.fillStyle = col; ctx.textAlign = align; ctx.textBaseline = base;
  ctx.letterSpacing = ls + 'px'; ctx.fillText(s, x, y); ctx.letterSpacing = '0px';
}
function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

// ---------------------------------------------------------------- stage mapping
// Scenes are authored on a 1080 x 1100 "stage". Portrait places it 1:1 below the HUD; landscape scales it down and
// spreads anchor x-positions so groups use the wider frame while each group keeps its proportions.
const SS = O(.72, 1), SPREAD = O(1.55, 1), STAGE_Y = O(112, 300);
const SX = x => V ? x : W / 2 + (x - 540) * SS * SPREAD;
const SY = y => STAGE_Y + y * SS;
function G(x, y, sc, fn) { ctx.save(); ctx.translate(SX(x), SY(y)); ctx.scale(SS * sc, SS * sc); fn(); ctx.restore(); }

// ---------------------------------------------------------------- captions & timing
const capWords = TL.map(l => {
  const ws = l.display.split(/\s+/).filter(Boolean).map(w => ({ hl: w.startsWith('*') || w.startsWith('"*') || w.startsWith('“*'), txt: w.replace(/\*/g, '') }));
  let tot = 0; ws.forEach(w => { w.wt = w.txt.replace(/[^\w]/g, '').length + 2.2; tot += w.wt; });
  let c = 0; ws.forEach(w => { w.t = l.s + (l.e - l.s) * c / tot; c += w.wt; });
  if (l.wt && l.wt.length === ws.length) ws.forEach((w, k) => { w.t = l.wt[k]; });
  return ws;
});
function wt(li, str) { const w = capWords[li] && capWords[li].find(w => w.txt.toLowerCase().replace(/[^a-z0-9−°%$]/g, '').startsWith(str.toLowerCase())); if (!w) console.log('WT MISS', li, str); return w ? w.t : (TL[li] ? TL[li].s : 0); }
const LS = i => TL[i] ? TL[i].s : 0;
const LE = i => TL[i] ? TL[i].e : 0;
const LB = i => i === 0 ? 0 : LS(i) - .25;

const CAP = { size: O(44, 50), lh: O(56, 64), maxW: O(1250, 880), bottom: O(70, 330), maxChars: O(60, 32), padX: O(26, 26), padY: O(14, 16) };
const capChunks = (() => {
  const out = [];
  TL.forEach((l, i) => {
    const ws = capWords[i]; let cur = [], n = 0; const chunks = [];
    for (const w of ws) { const add = w.txt.length + (cur.length ? 1 : 0); if (cur.length && n + add > CAP.maxChars) { chunks.push(cur); cur = []; n = 0; } cur.push(w); n += w.txt.length + (cur.length > 1 ? 1 : 0); }
    if (cur.length) chunks.push(cur);
    // avoid a lonely 1-word tail chunk
    if (chunks.length > 1 && chunks[chunks.length - 1].length === 1 && chunks[chunks.length - 2].length > 2) chunks[chunks.length - 1].unshift(chunks[chunks.length - 2].pop());
    chunks.forEach((c, k) => {
      const t0 = c[0].t - .1;
      const t1 = k < chunks.length - 1 ? chunks[k + 1][0].t - .1 : (i < TL.length - 1 ? Math.min(TL[i + 1].s - .14, l.e + .7) : l.e + .9);
      out.push({ words: c, t0, t1 });
    });
  });
  return out;
})();
function captions(t) {
  for (const ch of capChunks) {
    if (t < ch.t0 || t > ch.t1) continue;
    const fade = P(t, ch.t0, ch.t0 + .08) * (1 - P(t, ch.t1 - .08, ch.t1));
    const size = CAP.size; ctx.font = font(700, size, F.cap); const sp = ctx.measureText(' ').width;
    const lines = [[]]; let lw = 0;
    for (const w of ch.words) { ctx.font = font(w.hl ? 800 : 700, size, F.cap); const ww = ctx.measureText(w.txt).width;
      if (lw + ww > CAP.maxW && lines[lines.length - 1].length) { lines.push([]); lw = 0; } lines[lines.length - 1].push({ w, ww }); lw += ww + sp; }
    const widths = lines.map(ln => ln.reduce((s, o) => s + o.ww, 0) + sp * (ln.length - 1));
    const bw = Math.max(...widths) + CAP.padX * 2, yb = H - CAP.bottom, top = yb - (lines.length - 1) * CAP.lh - size * .78 - CAP.padY;
    const bh = (yb + size * .26 + CAP.padY) - top;
    const sc = lerp(.94, 1, E.oBack(P(t, ch.t0, ch.t0 + .16)));
    ctx.save(); ctx.translate(W / 2, top + bh / 2); ctx.scale(sc, sc); ctx.translate(-W / 2, -(top + bh / 2));
    ctx.globalAlpha = fade * .9; ctx.fillStyle = PAL.ink; rrect(W / 2 - bw / 2, top, bw, bh, 16); ctx.fill();
    ctx.globalAlpha = fade;
    lines.forEach((ln, li) => {
      let x = W / 2 - widths[li] / 2; const y = yb - (lines.length - 1 - li) * CAP.lh;
      for (const { w, ww } of ln) {
        const p = P(t, w.t - .05, w.t + .1);
        ctx.globalAlpha = fade * (.5 + .5 * p);
        txt(w.txt, x, y, font(w.hl ? 800 : 700, size, F.cap), w.hl ? PAL.yellow : '#FFFFFF', 'left');
        x += ww + sp;
      }
    });
    ctx.restore();
  }
}

// ---------------------------------------------------------------- HUD: checkpoint label + ideal-smile chip
let BRUSH = [], PAPER, VIG;
function brushBar(x, y, w, h, col, seed = 0, reveal = 1, alpha = 1) {
  if (reveal <= 0) return; const img = BRUSH[seed % BRUSH.length];
  ctx.save(); ctx.globalAlpha *= alpha; ctx.beginPath(); ctx.rect(x - 4, y - h, (w + 8) * reveal, h * 2.2); ctx.clip();
  // tint: draw brush alpha mask with colour
  const c = BRUSH_TINT(col, seed % BRUSH.length); ctx.drawImage(c, x, y - h * .5, w, h); ctx.restore();
}
const _tint = {};
function BRUSH_TINT(col, k) {
  const key = col + k; if (_tint[key]) return _tint[key];
  const src = BRUSH[k], c = mkCanvas(src.width, src.height), g = c.getContext('2d');
  g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height);
  _tint[key] = c; return c;
}
function chapter(t) {
  const FILM = window.FILM || {}; const CH = FILM.chapters || []; if (!CH.length) return;
  let i = -1; for (let k = 0; k < CH.length; k++) if (t >= CH[k][0]) i = k; if (i < 0) return;
  const [t0, num, name, t1] = CH[i]; if (t1 !== undefined && t > t1) return;
  const x = O(56, 54), y = O(88, 222), p = P(t, t0 + .05, t0 + .45), q = P(t, t0 + .2, t0 + .7);
  const out = t1 !== undefined ? P(t, t1 - .25, t1) : 0; if (out >= 1) return;
  ctx.save(); ctx.globalAlpha = 1 - out;
  ctx.font = font(400, O(40, 46), F.hand); const tw = ctx.measureText(name).width;
  brushBar(x - 14, y - O(14, 16), tw + 40, O(58, 66), PAL.yellow, num.charCodeAt(1) || 0, E.o3(p), .95);
  txt(num, x, y - O(44, 52), font(400, O(22, 26), F.lab), PAL.ink, 'left', 3);
  ctx.save(); ctx.beginPath(); ctx.rect(x - 5, y - 70, (tw + 20) * E.o2(q), 100); ctx.clip();
  txt(name, x + 6, y, font(400, O(40, 46), F.hand), PAL.ink, 'left', 1); ctx.restore();
  ctx.restore();
}
// The "ideal smile" chip: a tooth swatch top-right that flips whenever the culture's ideal changes.
function toothPath(cx, cy, s) {
  ctx.beginPath();
  ctx.moveTo(cx - 40 * s, cy - 30 * s);
  ctx.bezierCurveTo(cx - 44 * s, cy - 62 * s, cx - 10 * s, cy - 60 * s, cx, cy - 50 * s);
  ctx.bezierCurveTo(cx + 10 * s, cy - 60 * s, cx + 44 * s, cy - 62 * s, cx + 40 * s, cy - 30 * s);
  ctx.bezierCurveTo(cx + 38 * s, cy - 6 * s, cx + 30 * s, cy + 8 * s, cx + 26 * s, cy + 34 * s);
  ctx.bezierCurveTo(cx + 22 * s, cy + 56 * s, cx + 10 * s, cy + 58 * s, cx + 8 * s, cy + 36 * s);
  ctx.bezierCurveTo(cx + 6 * s, cy + 18 * s, cx - 6 * s, cy + 18 * s, cx - 8 * s, cy + 36 * s);
  ctx.bezierCurveTo(cx - 10 * s, cy + 58 * s, cx - 22 * s, cy + 56 * s, cx - 26 * s, cy + 34 * s);
  ctx.bezierCurveTo(cx - 30 * s, cy + 8 * s, cx - 38 * s, cy - 6 * s, cx - 40 * s, cy - 30 * s);
  ctx.closePath();
}
function moodFace(mood, r) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = mood === 'zen' ? '#FFF6D6' : PAL.cream; ctx.fill(); ctx.lineWidth = 3.2; ctx.strokeStyle = PAL.ink; ctx.stroke();
  const ex = r * .36, ey = -r * .12, L = (w) => { ctx.lineWidth = w; ctx.strokeStyle = PAL.ink; };
  const dot = (x, y, s) => { ctx.beginPath(); ctx.arc(x, y, s, 0, TAU); ctx.fillStyle = PAL.ink; ctx.fill(); };
  const arc = (x, y, rr, a0, a1) => { ctx.beginPath(); ctx.arc(x, y, rr, a0, a1); ctx.stroke(); };
  const blush = () => { ctx.fillStyle = 'rgba(245,156,177,.7)'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * r * .55, r * .2, r * .17, r * .1, 0, 0, TAU); ctx.fill(); } };
  L(3);
  if (mood === 'stressed') { dot(-ex, ey, r * .09); dot(ex, ey, r * .09); ctx.beginPath(); ctx.moveTo(-ex - r * .18, ey - r * .3); ctx.lineTo(-ex + r * .14, ey - r * .2); ctx.moveTo(ex + r * .18, ey - r * .3); ctx.lineTo(ex - r * .14, ey - r * .2); ctx.stroke();
    ctx.beginPath(); for (let k = 0; k <= 8; k++) ctx.lineTo(-r * .34 + k * r * .085, r * .38 + (k % 2 ? -1 : 1) * r * .05); ctx.stroke();
    ctx.fillStyle = '#CFE3E8'; ctx.beginPath(); ctx.ellipse(r * .78, -r * .45, r * .13, r * .2, 0, 0, TAU); ctx.fill(); ctx.lineWidth = 2; ctx.stroke(); }
  else if (mood === 'calm') { dot(-ex, ey, r * .09); dot(ex, ey, r * .09); arc(0, r * .12, r * .3, .25 * Math.PI, .75 * Math.PI); }
  else if (mood === 'cozy') { arc(-ex, ey + r * .06, r * .14, 1.15 * Math.PI, 1.85 * Math.PI); arc(ex, ey + r * .06, r * .14, 1.15 * Math.PI, 1.85 * Math.PI); arc(0, r * .1, r * .3, .2 * Math.PI, .8 * Math.PI); blush(); }
  else if (mood === 'love') { for (const s of [-1, 1]) { ctx.save(); ctx.translate(s * ex, ey); ctx.scale(r / 40, r / 40); ctx.beginPath(); ctx.moveTo(0, 6); ctx.bezierCurveTo(-14, -4, -8, -14, 0, -7); ctx.bezierCurveTo(8, -14, 14, -4, 0, 6); ctx.fillStyle = PAL.berry; ctx.fill(); ctx.restore(); } arc(0, r * .1, r * .32, .2 * Math.PI, .8 * Math.PI); blush(); }
  else if (mood === 'hooked') { for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * ex, ey, r * .17, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke(); dot(s * ex, ey + 1, r * .08); } ctx.beginPath(); ctx.ellipse(0, r * .42, r * .1, r * .13, 0, 0, TAU); ctx.fillStyle = PAL.ink; ctx.fill(); }
  else if (mood === 'careful') { dot(-ex, ey, r * .09); dot(ex, ey, r * .09); ctx.beginPath(); ctx.moveTo(-ex - r * .16, ey - r * .26); ctx.lineTo(-ex + r * .16, ey - r * .26); ctx.stroke(); arc(ex, ey - r * .14, r * .16, 1.15 * Math.PI, 1.85 * Math.PI); ctx.beginPath(); ctx.moveTo(-r * .22, r * .4); ctx.lineTo(r * .22, r * .36); ctx.stroke(); }
  else if (mood === 'zen') { arc(-ex, ey - r * .04, r * .14, .15 * Math.PI, .85 * Math.PI); arc(ex, ey - r * .04, r * .14, .15 * Math.PI, .85 * Math.PI); arc(0, r * .12, r * .26, .25 * Math.PI, .75 * Math.PI); blush(); }
}
function chip(t) {
  const CH = (window.FILM || {}).chip || []; let i = -1; for (let k = 0; k < CH.length; k++) if (t >= CH[k][0]) i = k; if (i < 0) return;
  const cur = CH[i], tEnd = cur[4]; if (tEnd !== undefined && t > tEnd) return;
  const prev = i > 0 ? CH[i - 1] : null, u = P(t, cur[0], cur[0] + .36);
  let show = cur, sx = 1, alpha = 1;
  if (prev) { if (u < .5) { show = prev; sx = Math.cos(u * Math.PI); } else sx = -Math.cos(u * Math.PI); }
  else { sx = E.oBack(u); alpha = P(t, cur[0], cur[0] + .12); }
  if (tEnd !== undefined) alpha *= 1 - P(t, tEnd - .25, tEnd);
  const cx = W - O(120, 118), cy = O(92, 214), r = O(30, 36);
  ctx.save(); ctx.globalAlpha = alpha;
  txt(show[1], cx, cy - O(46, 56), font(400, O(22, 25), F.lab), PAL.ink, 'center', 3);
  ctx.save(); ctx.translate(cx, cy + O(2, 4)); ctx.scale(Math.max(.03, sx), Math.max(.03, prev ? 1 : sx));
  if ((window.FILM || {}).chipStyle === 'swatch') {   // tooth-shaped colour swatch: entries [t, label, '#hex', word, tEnd]
    const s = O(.62, .72);
    ctx.save(); ctx.translate(3, 4); toothPath(0, 0, s); ctx.fillStyle = 'rgba(30,30,30,.18)'; ctx.fill(); ctx.restore();
    toothPath(0, 0, s); ctx.fillStyle = show[2]; ctx.fill(); ctx.lineWidth = 3.2; ctx.strokeStyle = PAL.ink; ctx.lineJoin = 'round'; ctx.stroke();
    if (show[2] === PAL.ink) { ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-18 * s, -38 * s); ctx.quadraticCurveTo(-26 * s, -20 * s, -22 * s, -4 * s); ctx.stroke(); }
    if (show[3] === '???') txt('?', 0, 8, font(400, O(44, 52), F.hand), PAL.ink, 'center', 0, 'middle');
  } else { ctx.rotate(Math.sin(t * 2) * .04); moodFace(show[2], r); }   // mood face: entries [t, label, mood, word, tEnd]
  ctx.restore();
  if (show[3] === 'WHITER') for (let k = 0; k < 3; k++) star4(cx - 26 + k * 26, cy - 34 + (k % 2) * 26, (7 + 4 * Math.sin(t * 5 + k * 2)) * O(1, 1.15), PAL.yellow);
  if (show[2] === 'zen') for (let k = 0; k < 3; k++) star4(cx - 30 + k * 30, cy - 30 + (k % 2) * 46, (6 + 3 * Math.sin(t * 4 + k * 2)) * O(1, 1.15), PAL.yellow);
  txt(show[3], cx, cy + O(62, 76), font(400, O(26, 30), F.hand), PAL.ink, 'center', 1);
  ctx.restore();
}
function star4(x, y, r, col) {
  ctx.save(); ctx.translate(x, y); ctx.beginPath();
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 - Math.PI / 2, rr = k % 2 ? r * .32 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = Math.max(1.5, r * .14); ctx.strokeStyle = PAL.ink; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore();
}

// ---------------------------------------------------------------- finishing
let SH = { x: 0, y: 0 };
function initEngine() {
  // paper texture tile: specks, fibres and soft blotches (static, multiplied over the frame)
  PAPER = mkCanvas(1024, 1024); { const g = PAPER.getContext('2d'), r = rng(11);
    for (let i = 0; i < 70; i++) { const x = r() * 1024, y = r() * 1024, rad = 60 + r() * 220; const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, `rgba(170,140,90,${.035 * r()})`); gr.addColorStop(1, 'rgba(170,140,90,0)'); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
    for (let i = 0; i < 26000; i++) { g.fillStyle = `rgba(90,70,40,${.03 + r() * .09})`; g.fillRect(r() * 1024, r() * 1024, r() < .9 ? 1 : 2, r() < .9 ? 1 : 2); }
    g.lineWidth = .7; for (let i = 0; i < 900; i++) { const x = r() * 1024, y = r() * 1024, a = r() * TAU, l = 4 + r() * 14; g.strokeStyle = `rgba(120,95,60,${.04 + r() * .06})`; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + .6) * l * .5, y + Math.sin(a + .6) * l * .5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  }
  VIG = mkCanvas(W, H); { const g = VIG.getContext('2d'); const gr = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .42, W / 2, H / 2, Math.max(W, H) * .72); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(196,170,120,0.38)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
  // dry-brush bars (alpha masks), tinted on demand
  for (let k = 0; k < 4; k++) { const c = mkCanvas(640, 140), g = c.getContext('2d'), r = rng(300 + k);
    for (let i = 0; i < 150; i++) { const y = 14 + r() * 112, x0 = r() * 30, x1 = 610 + r() * 30, h = 3 + r() * 9; g.globalAlpha = .25 + r() * .6; g.fillStyle = '#000';
      g.beginPath(); g.moveTo(x0, y); g.bezierCurveTo(x0 + 200, y - 3 + r() * 6, x1 - 200, y - 3 + r() * 6, x1, y + r() * 4 - 2); g.lineTo(x1, y + h); g.bezierCurveTo(x1 - 200, y + h + r() * 4, x0 + 200, y + h + r() * 4, x0, y + h); g.closePath(); g.fill(); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(0,0,0,${.3 + r() * .7})`; g.fillRect(r() * 640, 10 + r() * 120, 2 + r() * 30, 1 + r() * 2); }
    BRUSH.push(c); }
}
function shake(t) {
  let a = 0; for (const [h, amp, d] of (window.FILM.hits || [])) if (t > h && t < h + d) a += amp * (1 - (t - h) / d);
  return { x: a * noise(t * 40), y: a * noise(t * 40 + 100) };
}
// Chapter wipe: a yellow dry-brush band sweeps across and hides the cut at its midpoint.
function wipe(t) {
  for (const [b, d, wc] of (window.FILM.wipes || [])) { const WC = {}; WC[b] = wc;
    if (t < b - d / 2 || t > b + d / 2) continue; const u = P(t, b - d / 2, b + d / 2);
    const slant = W * .22;
    const lead = u < .5 ? lerp(-slant, W + slant, E.io2(u * 2)) : W + slant;          // right edge of band
    const tail = u < .5 ? -slant - 10 : lerp(-slant, W + slant, E.io2((u - .5) * 2));  // left edge of band
    ctx.save(); ctx.fillStyle = WC[b] || PAL.yellow; ctx.beginPath();
    const N = 26; ctx.moveTo(tail + slant, 0);
    for (let k = 0; k <= N; k++) { const y = H * k / N; ctx.lineTo(lead + slant * (1 - k / N) + noise(k * 1.7 + b) * 26, y); }
    for (let k = N; k >= 0; k--) { const y = H * k / N; ctx.lineTo(tail + slant * (1 - k / N) + noise(k * 2.3 + b * 3) * 26, y); }
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(30,30,30,.9)'; ctx.lineWidth = 5; ctx.stroke();
    ctx.restore();
  }
}
function finish(t) {
  for (const [h, d] of (window.FILM.flashes || [])) if (t > h - .04 && t < h + d) { ctx.fillStyle = `rgba(255,252,240,${.75 * (1 - (t - h) / d)})`; ctx.fillRect(0, 0, W, H); }
  ctx.save(); ctx.globalCompositeOperation = 'multiply';
  for (let x = 0; x < W; x += 1024) for (let y = 0; y < H; y += 1024) ctx.drawImage(PAPER, x, y);
  ctx.drawImage(VIG, 0, 0); ctx.restore();
  wipe(t);
  chapter(t); chip(t); captions(t);
  const f = Math.max(1 - P(t, 0, .25), P(t, DUR - .5, DUR)); if (f > 0) { ctx.fillStyle = `rgba(249,243,227,${f})`; ctx.fillRect(0, 0, W, H); }
}
function sceneIdx(t) { const S = window.FILM.scenes; let i = 0; while (i < S.length - 1 && t >= S[i + 1].start) i++; return i; }
function render(t) {
  const FILM = window.FILM;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = PAL.paper; ctx.fillRect(0, 0, W, H); SH = shake(t);
  if (window.setBoil) setBoil(t);
  ctx.save(); ctx.translate(SH.x, SH.y);
  const i = sceneIdx(t), sc = FILM.scenes[i]; sc.draw(t, t - sc.start);
  ctx.restore(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  finish(t);
}
window.render = render;
window.ready = new Promise(r => document.readyState === 'complete' ? r() : addEventListener('load', r))
  .then(() => Promise.all([document.fonts.load(font(700, 50, F.cap)), document.fonts.load(font(800, 50, F.cap)), document.fonts.load('400 40px "Gochi Hand"'), document.fonts.load('400 40px "Patrick Hand"'),
    document.fonts.load('700 40px "Kalam"'), document.fonts.load('400 40px "Yomogi"', 'お歯黒鉄漿')]))
  .then(() => {
    initEngine(); if (window.FILM.init) window.FILM.init();
    window.EVENTS = window.FILM.events || {};
    const q = new URLSearchParams(location.search);
    if (q.has('play')) { const t0 = performance.now() - (+q.get('play') || 0) * 1000; (function f() { render(((performance.now() - t0) / 1000) % DUR); requestAnimationFrame(f); })(); }
    else if (q.has('t')) render(+q.get('t'));
  });

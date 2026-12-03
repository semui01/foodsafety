// SVG charts drawn with d3. Every chart sizes itself from its container and returns its <svg>.
/* global d3 */

export const color = (k) => `var(--k-${k})`;
const n0 = d3.format(',');

export function measure(el, texts, cls = 'tick') {
  const svg = d3.select(el).append('svg').attr('width', 10).attr('height', 10)
    .style('position', 'absolute').style('visibility', 'hidden');
  let w = 0;
  texts.forEach((t) => {
    const node = svg.append('text').attr('class', cls).text(t).node();
    w = Math.max(w, node.getComputedTextLength() || String(t).length * 7);
  });
  svg.remove();
  return Math.ceil(w);
}

export function tooltip(el) {
  const tip = document.createElement('div');
  tip.className = 'tip';
  tip.hidden = true;
  tip.setAttribute('role', 'status');
  el.appendChild(tip);
  return {
    show(x, y, title, items) {
      tip.replaceChildren();
      const b = document.createElement('b');
      b.textContent = title;
      tip.appendChild(b);
      items.forEach((it) => {
        const row = document.createElement('div');
        row.className = 'tip-row';
        const i = document.createElement('i');
        i.style.background = it.color || 'transparent';
        if (it.dash) { i.style.background = 'transparent'; i.style.borderTop = `2px dashed ${it.color}`; }
        const l = document.createElement('span');
        l.textContent = it.label;
        const v = document.createElement('span');
        v.textContent = it.value;
        row.append(i, l, v);
        tip.appendChild(row);
      });
      tip.hidden = false;
      const W = el.clientWidth, tw = tip.offsetWidth, th = tip.offsetHeight;
      let left = x + 14;
      if (left + tw > W) left = Math.max(0, x - tw - 14);
      tip.style.transform = `translate(${Math.round(left)}px, ${Math.round(Math.max(-th / 2, y - th / 2))}px)`;
    },
    hide() { tip.hidden = true; },
  };
}

function yearTicks(x, width) {
  const [a, b] = x.domain();
  const step = [1, 2, 5, 10, 20, 25, 50].find((s) => (b - a) / s <= Math.max(2, width / 80)) || 50;
  const out = [];
  for (let t = Math.ceil(a / step) * step; t <= b; t += step) out.push(t);
  return out;
}

function dodge(items, gap, min, max) {
  items.sort((p, q) => p.y - q.y);
  items.forEach((it, i) => { it.ly = i ? Math.max(it.y, items[i - 1].ly + gap) : it.y; });
  const over = items.length ? items[items.length - 1].ly - max : 0;
  if (over > 0) items.forEach((it) => { it.ly -= over; });
  items.forEach((it, i) => { it.ly = Math.max(it.ly, min + i * gap); });
}

function size(el, ratio, lo, hi) {
  const W = Math.max(260, el.clientWidth || 600);
  return [W, Math.round(Math.min(hi, Math.max(lo, W * ratio)))];
}

function frame(el, W, H, aria) {
  return d3.select(el).append('svg').attr('viewBox', `0 0 ${W} ${H}`).attr('width', W).attr('height', H)
    .attr('role', 'img').attr('aria-label', aria).attr('class', 'chart-svg');
}

function gridY(svg, y, ticks, m, W, fmtY) {
  svg.append('g').attr('class', 'grid').selectAll('line').data(ticks).join('line')
    .attr('x1', m.l).attr('x2', W - m.r).attr('y1', (d) => y(d)).attr('y2', (d) => y(d));
  svg.append('g').attr('class', 'axis').selectAll('text').data(ticks).join('text')
    .attr('x', m.l - 8).attr('y', (d) => y(d)).attr('dy', '0.32em').attr('text-anchor', 'end').text(fmtY);
}

function endAnchor(d, i, all, x, W) {
  return i === all.length - 1 && x(d) > W - 30 ? 'end' : 'middle';
}

// ───────────────────────────── line chart (x = year by default, or any numeric key)
export function lineChart(el, o) {
  el.replaceChildren();
  const X = o.x || 'year';
  const [W, H] = size(el, o.ratio || 0.46, o.minH || 250, o.maxH || 400);
  const vals = o.rows.flatMap((r) => o.series.map((s) => r[s.key])).filter((v) => v != null);
  const y = d3.scaleLinear().domain([0, o.yMax != null ? o.yMax : d3.max(vals) || 1]).nice();
  const ticks = y.ticks(Math.max(3, Math.min(6, Math.round(H / 70))));
  const tickW = measure(el, ticks.map(o.yFmt));
  const last = o.series.map((s) => {
    for (let i = o.rows.length - 1; i >= 0; i--) if (o.rows[i][s.key] != null) return o.rows[i];
    return null;
  });
  const endTexts = o.series.map((s, i) => (last[i] ? o.tipFmt(last[i][s.key]) : ''));
  const endW = o.series.length <= 8 ? measure(el, endTexts, 'endlabel') : 0;
  const m = { t: 14, r: endW + 18, b: 26, l: tickW + 12 };
  const xs = o.rows.map((r) => r[X]);
  const x = d3.scaleLinear().domain(o.xDomain || d3.extent(xs)).range([m.l, W - m.r]);
  if (xs.length === 1 && !o.xDomain) x.domain([xs[0] - 1, xs[0] + 1]);
  y.range([H - m.b, m.t]);
  const svg = frame(el, W, H, o.aria);
  gridY(svg, y, ticks, m, W, o.yFmt);
  const gx = svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${H - m.b})`);
  gx.append('line').attr('x1', m.l).attr('x2', W - m.r);
  const xt = o.xTicks ? o.xTicks(W - m.l - m.r) : yearTicks(x, W - m.l - m.r);
  gx.selectAll('text').data(xt).join('text')
    .attr('x', (d) => x(d)).attr('y', 18).attr('text-anchor', 'middle').text((d) => (o.xFmt ? o.xFmt(d) : d));
  (o.refs || []).filter((rf) => rf.x >= x.domain()[0] && rf.x <= x.domain()[1]).forEach((rf) => {
    svg.append('line').attr('class', 'ref').attr('x1', x(rf.x)).attr('x2', x(rf.x)).attr('y1', m.t).attr('y2', H - m.b)
      .attr('stroke-dasharray', rf.dash);
  });
  o.series.forEach((s) => {
    const line = d3.line().defined((d) => d[s.key] != null).x((d) => x(d[X])).y((d) => y(d[s.key]));
    svg.append('path').attr('fill', 'none').style('stroke', s.color).attr('stroke-width', s.width || 2)
      .style('stroke-opacity', s.opacity || null)
      .attr('stroke-dasharray', s.dash || null).attr('stroke-linejoin', 'round').attr('d', line(o.rows));
    if (xs.length === 1 && o.rows[0][s.key] != null) {
      svg.append('circle').attr('cx', x(xs[0])).attr('cy', y(o.rows[0][s.key])).attr('r', 4).style('fill', s.color);
    }
  });
  if (endW) {
    const ends = o.series.map((s, i) => (last[i] ? { s, x: x(last[i][X]), y: y(last[i][s.key]), text: endTexts[i] } : null)).filter(Boolean);
    ends.forEach((e) => svg.append('circle').attr('cx', e.x).attr('cy', e.y).attr('r', 3).style('fill', e.s.color));
    dodge(ends, 14, m.t, H - m.b);
    ends.forEach((e) => svg.append('text').attr('class', 'endlabel').attr('x', Math.max(e.x, W - m.r) + 8).attr('y', e.ly)
      .attr('dy', '0.32em').style('fill', e.s.textColor || e.s.color).text(e.text));
  }
  const tip = tooltip(el);
  const rule = svg.append('line').attr('class', 'ref').attr('y1', m.t).attr('y2', H - m.b).style('opacity', 0);
  const dots = svg.append('g');
  const move = (ev) => {
    const [px] = d3.pointer(ev);
    const r = o.rows[d3.bisectCenter(xs, x.invert(px))];
    if (!r) return;
    const cx = x(r[X]);
    rule.attr('x1', cx).attr('x2', cx).style('opacity', 1);
    const live = o.series.filter((s) => r[s.key] != null);
    dots.selectAll('circle').data(live).join('circle').attr('cx', cx).attr('cy', (s) => y(r[s.key])).attr('r', 4)
      .style('fill', (s) => s.color).style('stroke', 'var(--panel)').attr('stroke-width', 1.5);
    const items = live.map((s) => ({ color: s.color, dash: !!s.dash, label: s.label, value: o.tipFmt(r[s.key], r, s), v: r[s.key] }))
      .sort((p, q) => q.v - p.v);
    tip.show(cx, m.t + 60, o.tipTitle ? o.tipTitle(r[X]) : String(r[X]), items);
  };
  svg.append('rect').attr('x', m.l).attr('y', m.t).attr('width', Math.max(0, W - m.l - m.r))
    .attr('height', H - m.t - m.b).attr('fill', 'transparent')
    .on('pointermove', move).on('pointerdown', move)
    .on('pointerleave', () => { rule.style('opacity', 0); dots.selectAll('*').remove(); tip.hide(); });
  return svg.node();
}

// ───────────────────────────── yearly bars (one measure, highlighted years)
export function yearBars(el, o) {
  el.replaceChildren();
  const [W, H] = size(el, 0.4, 250, 360);
  const rows = o.rows;
  const years = d3.range(d3.min(rows, (r) => r.year), d3.max(rows, (r) => r.year) + 1);
  const byYear = new Map(rows.map((r) => [r.year, r]));
  const y = d3.scaleLinear().domain([0, d3.max(rows, (r) => r[o.key]) || 1]).nice();
  const ticks = y.ticks(Math.max(3, Math.round(H / 75)));
  const m = { t: 22, r: 8, b: 26, l: measure(el, ticks.map((t) => n0(t))) + 12 };
  const x = d3.scaleBand().domain(years).range([m.l, W - m.r]).paddingInner(0.22);
  y.range([H - m.b, m.t]);
  const svg = frame(el, W, H, o.aria);
  gridY(svg, y, ticks, m, W, (d) => n0(d));
  const bars = rows.filter((r) => r[o.key] != null);
  svg.append('g').selectAll('rect').data(bars).join('rect')
    .attr('x', (d) => x(d.year)).attr('width', x.bandwidth()).attr('y', (d) => y(d[o.key])).attr('height', (d) => y(0) - y(d[o.key]))
    .style('fill', (d) => (o.highlight.includes(d.year) ? 'var(--critical)' : (o.color || 'var(--k-bars)')));
  const latest = bars[bars.length - 1];
  const labelled = bars.filter((d) => o.labelYears.includes(d.year)).concat([latest]);
  svg.append('g').selectAll('text').data(labelled).join('text').attr('class', 'barlabel')
    .attr('x', (d) => x(d.year) + x.bandwidth() / 2).attr('y', (d) => y(d[o.key]) - 6)
    .attr('text-anchor', (d) => (d === latest ? 'end' : 'middle')).text((d) => `${d.year}: ${o.fmt(d[o.key])}`);
  const gx = svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${H - m.b})`);
  gx.append('line').attr('x1', m.l).attr('x2', W - m.r);
  const step = W < 520 ? 10 : 5;
  gx.selectAll('text').data(years.filter((yr) => yr % step === 0)).join('text')
    .attr('x', (d) => x(d) + x.bandwidth() / 2).attr('y', 18).attr('text-anchor', 'middle').text((d) => d);
  const tip = tooltip(el);
  const hi = svg.append('rect').attr('class', 'hover-band').style('opacity', 0).attr('pointer-events', 'none');
  const move = (ev) => {
    const [px] = d3.pointer(ev);
    const yr = years[Math.max(0, Math.min(years.length - 1, Math.floor((px - m.l) / x.step())))];
    hi.attr('x', x(yr) - 1).attr('width', x.bandwidth() + 2).attr('y', m.t).attr('height', H - m.b - m.t).style('opacity', 1);
    tip.show(x(yr) + x.bandwidth() / 2, m.t + 50, o.tipTitle(yr), o.tipItems(byYear.get(yr)));
  };
  svg.append('rect').attr('x', m.l).attr('y', m.t).attr('width', W - m.l - m.r).attr('height', H - m.t - m.b)
    .attr('fill', 'transparent').on('pointermove', move).on('pointerdown', move)
    .on('pointerleave', () => { hi.style('opacity', 0); tip.hide(); });
  return svg.node();
}

// ───────────────────────────── stacked bars per year (e.g. deaths by cause)
export function stackedYears(el, o) {
  el.replaceChildren();
  const [W, H] = size(el, 0.36, 230, 330);
  const years = o.rows.map((r) => r.year);
  const totals = o.rows.map((r) => d3.sum(o.keys, (k) => r[k] || 0));
  const y = d3.scaleLinear().domain([0, d3.max(totals) || 1]).nice();
  const ticks = y.ticks(Math.max(3, Math.round(H / 70))).filter((t) => Number.isInteger(t));
  const m = { t: 16, r: 8, b: 26, l: measure(el, ticks.map((t) => n0(t))) + 12 };
  const x = d3.scaleBand().domain(years).range([m.l, W - m.r]).paddingInner(0.25);
  y.range([H - m.b, m.t]);
  const svg = frame(el, W, H, o.aria);
  gridY(svg, y, ticks, m, W, (d) => n0(d));
  const tip = tooltip(el);
  o.rows.forEach((r, i) => {
    let acc = 0;
    o.keys.forEach((k) => {
      const v = r[k] || 0;
      if (!v) return;
      svg.append('rect').attr('x', x(r.year)).attr('width', x.bandwidth()).attr('y', y(acc + v)).attr('height', y(acc) - y(acc + v))
        .style('fill', color(k)).style('stroke', 'var(--panel)').attr('stroke-width', 0.5);
      acc += v;
    });
    if (totals[i] && o.labelTotals !== false && x.bandwidth() >= 9) {
      svg.append('text').attr('class', 'barlabel small').attr('x', x(r.year) + x.bandwidth() / 2).attr('y', y(totals[i]) - 4)
        .attr('text-anchor', 'middle').text(totals[i]);
    }
  });
  const gx = svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${H - m.b})`);
  gx.append('line').attr('x1', m.l).attr('x2', W - m.r);
  const step = W < 520 ? 10 : 5;
  gx.selectAll('text').data(years.filter((yr) => yr % step === 0)).join('text')
    .attr('x', (d) => x(d) + x.bandwidth() / 2).attr('y', 18).attr('text-anchor', 'middle').text((d) => d);
  const hi = svg.append('rect').attr('class', 'hover-band').style('opacity', 0).attr('pointer-events', 'none');
  const move = (ev) => {
    const [px] = d3.pointer(ev);
    const i = Math.max(0, Math.min(years.length - 1, Math.floor((px - m.l) / x.step())));
    const r = o.rows[i];
    hi.attr('x', x(r.year) - 1).attr('width', x.bandwidth() + 2).attr('y', m.t).attr('height', H - m.b - m.t).style('opacity', 1);
    const items = o.keys.filter((k) => r[k]).map((k) => ({ color: color(k), label: o.labels[k], value: n0(r[k]) }));
    tip.show(x(r.year) + x.bandwidth() / 2, m.t + 40, o.tipTitle(r.year), items.length ? items : [{ label: o.none, value: '0' }]);
  };
  svg.append('rect').attr('x', m.l).attr('y', m.t).attr('width', W - m.l - m.r).attr('height', H - m.t - m.b)
    .attr('fill', 'transparent').on('pointermove', move).on('pointerdown', move)
    .on('pointerleave', () => { hi.style('opacity', 0); tip.hide(); });
  return svg.node();
}

// ───────────────────────────── horizontal bars in one or more value columns sharing row labels
export function hbars(el, o) {
  el.replaceChildren();
  const W = Math.max(280, el.clientWidth || 600);
  const narrow = W < 560;
  const rowH = o.rowH || 26;
  const labW = Math.min(measure(el, o.rows.map((r) => r.label), 'rowlabel') + 12, W * (narrow ? 0.36 : 0.28));
  const gap = 18;
  const colW = (W - labW - gap * (o.columns.length - 1)) / o.columns.length;
  const headH = 22;
  const H = headH + rowH * o.rows.length + 4;
  const svg = frame(el, W, H, o.aria);
  const tip = tooltip(el);
  o.rows.forEach((r, i) => {
    svg.append('text').attr('class', 'rowlabel').attr('x', labW - 10).attr('y', headH + i * rowH + rowH / 2).attr('dy', '0.32em')
      .attr('text-anchor', 'end').text(r.label);
  });
  o.columns.forEach((c, ci) => {
    const x0 = labW + ci * (colW + gap);
    const valW = measure(el, o.rows.map((r) => c.fmt(r.values[ci])), 'barlabel') + 8;
    const max = c.max || d3.max(o.rows, (r) => r.values[ci]) || 1;
    const x = d3.scaleLinear().domain([0, max]).range([0, Math.max(20, colW - valW)]);
    svg.append('text').attr('class', 'colhead').attr('x', x0).attr('y', 12).text(c.label);
    o.rows.forEach((r, i) => {
      const v = r.values[ci] || 0;
      const yy = headH + i * rowH;
      svg.append('rect').attr('x', x0).attr('y', yy + 5).attr('width', Math.max(v > 0 ? 1 : 0, x(v))).attr('height', rowH - 10)
        .attr('rx', 2).style('fill', r.color || c.color || 'var(--k-bars)').style('fill-opacity', c.opacity || null);
      svg.append('text').attr('class', 'barlabel').attr('x', x0 + x(v) + 5).attr('y', yy + rowH / 2).attr('dy', '0.32em').text(c.fmt(r.values[ci]));
    });
    svg.append('line').attr('class', 'axis-line').attr('x1', x0).attr('x2', x0).attr('y1', headH).attr('y2', H - 2);
  });
  svg.append('rect').attr('x', 0).attr('y', headH).attr('width', W).attr('height', H - headH).attr('fill', 'transparent')
    .on('pointermove pointerdown', (ev) => {
      const [px, py] = d3.pointer(ev);
      const i = Math.floor((py - headH) / rowH);
      const r = o.rows[i];
      if (!r) return;
      tip.show(px, headH + i * rowH + rowH / 2, r.label, o.columns.map((c, ci) => ({ color: r.color || c.color, label: c.label, value: c.tip ? c.tip(r, ci) : c.fmt(r.values[ci]) })));
    })
    .on('pointerleave', () => tip.hide());
  return svg.node();
}

// ───────────────────────────── heatmap: rows x columns (months)
// A row with ownScale is shaded against its own maximum (e.g. an "all causes" total); divider adds a gap below it.
export function heatmap(el, o) {
  el.replaceChildren();
  const W = Math.max(300, el.clientWidth || 600);
  const labW = Math.min(measure(el, o.rows.map((r) => r.label), 'rowlabel') + 14, W * (W < 560 ? 0.34 : 0.3));
  const cellW = (W - labW) / o.cols.length;
  const cellH = Math.max(26, Math.min(38, cellW * 0.8));
  const headH = 20, gap = 10;
  const colText = (c) => (o.shortCol && measure(el, [o.colFmt(c)], 'colhead') > cellW - 4 ? o.shortCol(c) : o.colFmt(c));
  const tops = [];
  let yy = headH;
  o.rows.forEach((r) => { tops.push(yy); yy += cellH + (r.divider ? gap : 0); });
  const H = yy + 2;
  const svg = frame(el, W, H, o.aria);
  const tip = tooltip(el);
  const max = d3.max(o.rows.filter((r) => !r.ownScale), (r) => d3.max(r.values)) || 1;
  o.cols.forEach((c, j) => svg.append('text').attr('class', 'colhead').attr('x', labW + j * cellW + cellW / 2).attr('y', 13)
    .attr('text-anchor', 'middle').text(colText(c)));
  o.rows.forEach((r, i) => {
    const top = tops[i];
    const m = r.ownScale ? d3.max(r.values) || 1 : max;
    let label = r.label;
    if (measure(el, [label], 'rowlabel') > labW - 12) label = r.short || label;
    while (label.length > 3 && measure(el, [label], 'rowlabel') > labW - 12) label = label.slice(0, -2) + '…';
    svg.append('text').attr('class', r.ownScale ? 'rowlabel strong' : 'rowlabel').attr('x', labW - 10).attr('y', top + cellH / 2)
      .attr('dy', '0.32em').attr('text-anchor', 'end').text(label);
    r.values.forEach((v, j) => {
      const t = v / m;
      svg.append('rect').attr('x', labW + j * cellW + 1).attr('y', top + 1).attr('width', cellW - 2).attr('height', cellH - 2).attr('rx', 3)
        .style('fill', r.color || 'var(--accent)').style('fill-opacity', v > 0 ? 0.08 + 0.92 * t : 0.03);
      if (cellW > 26) {
        svg.append('text').attr('class', t > 0.55 ? 'cell strong' : 'cell').attr('x', labW + j * cellW + cellW / 2).attr('y', top + cellH / 2)
          .attr('dy', '0.32em').attr('text-anchor', 'middle').text(o.cellFmt(v));
      }
    });
    if (r.divider) {
      svg.append('line').attr('class', 'axis-line').attr('x1', 0).attr('x2', W).attr('y1', top + cellH + gap / 2).attr('y2', top + cellH + gap / 2);
    }
  });
  svg.append('rect').attr('x', labW).attr('y', headH).attr('width', W - labW).attr('height', H - headH).attr('fill', 'transparent')
    .on('pointermove pointerdown', (ev) => {
      const [px, py] = d3.pointer(ev);
      const i = tops.findIndex((t, k) => py >= t && py < t + cellH + (o.rows[k].divider ? gap : 0));
      const j = Math.floor((px - labW) / cellW);
      const r = o.rows[i];
      if (!r || j < 0 || j >= o.cols.length) return;
      tip.show(px, tops[i] + cellH / 2, `${r.label} · ${o.colFmt(o.cols[j], true)}`, [{ color: r.color, label: o.valueLabel, value: o.tipFmt(r.values[j]) }]);
    })
    .on('pointerleave', () => tip.hide());
  return svg.node();
}

// ───────────────────────────── dumbbells: value a (hollow) to value b (filled), one row each
export function dumbbell(el, o) {
  el.replaceChildren();
  const W = Math.max(280, el.clientWidth || 600);
  const narrow = W < 560;
  const rowH = narrow ? 46 : 32;
  const labW = narrow ? 0 : Math.min(measure(el, o.rows.map((r) => r.label), 'rowlabel') + 16, W * 0.38);
  const m = { t: 4, r: 56, b: 24, l: labW + 48 };
  const H = m.t + m.b + rowH * o.rows.length;
  const max = o.max || d3.max(o.rows, (r) => Math.max(r.a, r.b));
  const x = d3.scaleLinear().domain([0, max]).nice().range([m.l, W - m.r]);
  const svg = frame(el, W, H, o.aria);
  const tip = tooltip(el);
  const f = o.fmt || n0;
  o.rows.forEach((r, i) => {
    const top = m.t + i * rowH;
    const cy = narrow ? top + rowH - 13 : top + rowH / 2;
    svg.append('text').attr('class', 'rowlabel').attr('x', narrow ? 0 : labW).attr('y', narrow ? top + 12 : cy).attr('dy', '0.32em')
      .attr('text-anchor', narrow ? 'start' : 'end').text(r.label);
    const up = r.b >= r.a;
    const fill = r.color || (up ? 'var(--bad)' : 'var(--ok)');
    svg.append('line').attr('x1', x(r.a)).attr('x2', x(r.b)).attr('y1', cy).attr('y2', cy).attr('class', 'dumb-line');
    svg.append('circle').attr('cx', x(r.a)).attr('cy', cy).attr('r', 5).attr('class', 'dot-from');
    svg.append('circle').attr('cx', x(r.b)).attr('cy', cy).attr('r', 5.5).style('fill', fill);
    const lab = (v, left, strong) => svg.append('text').attr('class', strong ? 'barlabel strong' : 'barlabel muted')
      .attr('x', x(v) + (left ? -9 : 9)).attr('y', cy).attr('dy', '0.32em').attr('text-anchor', left ? 'end' : 'start').text(f(v));
    lab(r.a, up, false);
    lab(r.b, !up, true);
    svg.append('rect').attr('x', 0).attr('y', top).attr('width', W).attr('height', rowH).attr('fill', 'transparent')
      .on('pointermove pointerdown', (ev) => {
        const [px] = d3.pointer(ev, el);
        tip.show(px, cy, r.label, [
          { color: 'var(--muted-mark)', label: o.labelA, value: f(r.a) },
          { color: fill, label: o.labelB, value: f(r.b) },
        ]);
      })
      .on('pointerleave', () => tip.hide());
  });
  const g = svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${H - m.b + 2})`);
  g.append('line').attr('x1', m.l).attr('x2', W - m.r);
  const ticks = x.ticks(Math.max(2, Math.floor((W - m.l - m.r) / 90)));
  g.selectAll('text').data(ticks).join('text').attr('x', (d) => x(d)).attr('y', 16)
    .attr('text-anchor', (d, i, all) => endAnchor(d, i, all, x, W)).text((d) => (o.axisFmt ? o.axisFmt(d) : n0(d)));
  return svg.node();
}

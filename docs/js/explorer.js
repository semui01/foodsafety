// Data explorer: trends by cause, facility or food, and a comparison of prefectures.
/* global d3 */
import { T, LABELS, fmt, prefName } from './i18n.js';
import { lineChart, hbars } from './charts.js';
import { copyLink, downloadCSV, exportPNG } from './share.js';

const DIMS = {
  cause: { set: 'causes', cats: ['total', 'bacteria', 'virus', 'parasite', 'chemical', 'natural', 'norovirus', 'campylobacter', 'anisakis',
    'salmonella', 'vibrio', 'ehec', 'other_ecoli', 'perfringens', 'staph', 'cereus', 'botulinum', 'kudoa', 'sarcocystis', 'plant_toxin',
    'animal_toxin', 'other_virus', 'other_bacteria', 'other_parasite', 'other', 'unknown'], dflt: ['norovirus', 'campylobacter', 'anisakis', 'salmonella'] },
  facility: { set: 'facilities', cats: ['total', 'restaurant', 'home', 'caterer', 'inn', 'workplace', 'school', 'hospital', 'shop', 'manufacturer',
    'harvest_site', 'other', 'unknown'], dflt: ['restaurant', 'home', 'caterer', 'inn'] },
  food: { set: 'foods', cats: ['total', 'seafood', 'shellfish', 'pufferfish', 'other_seafood', 'processed_seafood', 'meat', 'eggs', 'dairy', 'grains',
    'vegetables', 'beans', 'mushrooms', 'confectionery', 'mixed_dishes', 'other', 'other_meal_identified', 'other_food_identified', 'unknown'],
  dflt: ['seafood', 'meat', 'vegetables', 'mixed_dishes'] },
};
const GROUPS = ['total', 'bacteria', 'virus', 'parasite', 'chemical', 'natural'];
const MEASURES = ['incidents', 'patients', 'deaths'];
const FIRST = 1996, LAST = 2025;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const cssVar = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();

export function parseState(hash) {
  const q = new URLSearchParams(hash.split('?')[1] || '');
  const dim = DIMS[q.get('dim')] ? q.get('dim') : 'cause';
  const c = (q.get('c') || '').split(',').filter((x) => DIMS[dim].cats.includes(x));
  const n = (k, lo, hi, dflt) => { const v = parseInt(q.get(k), 10); return v >= lo && v <= hi ? v : dflt; };
  const s = {
    tab: q.get('tab') === 'pref' ? 'pref' : 'trend', dim, c: c.length ? c : DIMS[dim].dflt.slice(),
    m: MEASURES.includes(q.get('m')) ? q.get('m') : 'incidents', f: n('f', FIRST, LAST, FIRST), t: n('t', FIRST, LAST, LAST),
    y: n('y', FIRST, LAST, LAST), g: GROUPS.includes(q.get('g')) ? q.get('g') : 'total',
  };
  if (s.f > s.t) [s.f, s.t] = [s.t, s.f];
  return s;
}
const hashOf = (s) => `#explorer?${new URLSearchParams({ tab: s.tab, dim: s.dim, c: s.c.join(','), m: s.m, f: s.f, t: s.t, y: s.y, g: s.g })}`;

export function renderExplorer(root, d, lang, initial) {
  const t = T[lang], x = t.ex, L = LABELS[lang];
  let s = { ...initial, c: initial.c.slice() };
  const years = d3.range(FIRST, LAST + 1);
  const intF = (v) => fmt('int', v, lang);
  const opt = (v, text, sel) => `<option value="${v}"${String(v) === String(sel) ? ' selected' : ''}>${esc(text)}</option>`;
  const seg = (name, items) => `<div class="toggle" role="group" data-name="${name}">${items.map(([v, text]) => `<button type="button" data-v="${v}">${esc(text)}</button>`).join('')}</div>`;
  const colorOf = (k, i) => (cssVar(`--k-${k}`) && s.dim === 'cause' ? `var(--k-${k})` : `var(--c${(i % 10) + 1})`);

  root.innerHTML = `
    <section class="ex" aria-labelledby="ex-h">
      <header class="ex-head">
        <h1 class="title small" id="ex-h">${esc(x.title)}</h1>
        <p class="lede small">${esc(x.intro)}</p>
        <div class="tabs" role="tablist">${[['trend', x.tabs[0]], ['pref', x.tabs[1]]].map(([v, l]) => `<button type="button" role="tab" data-tab="${v}">${esc(l)}</button>`).join('')}</div>
      </header>
      <div class="ex-grid">
        <form class="ex-controls card" id="ex-form" onsubmit="return false">
          <div class="field" data-only="trend"><span class="field-label">${esc(x.dim)}</span>${seg('dim', [['cause', x.dims[0]], ['facility', x.dims[1]], ['food', x.dims[2]]])}</div>
          <fieldset class="field" data-only="trend"><legend class="field-label">${esc(x.cats)}</legend><div class="chips" id="ex-chips"></div></fieldset>
          <div class="field"><span class="field-label">${esc(x.measure)}</span>${seg('m', MEASURES.map((m) => [m, L[m]]))}</div>
          <div class="field two" data-only="trend">
            <label><span class="field-label">${esc(x.from)}</span><select id="ex-f" class="select">${years.map((y) => opt(y, y, s.f)).join('')}</select></label>
            <label><span class="field-label">${esc(x.to)}</span><select id="ex-t" class="select">${years.map((y) => opt(y, y, s.t)).join('')}</select></label>
          </div>
          <label class="field" data-only="pref"><span class="field-label">${esc(x.year)}</span><select id="ex-y" class="select">${years.slice().reverse().map((y) => opt(y, y, s.y)).join('')}</select></label>
          <label class="field" data-only="pref"><span class="field-label">${esc(x.group)}</span><select id="ex-g" class="select">${GROUPS.map((g) => opt(g, L[g], s.g)).join('')}</select></label>
          <button type="button" class="link-btn" id="ex-reset">${esc(x.reset)}</button>
        </form>
        <div class="ex-out">
          <div class="card" id="ex-card">
            <div class="card-top"><p class="card-title" id="ex-title"></p>
              <div class="tools"><div class="actions">
                <button type="button" class="act" data-act="link" title="${esc(t.copyLink)}" aria-label="${esc(t.copyLink)}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M8.5 11.5a3.5 3.5 0 0 0 5 0l2.5-2.5a3.5 3.5 0 0 0-5-5l-1 1M11.5 8.5a3.5 3.5 0 0 0-5 0L4 11a3.5 3.5 0 0 0 5 5l1-1"/></svg></button>
                <button type="button" class="act" data-act="png" title="${esc(t.pngTitle)}">${t.png}</button>
                <button type="button" class="act" data-act="csv" title="${esc(t.csvTitle)}">${t.csv}</button>
              </div></div></div>
            <ul class="legend" id="ex-legend"></ul>
            <div class="chart-area"><div class="chart" id="ex-chart"></div></div>
            <div class="ex-summary" id="ex-summary"></div>
          </div>
          <div class="card table-card" data-only="trend"><div class="table-wrap"><table class="table" id="ex-table"></table></div></div>
        </div>
      </div>
    </section>`;

  const $ = (q) => root.querySelector(q);

  function chips() {
    $('#ex-chips').innerHTML = DIMS[s.dim].cats.map((k, i) => `<label class="chip"><input type="checkbox" name="c" value="${k}"${s.c.includes(k) ? ' checked' : ''}>
      <i class="sw" style="--sw:${colorOf(k, i)}"></i><span>${esc(L[k])}</span></label>`).join('');
    root.querySelectorAll('input[name="c"]').forEach((inp) => inp.addEventListener('change', () => {
      s.c = [...root.querySelectorAll('input[name="c"]:checked')].map((i) => i.value);
      commit();
    }));
  }

  const trendSeries = () => s.c.map((k) => ({ key: k, label: L[k], color: colorOf(k, DIMS[s.dim].cats.indexOf(k)) }));
  const prefRows = () => d.prefectures.filter((r) => r.year === s.y && r.category === s.g)
    .map((r) => ({ code: r.code, label: prefName(r.code, lang), value: r[s.m] })).sort((a, b) => b.value - a.value || a.code - b.code);

  function title() {
    return s.tab === 'trend'
      ? x.chartTime.replace('{measure}', L[s.m]).replace('{dim}', x.dims[['cause', 'facility', 'food'].indexOf(s.dim)]).replace('{y0}', s.f).replace('{y1}', s.t)
      : x.chartPref.replace('{measure}', L[s.m]).replace('{year}', s.y).replace('{group}', L[s.g]);
  }

  function draw() {
    root.querySelectorAll('[data-only]').forEach((el) => { el.hidden = el.dataset.only !== s.tab; });
    root.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === s.tab)));
    root.querySelectorAll('.toggle[data-name]').forEach((g) => g.querySelectorAll('button').forEach((b) =>
      b.setAttribute('aria-pressed', String(b.dataset.v === s[g.dataset.name]))));
    $('#ex-title').textContent = title();
    const chart = $('#ex-chart');
    if (s.tab === 'pref') {
      $('#ex-legend').innerHTML = '';
      const rows = prefRows();
      hbars(chart, { rows: rows.map((r) => ({ label: r.label, values: [r.value] })), rowH: 22, aria: title(),
        columns: [{ label: L[s.m], fmt: intF, color: 'var(--accent)' }] });
      const top = rows.slice(0, 3).map((r) => `${r.label} ${intF(r.value)}`).join(' · ');
      $('#ex-summary').innerHTML = `<p>${esc(top)}</p>`;
      return;
    }
    if (!s.c.length) {
      chart.innerHTML = `<p class="msg">${esc(x.pick)}</p>`;
      $('#ex-legend').innerHTML = ''; $('#ex-summary').innerHTML = ''; $('#ex-table').innerHTML = '';
      return;
    }
    const ser = trendSeries();
    const rows = d.series(DIMS[s.dim].set, s.c, s.m, s.f, s.t);
    $('#ex-legend').innerHTML = ser.map((se) => `<li><i class="sw" style="--sw:${se.color}"></i><span>${esc(se.label)}</span></li>`).join('');
    lineChart(chart, { rows, series: ser, yFmt: intF, tipFmt: intF, tipTitle: (y) => fmt('year', y, lang), aria: title() });
    $('#ex-summary').innerHTML = ser.slice(0, 6).map((se) => {
      const pts = rows.filter((r) => r[se.key] != null);
      if (pts.length < 2) return '';
      const a = pts[0], z = pts[pts.length - 1];
      return `<p>${esc(x.summary.replace('{series}', se.label).replace('{a}', intF(a[se.key])).replace('{y0}', fmt('year', a.year, lang))
        .replace('{b}', intF(z[se.key])).replace('{y1}', fmt('year', z.year, lang)))}</p>`;
    }).join('');
    $('#ex-table').innerHTML = `<thead><tr><th scope="col">${esc(x.tableYear)}</th>${ser.map((se) => `<th scope="col"><i class="sw" style="--sw:${se.color}"></i>${esc(se.label)}</th>`).join('')}</tr></thead>
      <tbody>${rows.slice().reverse().map((r) => `<tr><th scope="row">${r.year}</th>${ser.map((se) => `<td>${r[se.key] == null ? '—' : intF(r[se.key])}</td>`).join('')}</tr>`).join('')}</tbody>`;
  }

  function commit() {
    history.replaceState(null, '', `${location.pathname}${location.search}${hashOf(s)}`);
    draw();
  }

  root.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => { s.tab = b.dataset.tab; commit(); }));
  root.querySelectorAll('.toggle[data-name]').forEach((g) => g.addEventListener('click', (ev) => {
    const btn = ev.target.closest('button[data-v]');
    if (!btn) return;
    if (g.dataset.name === 'dim' && btn.dataset.v !== s.dim) {
      s.dim = btn.dataset.v;
      s.c = DIMS[s.dim].dflt.slice();
      chips();
    } else {
      s[g.dataset.name] = btn.dataset.v;
    }
    commit();
  }));
  $('#ex-f').addEventListener('change', (ev) => { s.f = +ev.target.value; if (s.f > s.t) { s.t = s.f; $('#ex-t').value = s.t; } commit(); });
  $('#ex-t').addEventListener('change', (ev) => { s.t = +ev.target.value; if (s.t < s.f) { s.f = s.t; $('#ex-f').value = s.f; } commit(); });
  $('#ex-y').addEventListener('change', (ev) => { s.y = +ev.target.value; commit(); });
  $('#ex-g').addEventListener('change', (ev) => { s.g = ev.target.value; commit(); });
  $('#ex-reset').addEventListener('click', () => {
    s = { ...parseState(''), tab: s.tab };
    chips();
    [['#ex-f', s.f], ['#ex-t', s.t], ['#ex-y', s.y], ['#ex-g', s.g]].forEach(([id, v]) => { $(id).value = v; });
    commit();
  });

  root.querySelectorAll('#ex-card .act').forEach((btn) => btn.addEventListener('click', async () => {
    if (btn.dataset.act === 'link') {
      copyLink(`${location.origin}${location.pathname}?lang=${lang}${hashOf(s)}`, t.copied, t.copyFail);
    } else if (btn.dataset.act === 'csv') {
      if (s.tab === 'pref') {
        downloadCSV(`japan-food-poisoning-prefectures-${s.y}.csv`, d.prefectures.filter((r) => r.year === s.y && r.category === s.g),
          ['year', 'code', 'prefecture', 'category', 'incidents', 'patients', 'deaths']);
      } else {
        downloadCSV(`japan-food-poisoning-${s.dim}.csv`, d[DIMS[s.dim].set].filter((r) => s.c.includes(r.category) && r.year >= s.f && r.year <= s.t),
          ['year', 'category', 'incidents', 'patients', 'deaths']);
      }
    } else {
      btn.disabled = true;
      const legend = s.tab === 'trend' ? trendSeries().map((se) => ({ label: se.label, css: cssVar(se.color.slice(4, -1)) })) : [];
      try {
        await exportPNG({ area: $('#ex-card .chart-area'), title: title(), legend, source: t.source, filename: `japan-food-poisoning-explorer-${lang}.png` });
      } finally { btn.disabled = false; }
    }
  }));

  chips();
  draw();
  return { redraw: draw };
}

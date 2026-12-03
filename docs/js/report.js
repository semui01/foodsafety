// The report: key figures and nine figures, rendered in the current language.
/* global d3 */
import { T, LABELS, SHORT, MONTHS, SIZE_LABEL, tpl, fmt } from './i18n.js';
import { numbers } from './data.js';
import { color, lineChart, yearBars, stackedYears, hbars, heatmap, dumbbell } from './charts.js';
import { copyLink, downloadCSV, exportPNG } from './share.js';

const TREND = ['norovirus', 'campylobacter', 'anisakis', 'salmonella', 'vibrio', 'ehec', 'perfringens'];
const PROFILE = ['norovirus', 'anisakis', 'campylobacter', 'perfringens', 'salmonella', 'chemical', 'ehec', 'plant_toxin', 'kudoa', 'staph', 'other_virus', 'unknown'];
const SEASON = ['norovirus', 'campylobacter', 'anisakis', 'plant_toxin', 'perfringens', 'salmonella', 'animal_toxin', 'ehec', 'kudoa'];
const FACILITY = ['restaurant', 'unknown', 'home', 'workplace', 'inn', 'caterer', 'other', 'school', 'shop', 'manufacturer', 'hospital', 'harvest_site'];
const SIZES = ['1–10', '11–20', '21–50', '51–100', '101–200', '201–500', '501–1000', '1001+'];
const DEATH_KEYS = ['plant_toxin', 'animal_toxin', 'ecoli', 'salmonella', 'other'];
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const cssVar = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

export function renderReport(root, d, lang) {
  const t = T[lang], L = LABELS[lang], nums = numbers(d, lang);
  const fill = (s) => tpl(s, nums, lang);
  const intF = (v) => fmt('int', v, lang);
  const yearT = (y) => fmt('year', y, lang);
  const state = { 1: 'patients', 2: 'incidents', '4m': 'incidents', f4: 2016, t4: 2025, 9: 'patients' };
  const legendItem = (k, extra = '') => `<li><i class="sw${extra}" style="--sw:${color(k)}"></i><span>${esc(L[k])}</span></li>`;

  const kpi = (id, cfg, value, deltaKey, good = 'down') => {
    const [lab, sub] = cfg;
    const delta = deltaKey ? nums[deltaKey][0] : null;
    const cls = delta == null ? '' : (good === 'down' ? delta < 0 : delta > 0) ? 'good' : 'bad';
    const subHtml = sub.includes('{d}')
      ? sub.split('{d}').map(fill).join(`<b class="delta ${cls}">${fmt('signed', delta, lang)}</b>`)
      : fill(sub);
    return `<div class="kpi" id="kpi-${id}"><p class="kpi-label">${esc(lab)}</p><p class="kpi-value">${value}</p><p class="kpi-sub">${subHtml}</p></div>`;
  };

  const toggle = (key, modes) => `<div class="toggle" role="group" data-fig="${key}">${modes.map((m, i) => `<button type="button" data-mode="${m[0]}" aria-pressed="${m[0] === state[key] || (!state[key] && i === 0)}">${esc(m[1])}</button>`).join('')}</div>`;
  const yearOpts = (sel) => d3.range(1996, 2026).map((y) => `<option value="${y}"${y === sel ? ' selected' : ''}>${y}</option>`).join('');
  const period = (n) => `<div class="period" data-fig="${n}"><span>${esc(t.s4.period)}</span>
      <select class="select small" data-p="f4" aria-label="${esc(t.s4.from)}">${yearOpts(state.f4)}</select><span>–</span>
      <select class="select small" data-p="t4" aria-label="${esc(t.s4.to)}">${yearOpts(state.t4)}</select></div>`;
  const tools = (n, modes, modes2, withPeriod) => `<div class="tools">
      ${modes2 ? toggle(`${n}m`, modes2) : ''}${withPeriod ? period(n) : ''}${modes ? toggle(n, modes) : ''}
      <div class="actions">
        <button type="button" class="act" data-act="link" data-fig="${n}" title="${esc(t.copyLink)}" aria-label="${esc(t.copyLink)}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M8.5 11.5a3.5 3.5 0 0 0 5 0l2.5-2.5a3.5 3.5 0 0 0-5-5l-1 1M11.5 8.5a3.5 3.5 0 0 0-5 0L4 11a3.5 3.5 0 0 0 5 5l1-1"/></svg></button>
        ${n === 8 ? '' : `<button type="button" class="act" data-act="png" data-fig="${n}" title="${esc(t.pngTitle)}">${t.png}</button>`}
        <button type="button" class="act" data-act="csv" data-fig="${n}" title="${esc(t.csvTitle)}">${t.csv}</button>
      </div></div>`;

  const section = (n, s, { legend = '', modes = null, modes2 = null, withPeriod = false, body }) => `
    <section class="sec" id="fig-${n}" aria-labelledby="fig-${n}-h">
      <p class="fig">${esc(t.figure)}${lang === 'ja' ? '' : ' '}${n}</p>
      <h2 class="h2" id="fig-${n}-h">${esc(s.h)}</h2>
      <div class="text">${s.p.map((p) => `<p>${fill(p)}</p>`).join('')}</div>
      <div class="card">
        <div class="card-top"><p class="card-title">${esc(s.card)}</p>${tools(n, modes, modes2, withPeriod)}</div>
        ${legend}
        <div class="chart-area" data-area="${n}">${body}</div>
        ${s.note ? `<p class="note">${esc(s.note)}</p>` : ''}
      </div>
    </section>`;

  const top10 = d.counted.filter((r) => r.year === 2025).sort((a, b) => b.patients - a.patients).slice(0, 10);
  const tableHtml = `<div class="table-wrap flat"><table class="table outbreaks">
      <thead><tr>${t.s8.cols.map((c, i) => `<th scope="col"${i === 5 ? ' class="num"' : ''}>${esc(c)}</th>`).join('')}</tr></thead>
      <tbody>${top10.map((r) => `<tr><td>${esc(r.date)}</td><td>${esc(r.authority)}</td><td>${esc(L[r.facility] || r.facility_ja)}</td>
        <td><i class="sw" style="--sw:${color(r.cause)}"></i>${esc(L[r.cause] || r.cause_ja)}</td><td class="food" lang="ja">${esc(r.food_ja)}</td><td class="num">${intF(r.patients)}</td></tr>`).join('')}</tbody>
    </table></div>`;

  root.innerHTML = `
    <header class="head" id="top">
      <p class="eyebrow">${esc(t.eyebrow)}</p>
      <h1 class="title">${esc(t.title)}</h1>
      <p class="lede">${fill(t.lede)}</p>
      <p class="meta">${esc(t.meta)}</p>
    </header>
    <section class="kpis" aria-label="${lang === 'ja' ? '主な数値' : 'Key figures'}">
      ${kpi('incidents', t.kpi.incidents, intF(nums.inc25[0]), 'd_inc')}
      ${kpi('patients', t.kpi.patients, intF(nums.pat25[0]), 'd_pat')}
      ${kpi('deaths', t.kpi.deaths, intF(nums.dth25[0]))}
      ${kpi('noro', t.kpi.noro, fmt('pct', nums.noro_pat_sh[0], lang))}
      ${kpi('prelim', t.kpi.prelim, intF(nums.inc26[0]))}
    </section>
    <nav class="toc" aria-label="${lang === 'ja' ? '目次' : 'Sections'}">${t.toc.map((x, i) => `<a href="#fig-${i + 1}">${i + 1} ${esc(x)}</a>`).join('')}</nav>
    ${section(1, t.s1, { modes: [['patients', t.s1.modes[0]], ['incidents', t.s1.modes[1]], ['deaths', t.s1.modes[2]]], body: '<div class="chart" data-chart="1"></div>' })}
    ${section(2, t.s2, { modes: [['incidents', t.s2.modes[0]], ['patients', t.s2.modes[1]]], legend: `<ul class="legend">${TREND.map((k) => legendItem(k)).join('')}</ul>`, body: '<div class="chart" data-chart="2"></div>' })}
    ${section(3, t.s3, { legend: `<ul class="legend"><li><i class="dot dot-from"></i>${esc(t.s3.legend[0])}</li><li><i class="dot dot-fill"></i>${esc(t.s3.legend[1])}</li></ul>`, body: '<div class="chart" data-chart="3"></div>' })}
    ${section(4, t.s4, { modes2: [['incidents', L.incidents], ['patients', L.patients]], withPeriod: true, body: '<div class="chart" data-chart="4"></div>' })}
    ${section(5, t.s5, { body: '<div class="chart" data-chart="5"></div>' })}
    ${section(6, t.s6, { body: '<div class="chart" data-chart="6"></div>' })}
    ${section(7, t.s7, { legend: `<ul class="legend">${DEATH_KEYS.map((k) => legendItem(k)).join('')}</ul>`, body: '<div class="chart" data-chart="7"></div>' })}
    ${section(8, t.s8, { body: tableHtml })}
    ${section(9, t.s9, { modes: [['patients', t.s9.modes[0]], ['incidents', t.s9.modes[1]]], legend: `<ul class="legend"><li><i class="sw dashed" style="--sw:var(--muted)"></i>${esc(t.s9.series[0])}</li><li><i class="sw" style="--sw:var(--accent)"></i>${esc(t.s9.series[1])}</li></ul>`, body: '<div class="chart" data-chart="9"></div>' })}
    <footer class="about" id="about">
      <details>
        <summary>${esc(t.about.summary)}</summary>
        <div class="about-body">
          <h3>${esc(t.about.sources)}</h3><ul>${t.about.sourceItems.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
          <p class="links"><a href="https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/shokuhin/syokuchu/04.html" rel="noopener">厚生労働省 食中毒統計資料</a> · <a href="https://www.e-stat.go.jp/stat-search/files?toukei=00450191" rel="noopener">e-Stat 食中毒統計調査</a></p>
          <h3>${esc(t.about.method)}</h3><ul>${t.about.methodItems.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
          <h3>${esc(t.about.caveats)}</h3><ul>${t.about.caveatItems.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
        </div>
      </details>
    </footer>`;

  // ───────────────────────── figures: draw, CSV, PNG legend
  const series = (keys, extra = {}) => keys.map((k) => ({ key: k, color: color(k), label: L[k], ...(extra[k] || {}) }));
  const legendFor = (keys) => keys.map((k) => ({ label: L[k], css: cssVar(`--k-${k}`) }));
  const C = (rows, columns) => ({ rows, columns });
  // "All causes" first, shaded on its own scale, then the main causes on a shared scale
  const seasonRows = () => ['total', ...SEASON].map((k) => {
    const m = state['4m'];
    const rows = d.months.filter((r) => r.cause === k && r.year >= state.f4 && r.year <= state.t4);
    const n = state.t4 - state.f4 + 1;
    const values = d3.range(1, 13).map((mo) => d3.sum(rows.filter((r) => r.month === mo), (r) => r[m]) / n);
    return k === 'total'
      ? { key: k, label: t.s4.allCauses, color: 'var(--accent)', ownScale: true, divider: true, values }
      : { key: k, label: L[k], short: SHORT[lang][k], color: color(k), values };
  });
  const shares = () => {
    const tot = d.cat('causes', 2025, 'total');
    return PROFILE.map((k) => {
      const c = d.cat('causes', 2025, k);
      return { key: k, label: L[k], a: (100 * c.incidents) / tot.incidents, b: (100 * c.patients) / tot.patients, color: color(k), incidents: c.incidents, patients: c.patients };
    });
  };

  const figs = {
    1: {
      draw(el) {
        const k = state[1];
        const peak = d.annual.reduce((a, r) => (r[k] > a[k] ? r : a)).year;
        yearBars(el, { rows: d.annual, key: k, fmt: intF, highlight: [peak], labelYears: [peak], aria: t.s1.card,
          tipTitle: yearT,
          tipItems: (r) => (r ? ['patients', 'incidents', 'deaths'].map((m) => ({ color: m === k ? 'var(--k-bars)' : 'transparent', label: L[m], value: intF(r[m]) })) : []) });
      },
      csv: () => C(d.annual, ['year', 'incidents', 'patients', 'deaths', 'patients_per_incident', 'patients_per_100k']),
      legend: () => [],
    },
    2: {
      draw: (el) => lineChart(el, { rows: d.series('causes', TREND, state[2]), series: series(TREND), yFmt: intF, tipFmt: intF,
        tipTitle: yearT, refs: [{ x: 2013, dash: '1 3' }], aria: t.s2.card }),
      csv: () => C(d.causes.filter((r) => TREND.includes(r.category)), ['year', 'category', 'incidents', 'patients', 'deaths']),
      legend: () => legendFor(TREND),
    },
    3: {
      draw: (el) => dumbbell(el, { rows: shares(), labelA: t.s3.legend[0], labelB: t.s3.legend[1], fmt: (v) => fmt('pct', v, lang),
        axisFmt: (v) => `${v}%`, aria: t.s3.card }),
      csv: () => C(shares().map((r) => ({ cause: r.key, incidents: r.incidents, patients: r.patients, incident_share: r.a.toFixed(1), patient_share: r.b.toFixed(1) })),
        ['cause', 'incidents', 'patients', 'incident_share', 'patient_share']),
      legend: () => [{ label: t.s3.legend[0], css: cssVar('--muted-mark') }, { label: t.s3.legend[1], css: cssVar('--fg') }],
    },
    4: {
      draw(el) {
        const rows = seasonRows();
        const avg = state.t4 > state.f4;
        const title = el.closest('.card').querySelector('.card-title');
        title.textContent = lang === 'ja'
          ? `${t.s4.card}（${avg ? `${state.f4}〜${state.t4}年平均` : `${state.f4}年`}）`
          : `${t.s4.card}, ${avg ? `${state.f4}–${state.t4} ${t.s4.avgWord}` : state.f4}`;
        const cf = (v) => (!v ? '' : v >= 10 ? intF(v) : avg ? v.toFixed(1) : intF(v));
        heatmap(el, { rows, cols: d3.range(1, 13), colFmt: (m) => MONTHS[lang][m - 1], cellFmt: cf,
          shortCol: (m) => (lang === 'ja' ? String(m) : MONTHS.en[m - 1][0]),
          tipFmt: (v) => (avg && v < 100 ? v.toFixed(1) : intF(v)), valueLabel: L[state['4m']], aria: t.s4.card });
      },
      csv: () => C(seasonRows().flatMap((r) => r.values.map((v, i) => ({ cause: r.key, month: i + 1, [state['4m']]: state.t4 > state.f4 ? v.toFixed(1) : v, period: `${state.f4}-${state.t4}` }))),
        ['period', 'cause', 'month', state['4m']]),
      legend: () => [],
    },
    5: {
      draw(el) {
        const rows = FACILITY.map((k) => {
          const c = d.cat('facilities', 2025, k);
          return { label: L[k], values: [c.incidents, c.patients], ppi: c.incidents ? c.patients / c.incidents : 0 };
        }).sort((a, b) => b.values[0] - a.values[0] || b.values[1] - a.values[1]);
        hbars(el, { rows, aria: t.s5.card, columns: [
          { label: L.incidents, fmt: intF, color: 'var(--accent)' },
          { label: L.patients, fmt: intF, color: 'var(--k-patients)', tip: (r) => `${intF(r.values[1])} (${t.s5.perIncident}: ${r.ppi.toFixed(1)})` },
        ] });
      },
      csv: () => C(d.facilities.filter((r) => r.year === 2025), ['year', 'category', 'incidents', 'patients', 'deaths']),
      legend: () => [{ label: L.incidents, css: cssVar('--accent') }, { label: L.patients, css: cssVar('--k-patients') }],
    },
    6: {
      draw(el) {
        const rows = SIZES.map((b) => {
          const r = d.sizes.find((x) => x.year === 2025 && x.cause === 'total' && x.size === b);
          return { label: SIZE_LABEL(b, lang), values: [r.incidents, r.patients] };
        });
        hbars(el, { rows, aria: t.s6.card, columns: [
          { label: L.incidents, fmt: intF, color: 'var(--accent)' },
          { label: L.patients, fmt: intF, color: 'var(--k-patients)' },
        ] });
      },
      csv: () => C(d.sizes.filter((r) => r.year === 2025), ['year', 'cause', 'size', 'incidents', 'patients', 'deaths']),
      legend: () => [{ label: L.incidents, css: cssVar('--accent') }, { label: L.patients, css: cssVar('--k-patients') }],
    },
    7: {
      draw: (el) => stackedYears(el, { rows: d.deathRows, keys: DEATH_KEYS, labels: L, tipTitle: yearT, none: t.s7.none, aria: t.s7.card }),
      csv: () => C(d.deathRows, ['year', ...DEATH_KEYS]),
      legend: () => legendFor(DEATH_KEYS),
    },
    8: {
      draw() {},
      csv: () => C(top10, ['date', 'authority', 'place', 'facility_ja', 'cause_ja', 'food_ja', 'eaten', 'patients', 'deaths']),
      legend: () => [],
    },
    9: {
      draw(el) {
        const rows = d.cumulative(state[9]);
        lineChart(el, { rows, x: 'month', xDomain: [1, 12], xTicks: (w) => d3.range(1, 13).filter((m) => w > 520 || m % 2 === 1),
          xFmt: (m) => MONTHS[lang][m - 1], yFmt: intF, tipFmt: intF, tipTitle: (m) => MONTHS[lang][m - 1],
          series: [{ key: 'y2025', label: t.s9.series[0], color: 'var(--muted)', dash: '5 4', width: 1.75, textColor: 'var(--muted)' },
            { key: 'y2026', label: t.s9.series[1], color: 'var(--accent)', width: 2.5 }], aria: t.s9.card });
      },
      csv: () => C(d.cumulative(state[9]), ['month', 'y2025', 'y2026']),
      legend: () => [{ label: t.s9.series[0], css: cssVar('--muted'), dash: true }, { label: t.s9.series[1], css: cssVar('--accent') }],
    },
  };

  const drawFig = (n) => root.querySelectorAll(`[data-chart="${n}"]`).forEach((el) => figs[n].draw(el));
  const drawAll = () => Object.keys(figs).forEach(drawFig);
  drawAll();

  root.querySelectorAll('.toggle[data-fig]').forEach((g) => g.addEventListener('click', (ev) => {
    const b = ev.target.closest('button[data-mode]');
    if (!b) return;
    g.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    state[g.dataset.fig] = b.dataset.mode;
    drawFig(parseInt(g.dataset.fig, 10));  // '4m' (measure toggle) redraws figure 4
  }));

  root.querySelectorAll('.period select').forEach((sel) => sel.addEventListener('change', () => {
    state[sel.dataset.p] = +sel.value;
    if (state.f4 > state.t4) {
      if (sel.dataset.p === 'f4') state.t4 = state.f4; else state.f4 = state.t4;
      root.querySelectorAll('.period select').forEach((x) => { x.value = state[x.dataset.p]; });
    }
    drawFig(4);
  }));

  root.querySelectorAll('.act').forEach((b) => b.addEventListener('click', async () => {
    const n = b.dataset.fig;
    const sec = root.querySelector(`#fig-${n}`);
    const title = `${t.figure}${lang === 'ja' ? '' : ' '}${n}. ${sec.querySelector('.card-title').textContent}`;
    if (b.dataset.act === 'link') {
      copyLink(`${location.origin}${location.pathname}?lang=${lang}#fig-${n}`, t.copied, t.copyFail);
    } else if (b.dataset.act === 'csv') {
      const { rows, columns } = figs[n].csv();
      downloadCSV(`japan-food-poisoning-fig${n}.csv`, rows, columns);
    } else {
      b.disabled = true;
      try {
        await exportPNG({ area: sec.querySelector('.chart-area'), title, legend: figs[n].legend(),
          note: sec.querySelector('.note')?.textContent || '', source: t.source, filename: `japan-food-poisoning-fig${n}-${lang}.png` });
      } finally { b.disabled = false; }
    }
  }));

  return { redraw: drawAll };
}

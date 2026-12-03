// Outbreak search: every reported outbreak 2019-2026, filterable, with CSV download.
import { T, LABELS, fmt, PREF_JA, prefName } from './i18n.js';
import { color } from './charts.js';
import { copyLink, downloadCSV } from './share.js';

const YEARS = [2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019];
const CAUSES = ['norovirus', 'campylobacter', 'anisakis', 'perfringens', 'salmonella', 'ehec', 'other_ecoli', 'staph', 'vibrio', 'cereus',
  'botulinum', 'kudoa', 'sarcocystis', 'plant_toxin', 'animal_toxin', 'chemical', 'other_virus', 'other_bacteria', 'other_parasite', 'other', 'unknown'];
const FACILITIES = ['restaurant', 'home', 'caterer', 'inn', 'workplace', 'school', 'hospital', 'shop', 'manufacturer', 'harvest_site', 'other', 'unknown'];
const LIMIT = 300;
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function parseState(hash) {
  const q = new URLSearchParams(hash.split('?')[1] || '');
  const y = parseInt(q.get('y'), 10);
  return {
    y: q.get('y') === 'all' ? '' : YEARS.includes(y) ? y : 2025,
    p: q.get('p') || '', c: CAUSES.includes(q.get('c')) ? q.get('c') : '', f: FACILITIES.includes(q.get('f')) ? q.get('f') : '',
    min: Math.max(0, parseInt(q.get('min'), 10) || 0), q: q.get('q') || '', s: q.get('s') === 'date' ? 'date' : 'pat',
    a: q.get('a') === '1',
  };
}
const hashOf = (s) => `#outbreaks?${new URLSearchParams({ y: s.y || 'all', p: s.p, c: s.c, f: s.f, min: s.min, q: s.q, s: s.s, a: s.a ? 1 : 0 })}`;

export function renderOutbreaks(root, d, lang, initial) {
  const t = T[lang], o = t.ob, L = LABELS[lang];
  const s = { ...initial };
  const intF = (v) => fmt('int', v, lang);
  const opt = (v, text, sel) => `<option value="${esc(v)}"${String(v) === String(sel) ? ' selected' : ''}>${esc(text)}</option>`;
  const placeLabel = (p) => {
    const i = PREF_JA.indexOf(p);
    if (i >= 0) return prefName(i + 1, lang);
    return lang === 'ja' ? p : ({ 国内不明: 'Japan, place unknown', 国外: 'Abroad', 国内外不明: 'Unknown' }[p] || p);
  };

  root.innerHTML = `
    <section class="ex" aria-labelledby="ob-h">
      <header class="ex-head">
        <h1 class="title small" id="ob-h">${esc(o.title)}</h1>
        <p class="lede small">${esc(o.intro)}</p>
      </header>
      <form class="ob-filters card" id="ob-form" onsubmit="return false">
        <label class="field"><span class="field-label">${esc(o.year)}</span><select id="ob-y" class="select">${opt('', o.all, s.y)}${YEARS.map((y) => opt(y, y === 2026 ? `${y} (${o.prelim})` : y, s.y)).join('')}</select></label>
        <label class="field"><span class="field-label">${esc(o.pref)}</span><select id="ob-p" class="select">${opt('', o.all, s.p)}${PREF_JA.map((p) => opt(p, placeLabel(p), s.p)).join('')}${opt('国内不明', placeLabel('国内不明'), s.p)}</select></label>
        <label class="field"><span class="field-label">${esc(o.cause)}</span><select id="ob-c" class="select">${opt('', o.all, s.c)}${CAUSES.map((c) => opt(c, L[c], s.c)).join('')}</select></label>
        <label class="field"><span class="field-label">${esc(o.facility)}</span><select id="ob-f" class="select">${opt('', o.all, s.f)}${FACILITIES.map((f) => opt(f, L[f], s.f)).join('')}</select></label>
        <label class="field"><span class="field-label">${esc(o.minPat)}</span><input id="ob-min" class="select" type="number" min="0" step="1" value="${s.min}"></label>
        <label class="field grow"><span class="field-label">${esc(o.search)}</span><input id="ob-q" class="select" type="search" value="${esc(s.q)}" placeholder="弁当, 鶏肉, ふぐ…"></label>
        <label class="field"><span class="field-label">${esc(o.sort)}</span><select id="ob-s" class="select">${opt('pat', o.sortPat, s.s)}${opt('date', o.sortDate, s.s)}</select></label>
        <label class="check grow"><input type="checkbox" id="ob-a"${s.a ? ' checked' : ''}> <span>${esc(o.includeAbroad)}</span></label>
      </form>
      <div class="card">
        <div class="card-top"><p class="card-title" id="ob-count"></p>
          <div class="tools"><div class="actions">
            <button type="button" class="act" data-act="link" title="${esc(t.copyLink)}" aria-label="${esc(t.copyLink)}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M8.5 11.5a3.5 3.5 0 0 0 5 0l2.5-2.5a3.5 3.5 0 0 0-5-5l-1 1M11.5 8.5a3.5 3.5 0 0 0-5 0L4 11a3.5 3.5 0 0 0 5 5l1-1"/></svg></button>
            <button type="button" class="act" data-act="csv" title="${esc(t.csvTitle)}">${t.csv}</button>
          </div></div></div>
        <div class="table-wrap tall"><table class="table outbreaks" id="ob-table"></table></div>
        <p class="note" id="ob-note"></p>
      </div>
    </section>`;

  const $ = (q) => root.querySelector(q);
  const filtered = () => {
    const q = s.q.trim().toLowerCase();
    const rows = d.outbreaks.filter((r) => (s.a || r.in_stats) && (!s.y || r.year === +s.y) && (!s.p || r.place === s.p) && (!s.c || r.cause === s.c)
      && (!s.f || r.facility === s.f) && r.patients >= s.min
      && (!q || `${r.food_ja} ${r.authority}`.toLowerCase().includes(q)));
    return rows.sort(s.s === 'date' ? (a, b) => b.date.localeCompare(a.date) : (a, b) => b.patients - a.patients || b.date.localeCompare(a.date));
  };

  function draw() {
    const rows = filtered();
    const pats = rows.reduce((a, r) => a + r.patients, 0), dths = rows.reduce((a, r) => a + r.deaths, 0);
    $('#ob-count').textContent = o.count.replace('{n}', intF(rows.length)).replace('{p}', intF(pats)).replace('{d}', intF(dths));
    if (!rows.length) {
      $('#ob-table').innerHTML = `<tbody><tr><td class="msg">${esc(o.none)}</td></tr></tbody>`;
    } else {
      $('#ob-table').innerHTML = `<thead><tr>${o.cols.map((c, i) => `<th scope="col"${i >= 6 ? ' class="num"' : ''}>${esc(c)}</th>`).join('')}</tr></thead>
        <tbody>${rows.slice(0, LIMIT).map((r) => `<tr${r.in_stats ? '' : ' class="abroad"'}>
          <td>${esc(r.date)}${r.preliminary ? ` <span class="badge">${esc(o.prelim)}</span>` : ''}</td>
          <td>${esc(r.authority)}</td><td>${esc(placeLabel(r.place))}</td><td>${esc(L[r.facility] || r.facility_ja)}</td>
          <td><i class="sw" style="--sw:${color(r.cause)}"></i>${esc(L[r.cause] || r.cause_ja)}</td>
          <td class="food" lang="ja">${esc(r.food_ja)}</td><td class="num">${r.eaten == null ? '—' : intF(r.eaten)}</td>
          <td class="num">${intF(r.patients)}</td><td class="num">${r.deaths ? intF(r.deaths) : ''}</td></tr>`).join('')}</tbody>`;
    }
    const notes = [];
    if (rows.length > LIMIT) notes.push(o.shown.replace('{n}', LIMIT));
    if (rows.some((r) => !r.in_stats)) notes.push(o.abroad);
    $('#ob-note').textContent = notes.join(' ');
  }

  function commit() {
    history.replaceState(null, '', `${location.pathname}${location.search}${hashOf(s)}`);
    draw();
  }

  const bind = (id, key, cast = (v) => v, ev = 'change') => $(id).addEventListener(ev, (e) => { s[key] = cast(e.target.value); commit(); });
  bind('#ob-y', 'y', (v) => (v ? +v : ''));
  bind('#ob-p', 'p');
  bind('#ob-c', 'c');
  bind('#ob-f', 'f');
  bind('#ob-min', 'min', (v) => Math.max(0, parseInt(v, 10) || 0), 'input');
  bind('#ob-q', 'q', (v) => v, 'input');
  bind('#ob-s', 's');
  $('#ob-a').addEventListener('change', (e) => { s.a = e.target.checked; commit(); });

  root.querySelectorAll('.act').forEach((btn) => btn.addEventListener('click', () => {
    if (btn.dataset.act === 'link') {
      copyLink(`${location.origin}${location.pathname}?lang=${lang}${hashOf(s)}`, t.copied, t.copyFail);
    } else {
      downloadCSV('japan-food-poisoning-outbreaks.csv', filtered(), ['year', 'date', 'authority', 'place', 'cause', 'cause_ja', 'facility',
        'facility_ja', 'food_ja', 'eaten', 'patients', 'deaths', 'preliminary', 'in_stats']);
    }
  }));

  draw();
  return { redraw() {} };
}

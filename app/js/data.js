// Loads the CSV datasets and works out the derived figures used in the report.
/* global d3 */

export const DATASETS = ['annual', 'causes', 'facilities', 'foods', 'months', 'sizes', 'prefectures', 'outbreaks'];
const round1 = (v) => Math.round(v * 10) / 10;
const pct = (a, b) => (b ? round1((100 * a) / b) : null);

export async function loadAll(base = 'data/') {
  const [meta, ...sets] = await Promise.all([
    d3.json(`${base}meta.json`),
    ...DATASETS.map((id) => d3.csv(`${base}${id}.csv`, (r) => {
      // keep text columns as text: autoType would turn codes like "1–10" or dates into other types
      const o = {};
      for (const k of Object.keys(r)) {
        const v = r[k];
        o[k] = ['category', 'cause', 'facility', 'size', 'prefecture', 'date', 'authority', 'place', 'cause_ja',
          'facility_ja', 'food_ja'].includes(k) ? v : v === '' ? null : +v;
      }
      return o;
    })),
  ]);
  const d = Object.fromEntries(DATASETS.map((id, i) => [id, sets[i]]));
  d.meta = meta;
  derive(d);
  return d;
}

// lookup helpers: d.cat('causes', 2025, 'norovirus') -> row
function derive(d) {
  const idx = {};
  ['causes', 'facilities', 'foods'].forEach((k) => {
    idx[k] = new Map(d[k].map((r) => [`${r.year}|${r.category}`, r]));
  });
  d.cat = (set, y, k) => idx[set].get(`${y}|${k}`) || { incidents: 0, patients: 0, deaths: 0 };
  d.has = (set, y, k) => idx[set].has(`${y}|${k}`);
  d.series = (set, keys, m, y0 = 1996, y1 = 2025) => d3.range(y0, y1 + 1).map((y) => {
    const row = { year: y };
    keys.forEach((k) => { row[k] = d.has(set, y, k) ? d.cat(set, y, k)[m] : null; });
    return row;
  });
  d.year = (y) => d.annual.find((r) => r.year === y);
  d.counted = d.outbreaks.filter((r) => r.in_stats === 1);

  // E. coli deaths and incidents combined (1996-97 pathogenic E. coli; EHEC + other from 1998)
  d.ecoli = (y, m) => d.cat('causes', y, 'ecoli_1996')[m] + d.cat('causes', y, 'ehec')[m] + d.cat('causes', y, 'other_ecoli')[m];

  // deaths per year by cause group
  d.deathRows = d3.range(1996, 2026).map((y) => {
    const plant = d.cat('causes', y, 'plant_toxin').deaths;
    const animal = d.cat('causes', y, 'animal_toxin').deaths;
    const ecoli = d.ecoli(y, 'deaths');
    const salmonella = d.cat('causes', y, 'salmonella').deaths;
    const total = d.cat('causes', y, 'total').deaths;
    return { year: y, plant_toxin: plant, animal_toxin: animal, ecoli, salmonella, other: total - plant - animal - ecoli - salmonella };
  });

  // cumulative by month of onset: 2025 final and 2026 preliminary
  const lastMonth = d3.max(d.counted.filter((r) => r.year === 2026), (r) => +r.date.slice(5, 7));
  const cum = (y, m) => d3.range(1, 13).map((mo) => d3.sum(d.counted.filter((r) => r.year === y && +r.date.slice(5, 7) <= mo), (r) => (m === 'incidents' ? 1 : r[m])));
  d.cumulative = (m) => {
    const a = cum(2025, m), b = cum(2026, m);
    return d3.range(1, 13).map((mo, i) => ({ month: mo, y2025: a[i], y2026: mo <= lastMonth ? b[i] : null }));
  };
  d.lastMonth2026 = lastMonth;
}

// Named numbers used in the narrative: name -> [value, format].
export function numbers(d, lang) {
  const A = (y, k) => d.year(y)[k];
  const C = (y, k, m = 'incidents') => d.cat('causes', y, k)[m];
  const F = (y, k, m = 'incidents') => d.cat('facilities', y, k)[m];
  const inc25 = A(2025, 'incidents'), pat25 = A(2025, 'patients');
  const sizes = d.sizes.filter((r) => r.year === 2025 && r.cause === 'total');
  const small = sizes.find((r) => r.size === '1–10');
  const big = sizes.filter((r) => ['101–200', '201–500', '501–1000', '1001+'].includes(r.size));
  const months = (cause, list) => {
    const rows = d.months.filter((r) => r.cause === cause && r.year >= 2016 && r.year <= 2025);
    return pct(d3.sum(rows.filter((r) => list.includes(r.month)), (r) => r.incidents), d3.sum(rows, (r) => r.incidents));
  };
  const deaths = d.deathRows;
  const ob1925 = d.counted.filter((r) => r.year >= 2019 && r.year <= 2025);
  const top = d.counted.filter((r) => r.year === 2025).sort((a, b) => b.patients - a.patients);
  const last = d.lastMonth2026;
  const ytd = (y) => d.counted.filter((r) => r.year === y && +r.date.slice(5, 7) <= last);
  const asof = new Date(`${d.meta.preliminary_reported_by}T00:00:00`);
  const asofText = lang === 'ja' ? `${asof.getFullYear()}年${asof.getMonth() + 1}月${asof.getDate()}日`
    : asof.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const monthly = (m) => d3.range(1, 13).map((mo) => d3.sum(d.months.filter((r) => r.cause === 'total' && r.month === mo && r.year >= 2016 && r.year <= 2025), (r) => r[m]) / 10);
  const incM = monthly('incidents'), patM = monthly('patients');
  const mName = (i) => (lang === 'ja' ? `${i + 1}月` : new Date(2000, i, 1).toLocaleDateString('en-GB', { month: 'long' }));
  const lo = incM.indexOf(d3.min(incM)), hi = incM.indexOf(d3.max(incM)), phi = patM.indexOf(d3.max(patM));
  const oct1721 = d3.sum(d.months.filter((r) => r.cause === 'total' && r.month === 10 && r.year >= 2017 && r.year <= 2021), (r) => r.incidents) / 5;
  return {
    oct1721: [oct1721, 'int'], nor19: [C(2019, 'norovirus'), 'int'], nor21: [C(2021, 'norovirus'), 'int'],
    inc_low: [incM[lo], 'int'], inc_low_m: [mName(lo), 'str'], inc_high: [incM[hi], 'int'], inc_high_m: [mName(hi), 'str'],
    pat_high: [patM[phi], 'int'], pat_high_m: [mName(phi), 'str'],
    pat_winter: [pct(patM[11] + patM[0] + patM[1] + patM[2], d3.sum(patM)), 'pct0'],
    inc25: [inc25, 'int'], pat25: [pat25, 'int'], dth25: [A(2025, 'deaths'), 'int'], pat24: [A(2024, 'patients'), 'int'],
    dth24: [A(2024, 'deaths'), 'int'],
    d_inc: [pct(inc25 - A(2024, 'incidents'), A(2024, 'incidents')), 'signed'],
    d_pat: [pct(pat25 - A(2024, 'patients'), A(2024, 'patients')), 'signed'],
    pat_chg: [pct(pat25 - A(2024, 'patients'), A(2024, 'patients')), 'pct'],
    inc98: [A(1998, 'incidents'), 'int'], pat96: [A(1996, 'patients'), 'int'], ecoli96: [d.ecoli(1996, 'patients'), 'int'],
    pat22: [A(2022, 'patients'), 'int'],
    vib98: [C(1998, 'vibrio'), 'int'], sal98: [C(1998, 'salmonella'), 'int'], vib25: [C(2025, 'vibrio'), 'int'], sal25: [C(2025, 'salmonella'), 'int'],
    nor25: [C(2025, 'norovirus'), 'int'], ani25: [C(2025, 'anisakis'), 'int'], cam25: [C(2025, 'campylobacter'), 'int'], ani22: [C(2022, 'anisakis'), 'int'],
    nor_inc_sh: [pct(C(2025, 'norovirus'), inc25), 'pct0'], nor_pat_sh: [pct(C(2025, 'norovirus', 'patients'), pat25), 'pct0'],
    nor_ppi: [round1(C(2025, 'norovirus', 'patients') / C(2025, 'norovirus')), 'dec'],
    ani_inc_sh: [pct(C(2025, 'anisakis'), inc25), 'pct0'], ani_pat_sh: [pct(C(2025, 'anisakis', 'patients'), pat25), 'pct0'],
    noro_pat_sh: [pct(C(2025, 'norovirus', 'patients'), pat25), 'pct'],
    nor_winter: [months('norovirus', [12, 1, 2, 3]), 'pct0'], cam_warm: [months('campylobacter', [4, 5, 6, 7, 8, 9, 10]), 'pct0'],
    rest_inc: [F(2025, 'restaurant'), 'int'], rest_sh: [pct(F(2025, 'restaurant'), inc25), 'pct0'],
    cat_inc: [F(2025, 'caterer'), 'int'], cat_pat: [F(2025, 'caterer', 'patients'), 'int'],
    cat_ppi: [Math.round(F(2025, 'caterer', 'patients') / F(2025, 'caterer')), 'int'],
    home_inc: [F(2025, 'home'), 'int'], home_pat: [F(2025, 'home', 'patients'), 'int'],
    small_inc: [small.incidents, 'int'], small_sh: [pct(small.incidents, inc25), 'pct0'],
    big_inc: [d3.sum(big, (r) => r.incidents), 'int'], big_pat: [d3.sum(big, (r) => r.patients), 'int'],
    big_sh: [pct(d3.sum(big, (r) => r.patients), pat25), 'pct0'],
    dth_total: [d3.sum(deaths, (r) => r.plant_toxin + r.animal_toxin + r.ecoli + r.salmonella + r.other), 'int'],
    dth_plant: [d3.sum(deaths, (r) => r.plant_toxin), 'int'], dth_animal: [d3.sum(deaths, (r) => r.animal_toxin), 'int'],
    dth_ecoli: [d3.sum(deaths, (r) => r.ecoli), 'int'],
    colch: [d3.sum(ob1925.filter((r) => r.food_ja.includes('イヌサフラン')), (r) => r.deaths), 'int'],
    dth_1925: [d3.sum(ob1925, (r) => r.deaths), 'int'],
    top1: [top[0].patients, 'int'],
    inc26: [ytd(2026).length, 'int'], pat26: [d3.sum(ytd(2026), (r) => r.patients), 'int'],
    inc25ytd: [ytd(2025).length, 'int'], pat25ytd: [d3.sum(ytd(2025), (r) => r.patients), 'int'],
    asof: [asofText, 'str'],
  };
}

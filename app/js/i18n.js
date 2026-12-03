// Text for both languages. Narrative strings use {name} placeholders filled with numbers from the data.

export const LANGS = ['ja', 'en'];
const STORE_KEY = 'fs-lang';

export function initialLang() {
  const q = new URLSearchParams(location.search).get('lang');
  if (LANGS.includes(q)) return q;
  try {
    const saved = localStorage.getItem(STORE_KEY);
    if (LANGS.includes(saved)) return saved;
  } catch (e) { /* storage blocked */ }
  return (navigator.language || '').toLowerCase().startsWith('ja') ? 'ja' : 'en';
}

export function saveLang(lang) {
  try { localStorage.setItem(STORE_KEY, lang); } catch (e) { /* storage blocked */ }
}

// ───────────────────────────────────────────── category labels
export const LABELS = {
  en: {
    // causes
    total: 'All causes', bacteria: 'Bacteria', virus: 'Viruses', parasite: 'Parasites', chemical: 'Chemicals',
    natural: 'Natural toxins', norovirus: 'Norovirus', campylobacter: 'Campylobacter', anisakis: 'Anisakis',
    salmonella: 'Salmonella', vibrio: 'Vibrio parahaemolyticus', ehec: 'EHEC (e.g. O157)', other_ecoli: 'Other pathogenic E. coli',
    ecoli_1996: 'Pathogenic E. coli (1996–97)', ecoli: 'E. coli (EHEC and other)', perfringens: 'Clostridium perfringens',
    staph: 'Staphylococcus aureus', cereus: 'Bacillus cereus', botulinum: 'Botulinum', yersinia: 'Yersinia',
    nag_vibrio: 'Non-O1 Vibrio cholerae', cholera: 'Cholera', shigella: 'Shigella', typhoid: 'Typhoid', paratyphoid: 'Paratyphoid A',
    other_bacteria: 'Other bacteria', other_virus: 'Other viruses', kudoa: 'Kudoa', sarcocystis: 'Sarcocystis',
    other_parasite: 'Other parasites', plant_toxin: 'Plant toxins', animal_toxin: 'Animal toxins', other: 'Other', unknown: 'Unknown',
    // facilities
    restaurant: 'Restaurants', home: 'Homes', caterer: 'Caterers', inn: 'Inns and hotels', workplace: 'Workplaces',
    school: 'Schools', hospital: 'Hospitals', shop: 'Shops', manufacturer: 'Manufacturers', harvest_site: 'Harvest sites',
    peddler: 'Peddlers',
    // foods
    seafood: 'Fish and shellfish', shellfish: 'Shellfish', pufferfish: 'Pufferfish', other_seafood: 'Other seafood',
    processed_seafood: 'Processed seafood', meat: 'Meat', eggs: 'Eggs', dairy: 'Dairy', grains: 'Grains',
    vegetables: 'Vegetables', beans: 'Beans', mushrooms: 'Mushrooms', other_vegetables: 'Other vegetables',
    confectionery: 'Confectionery', mixed_dishes: 'Mixed dishes', other_food_identified: 'Other (food identified)',
    other_meal_identified: 'Other (meal identified)',
    // measures and misc
    incidents: 'Incidents', patients: 'Patients', deaths: 'Deaths',
  },
  ja: {
    total: '総数', bacteria: '細菌', virus: 'ウイルス', parasite: '寄生虫', chemical: '化学物質', natural: '自然毒',
    norovirus: 'ノロウイルス', campylobacter: 'カンピロバクター', anisakis: 'アニサキス', salmonella: 'サルモネラ属菌',
    vibrio: '腸炎ビブリオ', ehec: '腸管出血性大腸菌', other_ecoli: 'その他の病原大腸菌', ecoli_1996: '病原大腸菌（1996〜97年）',
    ecoli: '病原大腸菌（腸管出血性ほか）', perfringens: 'ウエルシュ菌', staph: 'ぶどう球菌', cereus: 'セレウス菌',
    botulinum: 'ボツリヌス菌', yersinia: 'エルシニア', nag_vibrio: 'ナグビブリオ', cholera: 'コレラ菌', shigella: '赤痢菌',
    typhoid: 'チフス菌', paratyphoid: 'パラチフスA菌', other_bacteria: 'その他の細菌', other_virus: 'その他のウイルス',
    kudoa: 'クドア', sarcocystis: 'サルコシスティス', other_parasite: 'その他の寄生虫', plant_toxin: '植物性自然毒',
    animal_toxin: '動物性自然毒', other: 'その他', unknown: '不明',
    restaurant: '飲食店', home: '家庭', caterer: '仕出屋', inn: '旅館', workplace: '事業場', school: '学校', hospital: '病院',
    shop: '販売店', manufacturer: '製造所', harvest_site: '採取場所', peddler: '行商',
    seafood: '魚介類', shellfish: '貝類', pufferfish: 'ふぐ', other_seafood: 'その他の魚介類', processed_seafood: '魚介類加工品',
    meat: '肉類', eggs: '卵類', dairy: '乳類', grains: '穀類', vegetables: '野菜類', beans: '豆類', mushrooms: 'きのこ類',
    other_vegetables: 'その他の野菜', confectionery: '菓子類', mixed_dishes: '複合調理食品', other_food_identified: 'その他（食品特定）',
    other_meal_identified: 'その他（食事特定）',
    incidents: '事件数', patients: '患者数', deaths: '死者数',
  },
};

// Short names for narrow screens
export const SHORT = {
  en: { perfringens: 'C. perfringens', vibrio: 'V. parahaem.', ehec: 'EHEC', staph: 'S. aureus', plant_toxin: 'Plant toxins', animal_toxin: 'Animal toxins' },
  ja: {},
};

export const SIZE_LABEL = (band, lang) => (lang === 'ja'
  ? (band === '1001+' ? '1,001人以上' : band.replace('–', '〜') + '人')
  : (band === '1001+' ? '1,001 or more' : band));

export const MONTHS = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  ja: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
};

// ───────────────────────────────────────────── number formatting
const n0 = (v) => Math.round(v).toLocaleString('en-US');
export function fmt(kind, v, lang) {
  if (v == null || Number.isNaN(v)) return '—';
  switch (kind) {
    case 'int': return n0(v);
    case 'dec': return (+v).toFixed(1);
    case 'pct': return (+v).toFixed(1) + '%';
    case 'pct0': return Math.round(v) + '%';
    case 'signed': return (v > 0 ? '+' : v < 0 ? '−' : '±') + Math.abs(v).toFixed(1) + '%';
    case 'year': return lang === 'ja' ? `${v}年` : String(v);
    default: return String(v);
  }
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function tpl(str, vals, lang) {
  return esc(str).replace(/\{(\w+)\}/g, (m, k) => {
    if (!(k in vals)) return m;
    const [v, kind] = vals[k];
    return `<b class="n">${esc(fmt(kind, v, lang))}</b>`;
  });
}

// ───────────────────────────────────────────── interface and narrative
export const T = {
  en: {
    appName: 'Food Poisoning in Japan',
    appSub: 'MHLW statistics, 1981–2026',
    navReport: 'Report', navExplorer: 'Data explorer', navOutbreaks: 'Outbreaks',
    langSwitch: '日本語', langSwitchLabel: 'Switch to Japanese',
    install: 'Install app',
    copyLink: 'Copy link', copied: 'Link copied', copyFail: 'Copy this link:',
    png: 'PNG', csv: 'CSV', pngTitle: 'Download chart as PNG', csvTitle: 'Download data as CSV',
    loading: 'Loading data…', loadError: 'The data could not be loaded. Check your connection and reload.',
    offlineReady: 'Saved for offline use',
    source: 'Source: MHLW Food Poisoning Statistics (食中毒統計調査, e-Stat) and MHLW 食中毒統計資料.',
    footer: 'Data: Ministry of Health, Labour and Welfare. Built from public e-Stat and MHLW tables.',
    repo: 'Source code and data',

    eyebrow: 'Food Poisoning Statistics · 食中毒統計 · Ministry of Health, Labour and Welfare',
    title: 'Food poisoning in Japan, 1981–2025',
    lede: 'In 2025, {inc25} food poisoning incidents made {pat25} people ill in Japan, {pat_chg} more than in 2024 and the most since 2012. Norovirus outbreaks in winter, many linked to bento boxes, account for most of the rise.',
    meta: 'Final data for 2025, corrected by MHLW on 30 September and 7 October 2026. 2026 figures are preliminary.',
    kpi: {
      incidents: ['Incidents, 2025', '{d} vs 2024'],
      patients: ['Patients, 2025', '{d} vs 2024'],
      deaths: ['Deaths, 2025', '{dth24} in 2024'],
      noro: ['Patients due to norovirus', 'of all patients in 2025'],
      prelim: ['Incidents reported in 2026', '{pat26} patients, preliminary to {asof}'],
    },
    toc: ['Long-run trend', 'Causes over time', 'Incidents vs patients', 'Seasons', 'Where', 'Outbreak size', 'Deaths', 'Largest outbreaks', '2026 so far'],
    figure: 'Figure',
    s1: {
      h: 'More people fell ill in 2025 than in any year since 2012',
      p: [
        'MHLW recorded {inc25} incidents in 2025, with {pat25} patients and {dth25} deaths. Patients rose by {pat_chg} from {pat24} in 2024.',
        'Over the longer run, incidents peaked at {inc98} in 1998 and patients at {pat96} in 1996, when pathogenic E. coli alone made {ecoli96} people ill. The low point was 2022, with {pat22} patients.',
      ],
      card: 'Food poisoning per year, 1981–2025',
      modes: ['Patients', 'Incidents', 'Deaths'],
      note: 'Red bar: the highest year for the measure shown. 1996–1999 are MHLW\'s revised totals; the e-Stat tables for those years are slightly lower.',
    },
    s2: {
      h: 'Norovirus and parasites have replaced Vibrio and Salmonella as the main causes',
      p: [
        'In 1998, Vibrio parahaemolyticus caused {vib98} incidents and Salmonella {sal98}. By 2025 they caused {vib25} and {sal25}.',
        'Norovirus led in 2025 with {nor25} incidents, followed by Anisakis ({ani25}) and Campylobacter ({cam25}). Anisakis, a parasite in raw fish, has been counted separately only since 2013 and peaked at {ani22} incidents in 2022.',
      ],
      card: 'Food poisoning by cause, 1996–2025',
      modes: ['Incidents', 'Patients'],
      note: 'Norovirus was reported as "small round-structured virus" (小型球形ウイルス) until 2003. Parasites have had their own category since 2013. EHEC has been counted separately since 1998.',
    },
    s3: {
      h: 'Norovirus caused two in five incidents but three in four patients',
      p: ['Causes differ in scale. In 2025 norovirus caused {nor_inc_sh} of incidents and {nor_pat_sh} of patients, an average of {nor_ppi} patients per incident. Anisakis caused {ani_inc_sh} of incidents but only {ani_pat_sh} of patients: almost every case was a single person.'],
      card: 'Share of incidents and of patients by cause, 2025',
      legend: ['Share of incidents', 'Share of patients'],
      note: '',
    },
    s4: {
      h: 'Food poisoning happens all year, but winter brings the most patients',
      p: [
        'Across all causes, incidents are spread fairly evenly through the year, from {inc_low} a month on average in {inc_low_m} to {inc_high} in {inc_high_m}. Patients are far more seasonal: {pat_winter} fall ill between December and March, and {pat_high_m} has the most, {pat_high} a month on average, because winter norovirus outbreaks are large.',
        'The busiest month for incidents depends on the years you average. March leads for 2016–2025, but October led for 2017–2021 ({oct1721} a month), years that include the pandemic-era dip in norovirus, a mostly winter illness, from {nor19} incidents in 2019 to {nor21} in 2021. Single years have peaked in every season, so no month is consistently the riskiest by number of incidents.',
        'By cause, December to March accounted for {nor_winter} of norovirus incidents in 2016–2025, while April to October accounted for {cam_warm} of Campylobacter incidents. Anisakis is reported all year. Plant toxins peak in April and October, the seasons for foraging wild greens and mushrooms.',
      ],
      card: 'Food poisoning per month by cause',
      period: 'Years', from: 'First year', to: 'Last year', avgWord: 'average',
      allCauses: 'All causes',
      note: 'By month of onset. The All causes row includes causes not listed below and is shaded on its own scale; the other rows share one scale. A single large outbreak can pull a monthly average up, as in February 2025.',
    },
    s5: {
      h: 'Restaurants account for most incidents; caterers\' outbreaks are the largest',
      p: ['In 2025, {rest_inc} incidents ({rest_sh}) were traced to restaurants. Caterers (仕出屋) had only {cat_inc} incidents but {cat_pat} patients, an average of {cat_ppi} per incident. Food poisoning at home is mostly small: {home_inc} incidents and {home_pat} patients.'],
      card: 'Food poisoning by facility, 2025',
      note: 'Facility where the food was prepared or served (原因施設). Sorted by incidents.',
      perIncident: 'Patients per incident',
    },
    s6: {
      h: 'Most incidents are small, but 39 large outbreaks caused two in five illnesses',
      p: ['{small_inc} of the {inc25} incidents in 2025 ({small_sh}) involved ten or fewer patients. The {big_inc} outbreaks with more than 100 patients accounted for {big_pat} patients, {big_sh} of the total.'],
      card: 'Incidents and patients by outbreak size, 2025',
      note: 'Outbreak size is the number of patients in one incident.',
    },
    s7: {
      h: 'Since 1996, poisonous plants, animal toxins and E. coli have caused most deaths',
      p: [
        '{dth_total} people died of food poisoning from 1996 to 2025. Plant toxins, including poisonous mushrooms, caused {dth_plant}, animal toxins such as pufferfish poison {dth_animal}, and pathogenic E. coli {dth_ecoli}.',
        'Autumn crocus (イヌサフラン), a garden plant often mistaken for edible wild greens, caused {colch} of the {dth_1925} deaths listed in the outbreak records for 2019–2025.',
      ],
      card: 'Deaths per year by cause, 1996–2025',
      none: 'No deaths',
      note: 'Pathogenic E. coli includes EHEC (from 1998) and all pathogenic E. coli in 1996–1997.',
    },
    s8: {
      h: 'Nine of 2025\'s ten largest outbreaks were viral, led by bento from caterers',
      p: ['The largest, in Hyogo Prefecture on 8 February, made {top1} people ill after a caterer\'s bento. Five of the ten were traced to caterers.'],
      card: 'The ten largest outbreaks of 2025',
      cols: ['Onset', 'Reported by', 'Facility', 'Cause', 'Food', 'Patients'],
      note: 'Food descriptions are as published by MHLW, in Japanese. The full list is in the Outbreaks tab.',
    },
    s9: {
      h: 'Fewer cases have been reported for 2026 so far than for 2025',
      p: ['Preliminary reports for 2026 received by {asof} list {inc26} incidents and {pat26} patients. For the same months of 2025 the final count is {inc25ytd} incidents and {pat25ytd} patients. Preliminary counts can rise as late reports arrive, and 2025 had an unusually severe norovirus season.'],
      card: 'Cumulative total by month of onset: 2026 (preliminary) and 2025',
      modes: ['Patients', 'Incidents'],
      series: ['2025 (final)', '2026 (preliminary)'],
      note: 'Counts by month of onset from the outbreak lists, excluding cases abroad or of unknown country, as in the official totals.',
    },
    about: {
      summary: 'About the data: sources, method and caveats',
      sources: 'Sources',
      sourceItems: [
        'MHLW, Food Poisoning Statistics (食中毒統計調査, statistics code 00450191), tables 1, 2, 3, 12 and 16 for 1996–2025, via e-Stat.',
        'MHLW, 食中毒統計資料: year-by-year summary (年次別食中毒発生状況, 1981–2025), 2025 tables, outbreak lists (食中毒発生事例) for 2019–2025 and the 2026 preliminary list.',
      ],
      method: 'Method',
      methodItems: [
        'Totals per year come from MHLW\'s summary workbook. Breakdowns by cause, facility, food, month and outbreak size come from the e-Stat tables; they match the summary exactly from 2000.',
        'Category names that changed over time are joined: for example 小型球形ウイルス (to 2003) and ノロウイルス (from 2004) are both norovirus.',
        'Outbreak lists are filtered to cases in Japan, as in the official totals. With that filter they match the totals for 2019–2025, except one 2024 health-food case from Osaka City that the totals include but the list only notes.',
        'Shares, changes, averages and cumulative totals are worked out from the published counts.',
      ],
      caveats: 'Caveats',
      caveatItems: [
        'Counts depend on doctors reporting cases and health centres confirming them, so they understate how often people get ill from food.',
        'Categories are not stable over time: parasites were added in 2013 and EHEC was split out in 1998.',
        'The 2026 list is preliminary and covers reports received by MHLW up to the date shown.',
        'MHLW corrected some 2025 tables on 30 September and 7 October 2026; the data here include those corrections.',
      ],
    },
    ex: {
      title: 'Data explorer',
      intro: 'Choose a breakdown, categories, measure and years (1996–2025), or compare prefectures.',
      tabs: ['Trends', 'Prefectures'],
      dim: 'Breakdown', dims: ['Cause', 'Facility', 'Food'],
      cats: 'Categories', measure: 'Measure', from: 'From', to: 'To', year: 'Year', group: 'Cause group',
      pick: 'Pick at least one category.',
      summary: '{series}: {a} in {y0}, {b} in {y1}.',
      tableYear: 'Year', tablePref: 'Prefecture',
      chartTime: '{measure} by {dim}, {y0}–{y1}',
      chartPref: '{measure} by prefecture, {year} ({group})',
      reset: 'Reset',
    },
    ob: {
      title: 'Outbreaks',
      intro: 'Every reported outbreak from 2019 to 2026 (2026 preliminary). Search by food, filter by year, prefecture, cause or facility.',
      year: 'Year', all: 'All', pref: 'Prefecture', cause: 'Cause', facility: 'Facility', minPat: 'Minimum patients',
      search: 'Search food or reporting authority', sort: 'Sort', sortPat: 'Most patients', sortDate: 'Newest',
      count: 'Outbreaks: {n} · patients: {p} · deaths: {d}', shown: 'Showing the first {n}.',
      cols: ['Onset', 'Reported by', 'Place', 'Facility', 'Cause', 'Food', 'Ate', 'Patients', 'Deaths'],
      prelim: 'preliminary', abroad: 'Includes cases abroad or of unknown country, which the official totals leave out.',
      includeAbroad: 'Include cases abroad or of unknown country',
      none: 'No outbreaks match these filters.',
    },
  },

  ja: {
    appName: '日本の食中毒統計',
    appSub: '厚生労働省 食中毒統計 1981〜2026年',
    navReport: 'レポート', navExplorer: 'データ探索', navOutbreaks: '事件一覧',
    langSwitch: 'English', langSwitchLabel: '英語に切り替え',
    install: 'アプリをインストール',
    copyLink: 'リンクをコピー', copied: 'リンクをコピーしました', copyFail: 'このリンクをコピーしてください：',
    png: 'PNG', csv: 'CSV', pngTitle: 'グラフをPNGで保存', csvTitle: 'データをCSVで保存',
    loading: 'データを読み込んでいます…', loadError: 'データを読み込めませんでした。接続を確認して再読み込みしてください。',
    offlineReady: 'オフラインでも利用できます',
    source: '出典：厚生労働省「食中毒統計調査」（e-Stat）、「食中毒統計資料」',
    footer: 'データ：厚生労働省。e-Statおよび厚生労働省の公開統計表から作成。',
    repo: 'ソースコードとデータ',

    eyebrow: '食中毒統計 · 厚生労働省',
    title: '日本の食中毒 1981〜2025年',
    lede: '2025年の食中毒は{inc25}件、患者数は{pat25}人で、2024年より{pat_chg}増え、2012年以来の多さとなりました。増加の主な要因は冬のノロウイルスによる集団発生で、その多くは弁当によるものでした。',
    meta: '2025年は確定値（2026年9月30日・10月7日の訂正を反映）。2026年は速報値。',
    kpi: {
      incidents: ['事件数（2025年）', '2024年比 {d}'],
      patients: ['患者数（2025年）', '2024年比 {d}'],
      deaths: ['死者数（2025年）', '2024年は{dth24}人'],
      noro: ['ノロウイルスによる患者の割合', '2025年の患者数全体に占める割合'],
      prelim: ['2026年の報告事件数', '患者{pat26}人、{asof}までの速報'],
    },
    toc: ['長期推移', '病因物質の推移', '事件数と患者数', '季節', '原因施設', '事件の規模', '死者', '大規模事件', '2026年の状況'],
    figure: '図',
    s1: {
      h: '2025年の患者数は2012年以来の多さ',
      p: [
        '2025年の食中毒は{inc25}件、患者{pat25}人、死者{dth25}人でした。患者数は2024年の{pat24}人から{pat_chg}増えました。',
        '長期的には、事件数は1998年の{inc98}件、患者数は1996年の{pat96}人が最多です。1996年は病原大腸菌だけで{ecoli96}人の患者が出ました。最も少なかったのは2022年の{pat22}人です。',
      ],
      card: '食中毒の年次推移 1981〜2025年',
      modes: ['患者数', '事件数', '死者数'],
      note: '赤は表示中の指標が最も多かった年。1996〜1999年は厚生労働省の改訂後の数値で、同年のe-Stat統計表の数値よりわずかに多い。',
    },
    s2: {
      h: '主な病因物質は腸炎ビブリオ・サルモネラからノロウイルスと寄生虫へ',
      p: [
        '1998年は腸炎ビブリオが{vib98}件、サルモネラ属菌が{sal98}件でしたが、2025年はそれぞれ{vib25}件、{sal25}件まで減りました。',
        '2025年に最も多かったのはノロウイルスの{nor25}件で、アニサキス（{ani25}件）、カンピロバクター（{cam25}件）が続きます。生の魚介類に寄生するアニサキスは2013年から別に集計されており、2022年の{ani22}件が最多です。',
      ],
      card: '病因物質別にみた食中毒 1996〜2025年',
      modes: ['事件数', '患者数'],
      note: 'ノロウイルスは2003年まで「小型球形ウイルス」として集計。寄生虫は2013年から独立した分類。腸管出血性大腸菌は1998年から別集計。',
    },
    s3: {
      h: 'ノロウイルスは事件数の約4割、患者数の約4分の3',
      p: ['病因物質によって規模が大きく異なります。2025年、ノロウイルスは事件数の{nor_inc_sh}、患者数の{nor_pat_sh}を占め、1件あたり平均{nor_ppi}人の患者が出ました。アニサキスは事件数の{ani_inc_sh}を占める一方、患者数では{ani_pat_sh}にとどまり、ほぼすべてが患者1人の事例でした。'],
      card: '病因物質別にみた事件数と患者数の割合 2025年',
      legend: ['事件数の割合', '患者数の割合'],
      note: '',
    },
    s4: {
      h: '食中毒は一年中起きるが、患者が最も多いのは冬',
      p: [
        'すべての病因物質の合計では、事件数は年間を通して比較的均等で、月平均で最も少ない{inc_low_m}の{inc_low}件から、最も多い{inc_high_m}の{inc_high}件までです。一方、患者数は季節による差が大きく、{pat_winter}が12〜3月に発病し、月平均では{pat_high_m}が最多の{pat_high}人です。冬のノロウイルスの事件は規模が大きいためです。',
        '事件数が最も多い月は、平均をとる期間によって変わります。2016〜2025年の平均では3月が最多ですが、2017〜2021年では10月が最多（月{oct1721}件）でした。この期間には、主に冬に流行するノロウイルスの事件が2019年の{nor19}件から2021年の{nor21}件へと減ったコロナ禍の年が含まれます。年ごとの最多月は季節を問わず変わっており、事件数でみて一貫して最も危険な月はありません。',
        '病因物質別では、2016〜2025年のノロウイルスの事件の{nor_winter}が12〜3月に、カンピロバクターの事件の{cam_warm}が4〜10月に発生しています。アニサキスは通年で報告されます。植物性自然毒は山菜ときのこの季節にあたる4月と10月に多くなります。',
      ],
      card: '病因物質別・月別の食中毒',
      period: '期間', from: '開始年', to: '終了年', avgWord: '平均',
      allCauses: '総数',
      note: '発病月別。「総数」はすべての病因物質の合計で、下に挙げていない病因物質も含み、色の濃さはこの行だけの最大値に対する相対値（他の行は共通の目盛り）。2025年2月のように、1件の大規模事件で月平均が大きく上がることがあります。',
    },
    s5: {
      h: '事件の多くは飲食店、最も規模が大きいのは仕出屋',
      p: ['2025年は{rest_inc}件（{rest_sh}）が飲食店によるものでした。仕出屋は{cat_inc}件にとどまる一方、患者は{cat_pat}人で、1件あたり平均{cat_ppi}人です。家庭での食中毒は小規模なものが多く、{home_inc}件・患者{home_pat}人でした。'],
      card: '原因施設別にみた食中毒 2025年',
      note: '原因施設は原因食品を調理・提供した施設。事件数の多い順。',
      perIncident: '1件あたり患者数',
    },
    s6: {
      h: '大半は小規模だが、39件の大規模事件が患者の約4割を占める',
      p: ['2025年の{inc25}件のうち{small_inc}件（{small_sh}）は患者10人以下でした。一方、患者100人を超えた{big_inc}件の患者は{big_pat}人で、全体の{big_sh}を占めます。'],
      card: '患者規模別にみた事件数と患者数 2025年',
      note: '患者規模は1事件あたりの患者数。',
    },
    s7: {
      h: '1996年以降の死者の多くは植物性・動物性自然毒と病原大腸菌',
      p: [
        '1996〜2025年に食中毒で亡くなった人は{dth_total}人です。毒きのこを含む植物性自然毒で{dth_plant}人、ふぐ毒などの動物性自然毒で{dth_animal}人、病原大腸菌で{dth_ecoli}人が亡くなりました。',
        '2019〜2025年の事件一覧に記載された死者{dth_1925}人のうち{colch}人は、食用の山菜と間違えられやすい園芸植物のイヌサフランによるものです。',
      ],
      card: '病因物質別にみた死者数の推移 1996〜2025年',
      none: '死者なし',
      note: '病原大腸菌は腸管出血性大腸菌（1998年以降）と、1996〜1997年の病原大腸菌の合計。',
    },
    s8: {
      h: '2025年の大規模事件上位10件のうち9件がウイルス、首位は仕出屋の弁当',
      p: ['最大の事件は2月8日に兵庫県で発生し、仕出屋の弁当で{top1}人が発症しました。上位10件のうち5件が仕出屋によるものです。'],
      card: '2025年の患者数上位10件',
      cols: ['発病日', '報告自治体', '原因施設', '病因物質', '原因食品', '患者数'],
      note: '原因食品は厚生労働省の公表どおり。全件は「事件一覧」で確認できます。',
    },
    s9: {
      h: '2026年はこれまでのところ2025年より報告が少ない',
      p: ['{asof}までに報告された2026年の速報では、事件{inc26}件、患者{pat26}人です。2025年の同じ期間の確定値は{inc25ytd}件、{pat25ytd}人でした。速報値は遅れて届く報告で増えることがあり、また2025年はノロウイルスの流行が大きかった年です。'],
      card: '発病月別の累計：2026年（速報）と2025年',
      modes: ['患者数', '事件数'],
      series: ['2025年（確定）', '2026年（速報）'],
      note: '事件一覧から発病月別に集計。公表総数と同じく、国外・国内外不明の事例は除く。',
    },
    about: {
      summary: 'データについて：出典・方法・注意点',
      sources: '出典',
      sourceItems: [
        '厚生労働省「食中毒統計調査」（政府統計コード00450191）第1・2・3・12・16表、1996〜2025年、e-Stat掲載。',
        '厚生労働省「食中毒統計資料」：年次別食中毒発生状況（1981〜2025年）、令和7年食中毒発生状況、食中毒発生事例（2019〜2025年）、令和8年食中毒発生事例（速報）。',
      ],
      method: '方法',
      methodItems: [
        '年ごとの総数は年次別食中毒発生状況、病因物質・原因施設・原因食品・月・患者規模別の内訳はe-Statの統計表による。両者は2000年以降完全に一致する。',
        '名称が変わった分類は統合した（例：小型球形ウイルス〔2003年まで〕とノロウイルス〔2004年から〕）。',
        '事件一覧は公表総数と同じく国内の事例に限定。2019〜2025年の総数と一致する（2024年は総数に含まれ一覧では注記のみの大阪市の健康食品の事例1件を除く）。',
        '割合、変化率、平均、累計は公表値から算出。',
      ],
      caveats: '注意点',
      caveatItems: [
        '医師の届出と保健所の調査で確定した事例のみが計上されるため、実際に食品が原因で体調を崩した人の数より少なくなります。',
        '分類は年によって異なります。寄生虫は2013年に追加、腸管出血性大腸菌は1998年に分離。',
        '2026年は速報で、表示した日までに厚生労働省に報告された事例です。',
        '2025年の一部の表は2026年9月30日と10月7日に訂正されており、本サイトは訂正後の数値です。',
      ],
    },
    ex: {
      title: 'データ探索',
      intro: '分類、項目、指標、期間（1996〜2025年）を選ぶか、都道府県を比較できます。',
      tabs: ['推移', '都道府県'],
      dim: '分類', dims: ['病因物質', '原因施設', '原因食品'],
      cats: '項目', measure: '指標', from: '開始年', to: '終了年', year: '年', group: '病因物質',
      pick: '項目を1つ以上選んでください。',
      summary: '{series}：{y0} {a} → {y1} {b}',
      tableYear: '年', tablePref: '都道府県',
      chartTime: '{dim}別{measure}（{y0}〜{y1}年）',
      chartPref: '都道府県別{measure}（{year}年・{group}）',
      reset: 'リセット',
    },
    ob: {
      title: '事件一覧',
      intro: '2019〜2026年に報告されたすべての食中毒事件（2026年は速報）。原因食品で検索し、年・都道府県・病因物質・原因施設で絞り込めます。',
      year: '年', all: 'すべて', pref: '発生場所', cause: '病因物質', facility: '原因施設', minPat: '患者数の下限',
      search: '原因食品・報告自治体で検索', sort: '並び順', sortPat: '患者数の多い順', sortDate: '新しい順',
      count: '{n}件・患者{p}人・死者{d}人', shown: '最初の{n}件を表示しています。',
      cols: ['発病日', '報告自治体', '発生場所', '原因施設', '病因物質', '原因食品', '摂食者数', '患者数', '死者数'],
      prelim: '速報', abroad: '国外・国内外不明の事例を含みます（公表総数には含まれません）。',
      includeAbroad: '国外・国内外不明の事例を含める',
      none: '条件に合う事件はありません。',
    },
  },
};

export const PREF_EN = ['Hokkaido', 'Aomori', 'Iwate', 'Miyagi', 'Akita', 'Yamagata', 'Fukushima', 'Ibaraki', 'Tochigi', 'Gunma',
  'Saitama', 'Chiba', 'Tokyo', 'Kanagawa', 'Niigata', 'Toyama', 'Ishikawa', 'Fukui', 'Yamanashi', 'Nagano', 'Gifu', 'Shizuoka',
  'Aichi', 'Mie', 'Shiga', 'Kyoto', 'Osaka', 'Hyogo', 'Nara', 'Wakayama', 'Tottori', 'Shimane', 'Okayama', 'Hiroshima',
  'Yamaguchi', 'Tokushima', 'Kagawa', 'Ehime', 'Kochi', 'Fukuoka', 'Saga', 'Nagasaki', 'Kumamoto', 'Oita', 'Miyazaki',
  'Kagoshima', 'Okinawa'];
export const PREF_JA = ['北海道', '青森県', '岩手県', '宮城県', '秋田県', '山形県', '福島県', '茨城県', '栃木県', '群馬県', '埼玉県', '千葉県',
  '東京都', '神奈川県', '新潟県', '富山県', '石川県', '福井県', '山梨県', '長野県', '岐阜県', '静岡県', '愛知県', '三重県', '滋賀県',
  '京都府', '大阪府', '兵庫県', '奈良県', '和歌山県', '鳥取県', '島根県', '岡山県', '広島県', '山口県', '徳島県', '香川県', '愛媛県',
  '高知県', '福岡県', '佐賀県', '長崎県', '熊本県', '大分県', '宮崎県', '鹿児島県', '沖縄県'];
export const prefName = (code, lang) => (lang === 'ja' ? PREF_JA[code - 1] : PREF_EN[code - 1]);

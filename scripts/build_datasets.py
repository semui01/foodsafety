#!/usr/bin/env python3
"""Build the app's datasets (data/*.csv) from the raw tables in data/raw/.

Every count is copied from an official table; nothing is estimated. Category names that changed over
the years are mapped to one key each (for example 小型球形ウイルス, 1996-2003, and ノロウイルス, 2004 on,
are both "norovirus").

Run:  python3 scripts/build_datasets.py   (after scripts/fetch_sources.py)
"""
import csv
import datetime as dt
import pathlib
import re
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from tables import read_table, wide_columns  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parent.parent
RAW = ROOT / "data" / "raw"
OUT = ROOT / "data"
YEARS = range(1996, 2026)

PREFECTURES = ["北海道", "青森県", "岩手県", "宮城県", "秋田県", "山形県", "福島県", "茨城県", "栃木県", "群馬県",
               "埼玉県", "千葉県", "東京都", "神奈川県", "新潟県", "富山県", "石川県", "福井県", "山梨県", "長野県",
               "岐阜県", "静岡県", "愛知県", "三重県", "滋賀県", "京都府", "大阪府", "兵庫県", "奈良県", "和歌山県",
               "鳥取県", "島根県", "岡山県", "広島県", "山口県", "徳島県", "香川県", "愛媛県", "高知県", "福岡県",
               "佐賀県", "長崎県", "熊本県", "大分県", "宮崎県", "鹿児島県", "沖縄県"]

# (group, item) label in the e-Stat tables -> key. Items are compared without spaces.
CAUSES = {
    ("総数", ""): "total",
    ("細菌", "総数"): "bacteria", ("細菌", "サルモネラ菌属"): "salmonella", ("細菌", "サルモネラ属菌"): "salmonella",
    ("細菌", "ぶどう球菌"): "staph", ("細菌", "ボツリヌス菌"): "botulinum", ("細菌", "腸炎ビブリオ"): "vibrio",
    ("細菌", "腸管出血性大腸菌（ＶＴ産生）"): "ehec", ("細菌", "その他の病原大腸菌"): "other_ecoli",
    ("病原大腸菌", ""): "ecoli_1996", ("細菌", "ウェルシュ菌"): "perfringens", ("細菌", "ウエルシュ菌"): "perfringens",
    ("細菌", "セレウス菌"): "cereus", ("細菌", "エルシニア・エンテロコリチカ"): "yersinia",
    ("細菌", "カンピロバクター・ジェジュニ／コリ"): "campylobacter", ("細菌", "ナグビブリオ"): "nag_vibrio",
    ("細菌", "コレラ菌"): "cholera", ("細菌", "赤痢菌"): "shigella", ("細菌", "チフス菌"): "typhoid",
    ("細菌", "パラチフスＡ菌"): "paratyphoid", ("細菌", "その他の細菌"): "other_bacteria",
    ("ウイルス", "総数"): "virus", ("ウイルス", "小型球形ウイルス"): "norovirus", ("ウイルス", "ノロウイルス"): "norovirus",
    ("ウイルス", "その他のウイルス"): "other_virus",
    ("寄生虫", "総数"): "parasite", ("寄生虫", "クドア"): "kudoa", ("寄生虫", "サルコシスティス"): "sarcocystis",
    ("寄生虫", "アニサキス"): "anisakis", ("寄生虫", "その他の寄生虫"): "other_parasite",
    ("化学物質", "総数"): "chemical", ("化学物質", "化学物質"): "chemical",
    ("自然毒", "総数"): "natural", ("自然毒", "植物性自然毒"): "plant_toxin", ("自然毒", "動物性自然毒"): "animal_toxin",
    ("その他", ""): "other", ("不明", ""): "unknown",
}
FACILITIES = {"家庭": "home", "事業場": "workplace", "学校": "school", "病院": "hospital", "旅館": "inn",
              "飲食店": "restaurant", "販売店": "shop", "製造所": "manufacturer", "仕出屋": "caterer",
              "採取場所": "harvest_site", "行商": "peddler", "その他": "other", "不明": "unknown", "総数": "total"}
FOODS = {
    ("総数", ""): "total", ("魚介類", "総数"): "seafood", ("魚介類", "貝類"): "shellfish", ("魚介類", "ふぐ"): "pufferfish",
    ("魚介類", "その他"): "other_seafood", ("魚介類加工品", "総数"): "processed_seafood",
    ("肉類及びその加工品", ""): "meat", ("卵類及びその加工品", ""): "eggs", ("乳類及びその加工品", ""): "dairy",
    ("穀類及びその加工品", ""): "grains", ("野菜及びその加工品", "総数"): "vegetables", ("野菜及びその加工品", "豆類"): "beans",
    ("野菜及びその加工品", "きのこ類"): "mushrooms", ("野菜及びその加工品", "その他"): "other_vegetables",
    ("菓子類", ""): "confectionery", ("複合調理食品", ""): "mixed_dishes",
    ("その他", ""): "other", ("その他", "総数"): "other", ("その他", "食品特定"): "other_food_identified",
    ("その他", "食事特定"): "other_meal_identified", ("不明", ""): "unknown",
}
MAIN_CAUSES = ["total", "bacteria", "virus", "parasite", "chemical", "natural", "norovirus", "campylobacter",
               "anisakis", "salmonella", "vibrio", "ehec", "perfringens", "staph", "kudoa", "plant_toxin",
               "animal_toxin", "other", "unknown"]
MEASURES = {"事件": "incidents", "患者": "patients", "死者": "deaths"}


def num(cell):
    s = str(cell).strip().replace(",", "")
    if s in ("", "-", "－", "―", "…", "x", "X"):
        return 0
    v = float(s)
    return int(v) if v.is_integer() else v


def norm(s):
    return str(s).replace(" ", "").replace("　", "")


def estat(year, table):
    path = next((RAW / "estat").glob(f"{year}_t{table:02d}.*"))
    return read_table(path)


def write(name, header, rows):
    path = OUT / f"{name}.csv"
    with path.open("w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(header)
        w.writerows(rows)
    print(f"wrote {path.relative_to(ROOT)} ({len(rows)} rows)")


# ───────────────────────────── 1. annual totals, 1981-2025 (MHLW workbook)
def annual():
    rows = read_table(RAW / "mhlw" / "annual_series.xlsx", "①年次別発生状況")
    era = {"S": 1925, "H": 1988, "R": 2018}
    out = []
    for r in rows:
        r = r[1:]  # first column is empty
        m = re.fullmatch(r"([SHR])(元|\d+)", r[0].strip()) if r and r[0] else None
        if not m:
            continue
        y = era[m.group(1)] + (1 if m.group(2) == "元" else int(m.group(2)))
        inc, pat, dth = num(r[1]), num(r[2]), num(r[3])
        out.append([y, inc, pat, dth, round(pat / inc, 1), round(float(r[5]), 1)])
    write("annual", ["year", "incidents", "patients", "deaths", "patients_per_incident", "patients_per_100k"], out)
    return {r[0]: r for r in out}


# ───────────────────────────── 2-4. national and prefecture tables by cause, facility, food
def wide(year, table, mapper):
    """{(key, area): {measure: value}} from a wide e-Stat table; area is '全国' or a prefecture."""
    rows = estat(year, table)
    cols, m_idx = wide_columns(rows)
    out = {}
    for r in rows[m_idx + 1:]:
        area = norm(r[0]) if r else ""
        if area not in ("全国", *PREFECTURES):
            continue
        for c, (levels, measure) in cols.items():
            key = mapper(levels)
            meas = MEASURES.get(measure[:2])
            if not key or not meas or c >= len(r):
                continue
            slot = out.setdefault((key, area), {})
            if meas not in slot:  # first column wins (group totals come before their items)
                slot[meas] = num(r[c])
    return out


def cause_key(levels):
    g = levels[0]
    i = levels[1] if len(levels) > 1 else ""
    return CAUSES.get((g, i))


def facility_key(levels):
    g = levels[0]
    rest = [x for x in levels[1:] if x]
    if rest and rest[0] != "総数":
        return None  # a sub-item (e.g. school kitchens); keep group totals only
    return FACILITIES.get(g)


def food_key(levels):
    return FOODS.get((levels[0], levels[1] if len(levels) > 1 else ""))


def national_and_prefecture(table, mapper, name, keep_pref):
    nat, pref = [], []
    for y in YEARS:
        data = wide(y, table, mapper)
        for (key, area), v in sorted(data.items()):
            row = [v.get("incidents", 0), v.get("patients", 0), v.get("deaths", 0)]
            if area == "全国":
                nat.append([y, key] + row)
            elif key in keep_pref:
                pref.append([y, PREFECTURES.index(area) + 1, area, key] + row)
    write(name, ["year", "category", "incidents", "patients", "deaths"], nat)
    return nat, pref


# ───────────────────────────── 5. month x cause (table 12), 6. outbreak size x cause (table 16)
def long_rows(year, table):
    """Yield (cause_key, label_cells, measure, values_by_header) for row-oriented tables 12 and 16."""
    rows = estat(year, table)
    group = ""
    for r in rows[1:]:
        if len(r) < 4:
            continue
        if r[0]:
            group = norm(r[0])
        item = norm(r[1]) if len(r) > 1 else ""
        yield group, item, r


def months():
    out = []
    for y in YEARS:
        rows = estat(y, 12)
        h1, h2 = rows[1], rows[2]
        cols, month = {}, None
        for c in range(2, max(len(h1), len(h2))):
            v = h1[c] if c < len(h1) else ""
            if v:
                month = 0 if "総数" in v else int(re.sub(r"\D", "", v) or 0) if re.search(r"\d+月", v) else None
            meas = MEASURES.get((h2[c] if c < len(h2) else "")[:2])
            if month and meas:
                cols[c] = (month, meas)
        group = ""
        for r in rows[3:]:
            if not r or len(r) < 3:
                continue
            if r[0]:
                group = norm(r[0])
            item = norm(r[1])
            key = CAUSES.get((group, "" if group in ("総数", "その他", "不明") else item or "総数"))
            if key not in MAIN_CAUSES:
                continue
            vals = {}
            for c, (mo, meas) in cols.items():
                if c < len(r):
                    vals.setdefault(mo, {})[meas] = num(r[c])
            for mo in range(1, 13):
                v = vals.get(mo, {})
                out.append([y, key, mo, v.get("incidents", 0), v.get("patients", 0), v.get("deaths", 0)])
    # keep the first block per (year, cause, month)
    seen, dedup = set(), []
    for r in out:
        k = tuple(r[:3])
        if k not in seen:
            seen.add(k)
            dedup.append(r)
    write("months", ["year", "cause", "month", "incidents", "patients", "deaths"], dedup)


SIZE_BANDS = ["1–10", "11–20", "21–50", "51–100", "101–200", "201–500", "501–1000", "1001+"]


def sizes():
    out = []
    for y in YEARS:
        rows = estat(y, 16)
        head = rows[1]
        bands = {}
        for c, v in enumerate(head):
            v = norm(v)
            m = re.match(r"(\d+)～(\d+)人", v) or re.match(r"(\d+)人以上", v)
            if m:
                lo = int(m.group(1))
                label = next(b for b in SIZE_BANDS if b.startswith(f"{lo}–") or b == f"{lo}+")
                bands[c] = label
        group, item = "", ""
        for r in rows[2:]:
            if len(r) < 4:
                continue
            if r[0]:
                group, item = norm(r[0]), norm(r[1]) if len(r) > 1 else ""
            elif len(r) > 1 and r[1]:
                item = norm(r[1])
            meas = MEASURES.get(r[2][:2]) if len(r) > 2 else None
            key = CAUSES.get((group, "" if group in ("総数", "その他", "不明") else item or "総数"))
            if key not in ("total", "bacteria", "virus", "parasite", "natural", "norovirus", "campylobacter",
                           "anisakis", "salmonella", "ehec", "perfringens") or not meas:
                continue
            for c, band in bands.items():
                out.append([y, key, band, meas, num(r[c]) if c < len(r) else 0])
    # pivot measures into columns
    piv = {}
    for y, key, band, meas, v in out:
        piv.setdefault((y, key, band), {}).setdefault(meas, v)
    rows = [[y, k, b, d.get("incidents", 0), d.get("patients", 0), d.get("deaths", 0)]
            for (y, k, b), d in piv.items()]
    rows.sort(key=lambda r: (r[0], MAIN_CAUSES.index(r[1]), SIZE_BANDS.index(r[2])))
    write("sizes", ["year", "cause", "size", "incidents", "patients", "deaths"], rows)


# ───────────────────────────── 7. outbreak lists, 2019-2026
OUTBREAK_CAUSE = {
    "ノロウイルス": "norovirus", "カンピロバクター・ジェジュニ／コリ": "campylobacter", "アニサキス": "anisakis",
    "サルモネラ属菌": "salmonella", "腸炎ビブリオ": "vibrio", "腸管出血性大腸菌（ＶＴ産生）": "ehec",
    "その他の病原大腸菌": "other_ecoli", "ウエルシュ菌": "perfringens", "ウェルシュ菌": "perfringens", "ぶどう球菌": "staph",
    "セレウス菌": "cereus", "ボツリヌス菌": "botulinum", "クドア": "kudoa", "サルコシスティス": "sarcocystis",
    "植物性自然毒": "plant_toxin", "動物性自然毒": "animal_toxin", "化学物質": "chemical",
}


def outbreak_cause(text):
    t = norm(text)
    for ja, key in OUTBREAK_CAUSE.items():
        if ja in t:
            return key
    if t.startswith("細菌"):
        return "other_bacteria"
    if t.startswith("ウイルス"):
        return "other_virus"
    if t.startswith("寄生虫"):
        return "other_parasite"
    if "不明" in t:
        return "unknown"
    return "other"


def to_date(v, year=None):
    s = str(v).strip()
    m = re.fullmatch(r"(\d{1,2})月(\d{1,2})日", s)
    if m and year:
        return dt.date(year, int(m.group(1)), int(m.group(2))).isoformat()
    if re.fullmatch(r"\d{5}(\.0)?", s):
        return (dt.date(1899, 12, 30) + dt.timedelta(days=int(float(s)))).isoformat()
    m = re.match(r"(\d{4})-(\d{2})-(\d{2})", s)
    return m.group(0) if m else ""


def outbreaks():
    out = []
    files = [(y, f"outbreaks_{y}.xlsx", 0) for y in range(2019, 2026)] + [(2026, "outbreaks_2026_preliminary.xlsx", 1)]
    for year, name, prelim in files:
        rows = read_table(RAW / "mhlw" / name)
        h = next(i for i, r in enumerate(rows) if "都道府県名等" in r)
        col = {c: i for i, c in enumerate(rows[h])}
        for r in rows[h + 1:]:
            if len(r) <= col["死者数"] or not r[col["都道府県名等"]] or not to_date(r[col["発生月日"]], year):
                continue  # blank lines and footnotes
            fac = norm(r[col["原因施設"]])
            n_eaten = num(r[col["摂食者数"]]) if re.fullmatch(r"[\d,]+", r[col["摂食者数"]] or "x") else ""
            out.append([year, to_date(r[col["発生月日"]], year), r[col["都道府県名等"]], r[col["発生場所"]],
                        outbreak_cause(r[col["病因物質"]]), r[col["病因物質"]], FACILITIES.get(fac, "other"), fac,
                        re.sub(r"\s+", " ", r[col["原因食品"]]), n_eaten, num(r[col["患者数"]]),
                        num(r[col["死者数"]]), prelim,
                        0 if norm(r[col["発生場所"]]) in ("国外", "国内外不明") else 1])
    # in_stats: 1 for cases counted in the official tables, which leave out cases abroad or of unknown country
    write("outbreaks", ["year", "date", "authority", "place", "cause", "cause_ja", "facility", "facility_ja",
                        "food_ja", "eaten", "patients", "deaths", "preliminary", "in_stats"], out)
    return out


def meta():
    """Date up to which the preliminary 2026 list includes reports, from its title row."""
    import json
    title = " ".join(read_table(RAW / "mhlw" / "outbreaks_2026_preliminary.xlsx")[0])
    m = re.search(r"令和(\d+)年(\d+)月(\d+)日まで", title.translate(str.maketrans("０１２３４５６７８９", "0123456789")))
    asof = dt.date(2018 + int(m.group(1)), int(m.group(2)), int(m.group(3))).isoformat() if m else ""
    (OUT / "meta.json").write_text(json.dumps({"preliminary_reported_by": asof}, indent=2) + "\n", encoding="utf-8")
    print("wrote data/meta.json", asof)


def main():
    meta()
    ann = annual()
    causes, pref = national_and_prefecture(2, cause_key, "causes", {"total", "bacteria", "virus", "parasite", "chemical", "natural"})
    write("prefectures", ["year", "code", "prefecture", "category", "incidents", "patients", "deaths"], pref)
    national_and_prefecture(3, facility_key, "facilities", set())
    national_and_prefecture(1, food_key, "foods", set())
    months()
    sizes()
    ob = outbreaks()

    # checks: e-Stat national totals against the MHLW annual series, outbreak lists against both
    tot = {r[0]: r for r in causes if r[1] == "total"}
    diffs = [(y, tuple(tot[y][2:5]), tuple(ann[y][1:4])) for y in YEARS if tuple(tot[y][2:5]) != tuple(ann[y][1:4])]
    print(f"e-Stat vs MHLW annual totals: {len(diffs)} years differ", diffs[:8])
    for y in range(2019, 2026):
        rows = [r for r in ob if r[0] == y and r[13]]
        print(f"outbreak list {y}: {len(rows)} incidents, {sum(r[10] for r in rows)} patients, "
              f"{sum(r[11] for r in rows)} deaths | MHLW {ann[y][1:4]}")


if __name__ == "__main__":
    main()

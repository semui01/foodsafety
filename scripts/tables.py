"""Read e-Stat / MHLW tables in any of the formats used since 1996 (BIFF .xls, .xlsx, Shift_JIS CSV)."""
import csv
import io
import pathlib


def _cell(v):
    if v is None:
        return ""
    if isinstance(v, float) and v.is_integer():
        return str(int(v))
    return str(v).strip()


def read_table(path, sheet=0):
    """Rows of the first (or given) sheet as lists of stripped strings."""
    path = pathlib.Path(path)
    head = path.read_bytes()[:8]
    if head.startswith(b"\xd0\xcf\x11\xe0"):  # OLE2: legacy .xls
        import xlrd
        book = xlrd.open_workbook(str(path))
        sh = book.sheet_by_index(sheet) if isinstance(sheet, int) else book.sheet_by_name(sheet)
        return [[_cell(sh.cell_value(r, c)) for c in range(sh.ncols)] for r in range(sh.nrows)]
    if head.startswith(b"PK"):  # zip: .xlsx
        import openpyxl
        wb = openpyxl.load_workbook(io.BytesIO(path.read_bytes()), read_only=True, data_only=True)
        ws = wb.worksheets[sheet] if isinstance(sheet, int) else wb[sheet]
        return [[_cell(v) for v in row] for row in ws.iter_rows(values_only=True)]
    raw = path.read_bytes()
    for enc in ("cp932", "utf-8-sig"):
        try:
            text = raw.decode(enc)
            break
        except UnicodeDecodeError:
            continue
    text = text.replace("\r\n", "\n").replace("\r", "\n").replace("\x85", "\n")
    return [[c.strip() for c in r] for r in csv.reader(io.StringIO(text))]


def sheet_names(path):
    path = pathlib.Path(path)
    head = path.read_bytes()[:8]
    if head.startswith(b"\xd0\xcf\x11\xe0"):
        import xlrd
        return xlrd.open_workbook(str(path)).sheet_names()
    if head.startswith(b"PK"):
        import openpyxl
        return openpyxl.load_workbook(io.BytesIO(path.read_bytes()), read_only=True).sheetnames
    return ["csv"]


def wide_columns(rows):
    """Column map for e-Stat wide tables: col -> tuple of header levels + measure.

    Header rows run from row 1 to the row holding the measures (事件/患者/死者); merged cells are
    forward-filled, and a new value at one level clears the levels below it.
    """
    m_idx = next(i for i, r in enumerate(rows) if any(c.startswith(("事件", "患者")) for c in r[1:]))
    levels = rows[1:m_idx]
    width = max(len(r) for r in rows[: m_idx + 1])
    cols, cur = {}, [""] * len(levels)
    for c in range(1, width):
        for L, r in enumerate(levels):
            v = r[c] if c < len(r) else ""
            if v:
                cur[L] = v
                for k in range(L + 1, len(levels)):
                    cur[k] = ""
        m = rows[m_idx][c] if c < len(rows[m_idx]) else ""
        if m:
            cols[c] = (tuple(x.replace(" ", "").replace("\u3000", "") for x in cur), m)
    return cols, m_idx

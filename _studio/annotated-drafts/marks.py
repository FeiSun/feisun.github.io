"""Read annotated PDFs: which drafts a paper has, their marks, and what must not be shown."""
import functools, html, logging, re, subprocess, tempfile, unicodedata
from datetime import datetime
from pathlib import Path

import pypdf
import yaml

logging.getLogger("pypdf").setLevel(logging.CRITICAL)
HERE = Path(__file__).resolve().parent
SITE = HERE.parent.parent
PDFS = SITE / "assets/pdf/paper"
PRIVATE = HERE / "private"
if not (PRIVATE / "papers.yml").exists():
    raise SystemExit("private/papers.yml is missing: start from papers.example.yml")
PAPERS = yaml.safe_load((PRIVATE / "papers.yml").read_text())
BLANK = {(b["file"], b["page"]): b["boxes"] for P in PAPERS for b in P.get("blank", [])}
BODY = 480                                 # width of the printed strip that is kept, in points
PAGES = 10                                 # pages of a draft that are shown at most
KINDS = ("/Highlight", "/FreeText", "/Ink", "/StrikeOut", "/Squiggly", "/Square", "/Text")


SIGNED = {"ofey", "fei sun"}               # whose marks are shown; others' and unsigned ones are not

if len({P["slug"] for P in PAPERS}) < len(PAPERS) or not all(re.fullmatch(r"[a-z0-9-]+", P["slug"]) for P in PAPERS):
    raise SystemExit("papers.yml: every slug must be different and made of a-z, 0-9 and -")


def clean(t):
    """One spelling for a note, however it was saved or typed."""
    return " ".join(unicodedata.normalize("NFC", t.replace("\ufeff", "")).split())


def lines(name):
    f = PRIVATE / name
    return {clean(t) for t in f.read_text().splitlines()} - {""} if f.exists() else set()


# a note is shown only when it was read and kept; its highlight stays in any case
SEEN, HIDE = lines("seen.txt"), lines("hide.txt")


def text(a):
    return clean(str(a.get("/Contents") or ""))


def shown(note):
    return note in SEEN and note not in HIDE


def when(a):
    return datetime.strptime(str(a.get("/CreationDate") or a.get("/M"))[2:16], "%Y%m%d%H%M%S")


@functools.lru_cache(maxsize=4)
def words(pdf):
    """The printed words of each page with their boxes; the notes are taken out first."""
    w = pypdf.PdfWriter()
    for page in pypdf.PdfReader(pdf).pages[:PAGES]:
        w.add_page(page).pop("/Annots", None)
    with tempfile.NamedTemporaryFile(suffix=".pdf") as f:
        w.write(f.name)
        x = subprocess.run(["pdftotext", "-bbox", f.name, "-"], capture_output=True, text=True, check=True).stdout
    pages = [[(*map(float, m[:4]), html.unescape(m[4])) for m in
              re.findall(r'<word xMin="([\d.-]+)" yMin="([\d.-]+)" xMax="([\d.-]+)" yMax="([\d.-]+)">(.*?)</word>', p)]
             for p in re.split(r"<page ", x)[1:]]
    if not pages or not pages[0]:
        raise SystemExit(f"{pdf.name}: no text on the first page, so nothing can be blanked on it")
    return pages


def private(pdf, n, H):
    """Boxes to blank on page n: the author block, e-mail addresses, author footnotes, acknowledgements."""
    w = words(pdf)[n - 1]
    boxes, W = list(BLANK.get((pdf.name, n), [])), 620
    if n == 1:
        abstract = next((q for q in w if q[4].lower().startswith("abstract")), None)
        if abstract and abstract[1] < 300 and not any(q[4] == "Anonymous" and q[1] < 200 for q in w):
            head = [q for q in w if 60 < q[1] < 140 and 60 < q[0] < 540]
            size = max(q[3] - q[1] for q in head)
            title = max(q[3] for q in head if q[3] - q[1] > .93 * size)
            boxes.append([0, title + 1, W, abstract[1] - 5])
        elif not any(q[4] == "Anonymous" and q[1] < 200 for q in w) and not boxes:
            raise SystemExit(f"{pdf.name}: the authors on page 1 were not found; add boxes under blank in papers.yml")
        foot = [q for q in w if q[1] > H - 140 and re.search(r"Corresponding|Equal|contribution", q[4])
                and any(abs(p[1] - q[1]) < 4 and re.match(r"author|contribution|Equal", p[4], re.I) for p in w)]
        for q in foot:
            boxes.append([0 if q[0] < 298 else W / 2 - 8, q[1] - 5, W / 2 - 12 if q[0] < 298 else W, H - 60])
    for q in w:                                               # the group's own repository, in a footnote
        if n == 1 and q[1] > H - 140 and re.search(r"github|4open", q[4], re.I):
            boxes.append([0 if q[0] < 298 else W / 2 - 8, q[1] - 5, W / 2 - 12 if q[0] < 298 else W, H - 60])
    for q in w:                                               # acknowledgements, down to the references
        if re.match(r"Acknowledg", q[4]) and q[3] - q[1] > 8 and (q[0] < 120 or 298 < q[0] < 345):
            l, R = (0, 298) if q[0] < 298 else (298, W)
            end = min([p[1] - 4 for p in w if re.match(r"References|Limitations|Ethic", p[4]) and l <= p[0] < R and p[1] > q[1] + 4 and p[0] - l < 120], default=H - 60)
            boxes.append([l, q[1] - 4, R, end])
    mail = [q for q in w if "@" in q[4] and re.search(r"@[\w-]+\.", q[4])]
    boxes += [[0 if q[0] < 298 else 300, q[1] - 2, 298 if q[0] < 298 else W, q[3] + 2] for q in mail]
    return boxes


def annots(page):
    """The marks of a page that the page's owner signed."""
    return [a for a in (a.get_object() for a in page.get("/Annots") or [])
            if a["/Subtype"] in KINDS and str(a.get("/T") or "").strip().lower() in SIGNED]


def mark(a, page, x0, single):
    H = float(page.mediabox.height)
    kind = a["/Subtype"][1:]
    l, b, r, t = map(float, a["/Rect"])
    m = {"t": when(a).isoformat(), "kind": kind, "note": text(a) if shown(text(a)) else "",
         "rects": [], "strokes": []}
    R = lambda v: round(v, 1)
    c = [float(c) for c in a.get("/C") or ()]
    m["color"] = "#%02x%02x%02x" % tuple(round(v * 255) for v in (c if len(c) == 3 else (1, .19, .38)))
    if kind in ("Ink", "Square"):
        m["w"] = round(float((a.get("/BS") or {}).get("/W", 1)), 1)
    if kind in ("Highlight", "StrikeOut", "Squiggly"):
        q = [float(v) for v in a["/QuadPoints"]]
        for i in range(0, len(q), 8):
            xs, ys = q[i:i + 8:2], q[i + 1:i + 8:2]
            if max(xs) > x0 and min(xs) < x0 + BODY:          # skip highlighted line numbers
                m["rects"].append([R(min(xs) - x0), R(H - max(ys)), R(max(xs) - min(xs)), R(max(ys) - min(ys))])
        m["rects"].sort(key=lambda r: (round(r[1] / 4), r[0]))
    elif kind == "Ink":
        for s in a["/InkList"]:
            m["strokes"].append([[R(float(s[i]) - x0), R(H - float(s[i + 1]))] for i in range(0, len(s), 2)])
    elif kind == "Square":
        x, X, y, Y = R(l - x0), R(r - x0), R(H - t), R(H - b)
        m["strokes"].append([[x, y], [X, y], [X, Y], [x, Y], [x, y]])
    if kind in ("FreeText", "Text"):
        if len(m["note"]) < 2:
            return None                                       # an inserted comma, not a comment
        cx, y = (l + r) / 2, min(max(78, H - t), H - 100)
        if single:
            m["at"] = [42, y, 397, min(96, max(20, t - b))]
            m["side"] = "l" if r < 150 else "r" if l > 440 else ""
        else:
            m["at"] = [8 if cx < x0 + 238 else 244, y, 226, min(96, max(58, t - b))]
        if a.get("/CL"):                                      # a callout: its arrow tip says where it points
            m["at"] = [float(a["/CL"][0]) - x0 - 5, H - float(a["/CL"][1]) - 6, 10, 12]
    elif m["rects"]:
        L, T = min(q[0] for q in m["rects"]), min(q[1] for q in m["rects"])
        m["at"] = [L, T, max(q[0] + q[2] for q in m["rects"]) - L, max(q[1] + q[3] for q in m["rects"]) - T]
    else:
        m["at"] = [l - x0, H - t, r - l, t - b]
    m["at"] = [R(v) for v in m["at"]]
    return m


def drafts(P):
    """The drafts of a paper by date, as (last mark, file, reader), and how many pages they go to.
    Copies of the same PDF build that were saved twice count once: the one with the most marks."""
    builds = {}
    for f in sorted((PDFS / P["dir"]).glob(P.get("only", "*.pdf"))):
        if P.get("skip", "\0") in f.name:
            continue
        r = pypdf.PdfReader(f)
        n = sum(len(annots(p)) for p in r.pages)
        made = str(r.metadata["/CreationDate"])
        if n and n > builds.get(made, (0,))[0]:
            builds[made] = (n, f, r)
    if not builds:
        raise SystemExit(f"{P['slug']}: no annotated PDF in {PDFS / P['dir']}")
    last = max(i for n, f, r in builds.values() for i, p in enumerate(r.pages, 1) if annots(p))
    found = [(max(when(a) for p in r.pages for a in annots(p)), f, r) for n, f, r in builds.values()]
    gone = {b["file"] for b in P.get("blank", [])} - {f.name for _, f, _ in found}
    if gone:
        raise SystemExit(f"{P['slug']}: blank boxes are given for {', '.join(gone)}, which is not a draft in use")
    return sorted(found, key=lambda d: d[0]), min(PAGES, last)


def unread(P):
    """Notes on the shown pages that nobody has read yet."""
    for _, f, r in drafts(P)[0]:
        for i, page in enumerate(r.pages[:PAGES]):
            for a in annots(page):
                t = text(a)
                if len(t) > 1 and t not in SEEN and t not in HIDE:
                    yield t, f"{P['slug']}  {f.name}  p. {i + 1}"

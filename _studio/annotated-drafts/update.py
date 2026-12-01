#!/usr/bin/env python3
"""Rebuild /misc/annotated-drafts/ from the annotated PDFs. One command, safe to repeat.

    python3 _studio/annotated-drafts/update.py            read decisions, rebuild what changed, check
    python3 _studio/annotated-drafts/update.py --review   take the decisions and list what is unread

A note that has not been read is never shown. New ones are written to private/review.txt: put
+ (show) or - (hide) in place of the ? before each and run the command again. Nothing is committed.
"""
import fcntl, hashlib, json, shutil, sys, tempfile
from pathlib import Path

import marks
from marks import BODY, HERE, PAGES, PAPERS, PRIVATE, SITE, annots, lines, mark, private, text, when

PAGE = SITE / "misc/annotated-drafts"      # what is published
DATA = SITE / "_data/annotated_drafts.json"
CACHE = PRIVATE / "cache"
VERSION = 1                                # raise it when a change in marks.py changes how leaves are drawn
OURS = ("drafts", "maps", "leaves", "data.js", "hand.css", "hand-0.woff2", "hand-1.woff2", "hand-2.woff2")


def review():
    """Take the decisions from review.txt, then list what is still unread."""
    f = PRIVATE / "review.txt"
    took = {"+": [], "-": []}
    for n, line in enumerate(f.read_text().splitlines() if f.exists() else [], 1):
        if line[:2] in ("+ ", "- "):
            took[line[0]].append(marks.clean(line[2:][2:] if line[2:4] == "? " else line[2:]))
        elif line.strip() and line[0] != "#" and line[:2] != "? ":
            raise SystemExit(f"review.txt line {n}: begin it with '+ ', '- ' or '? '. Nothing was changed.")
    for sign, name in (("+", "seen.txt"), ("-", "hide.txt")):
        new = [t for t in took[sign] if t not in lines(name)]
        if new:
            old = (PRIVATE / name).read_text() if (PRIVATE / name).exists() else ""
            (PRIVATE / name).write_text(old + ("\n" if old and not old.endswith("\n") else "") + "".join(t + "\n" for t in new))
    marks.SEEN, marks.HIDE = lines("seen.txt"), lines("hide.txt")
    left = {}
    for P in PAPERS:
        for t, where in marks.unread(P):
            left.setdefault(t, where)
    out, last = ["# + show   - hide   ? not decided (not shown)"], ""
    for t, where in left.items():
        if where != last:
            out += ["", "## " + where]; last = where
        out.append("? " + t)
    f.write_text("\n".join(out) + "\n")
    print(f"notes: {len(took['+'])} kept and {len(took['-'])} hidden from review.txt, {len(left)} still unread" + (f" -> {f.relative_to(SITE)}" if left else ""))
    return len(left)


def cached(key, out, make):
    """Pictures are made once per PDF, page, code and blanking."""
    import pages
    code = (HERE / "pages.py").read_bytes()
    c = CACHE / (hashlib.sha1(repr((VERSION, key)).encode() + code).hexdigest() + ".webp")
    out.parent.mkdir(parents=True, exist_ok=True)
    if not c.exists():
        c.parent.mkdir(exist_ok=True)
        part = c.with_suffix(".part"); make(pages, part); part.rename(c)
    shutil.copyfile(c, out)


def draft(P, di, end, f, r, last, out):
    W = float(r.pages[0].mediabox.width)
    single = W > 600                                      # ICLR: letter paper, one column
    x0 = (W - BODY) / 2 if single else 60
    sha = hashlib.sha1(f.read_bytes()).hexdigest()
    D = {"end": end.isoformat(), "was": next((w["title"] for w in reversed(P.get("was", [])) if w["from"] <= end.isoformat()), ""),
         "pages": [], "marks": [], "map": [], "count": len(r.pages)}
    heights = [float(p.mediabox.height) for p in r.pages[:last]]
    blanks = [private(f, i + 1, H) for i, H in enumerate(heights)]
    cached(("map", sha, last, blanks), out / f"maps/{P['slug']}-{di + 1}.webp",
           lambda pages, to: pages.tiles(f, blanks, (last + 4) // 5, to))
    for i, page in enumerate(r.pages[:last]):
        H, blank = heights[i], blanks[i]
        for a in annots(page):                            # every mark's place, for the small map
            m, box = mark(a, page, 0, single), lambda l, t, w, h: [round(l / W, 3), round(t / H, 3), round(w / W, 3), round(h / H, 3)]
            l, b, R, t = map(float, a["/Rect"])
            hl = a["/Subtype"] == "/Highlight"
            q = [float(v) for v in a["/QuadPoints"]] if hl else []
            boxes = [box(min(q[j:j + 8:2]), H - max(q[j + 1:j + 8:2]), max(q[j:j + 8:2]) - min(q[j:j + 8:2]),
                         max(q[j + 1:j + 8:2]) - min(q[j + 1:j + 8:2])) for j in range(0, len(q), 8)] or [box(l, H - t, R - l, t - b)]
            D["map"].append([when(a).isoformat(), i, m["color"] if hl and m else 0, *sum(boxes, [])])
        found = [(a, mark(a, page, x0, single)) for a in annots(page)]
        if not any(m and (m["note"] or m["rects"] or m["strokes"]) for a, m in found):
            continue
        name = f"drafts/{P['slug']}/{di}-{i + 1}.webp"
        cached(("page", sha, i, x0, blank), out / name, lambda pages, to: pages.large(f, i, x0, blank, to))
        for a, m in found:
            cy = H - (float(a["/Rect"][1]) + float(a["/Rect"][3])) / 2
            if m and not any(q[1] < cy < q[3] and q[0] == 0 and q[2] == 620 and q[3] - q[1] > 30 for q in blank):
                D["marks"].append({"p": len(D["pages"]), **m})
        D["pages"].append({"n": i + 1, "src": name})
    D["marks"].sort(key=lambda m: m["t"])
    D["map"].sort(key=lambda m: m[0])
    print(f"  {end:%Y-%m-%d}  {f.name}  pages {[p['n'] for p in D['pages']]}, {sum(bool(m['note']) for m in D['marks'])} notes")
    return D


def paper(P, out):
    print(P["slug"])
    found, last = marks.drafts(P)
    R = {k: P[k] for k in ("slug", "venue", "title", "url", "short", "color", "by")}
    R.update(last=last, drafts=[draft(P, di, end, f, r, last, out) for di, (end, f, r) in enumerate(found)])
    # the booklet ("fold" card) is one PDF: the draft with the most notes, its five most annotated pages in order
    _, f, r = max(found, key=lambda d: sum(bool(text(a)) for p in d[2].pages[:last] for a in annots(p)))
    some = [i for i in range(min(len(r.pages), PAGES)) if (f.name, i + 1) not in marks.BLANK]
    sha = hashlib.sha1(f.read_bytes()).hexdigest()
    for k, i in enumerate(sorted(sorted(some, key=lambda i: -len(annots(r.pages[i])))[:5]), 1):
        words = [text(a) for a in annots(r.pages[i]) if marks.shown(text(a))]
        cached(("leaf", sha, i, words, private(f, i + 1, float(r.pages[i].mediabox.height))), out / f"leaves/{P['slug']}-{k}.webp",
               lambda pages, to: pages.leaf(f, r, i, to))
    return R


def check(data, out):
    """What must hold before anything is put in place."""
    notes = [m["note"] for p in data for d in p["drafts"] for m in d["marks"] if m["note"]]
    bad = [n for n in notes if n in marks.HIDE or n not in marks.SEEN]
    lost = [pg["src"] for p in data for d in p["drafts"] for pg in d["pages"] if not (out / pg["src"]).exists()]
    if bad or lost:
        raise SystemExit(f"stopped, nothing was changed: {len(bad)} notes must not be shown, {len(lost)} pictures are missing")
    return notes


def main():
    if not shutil.which("pdftoppm") or not shutil.which("pdftotext"):
        raise SystemExit("pdftoppm and pdftotext (poppler) are needed")
    PRIVATE.mkdir(exist_ok=True)
    lock = open(PRIVATE / "lock", "w")
    try:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except BlockingIOError:
        raise SystemExit("another update is running")
    left = review()
    if "--review" in sys.argv:
        return
    import font
    if not font.FONT.exists():
        raise SystemExit(f"the typeface is missing: see {HERE.relative_to(SITE)}/README.md")
    with tempfile.TemporaryDirectory(dir=PRIVATE) as tmp:
        out = Path(tmp)
        data = [paper(P, out) for P in PAPERS]
        notes = check(data, out)
        (out / "data.js").write_text("const DATA=" + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n")
        font.cut(notes, out)
        for name in OURS:                                 # put in place only when everything is made
            old, new, aside = PAGE / name, out / name, out / ("old-" + name)
            if old.exists():
                old.rename(aside)
            new.rename(old)
        DATA.write_text(json.dumps([{"slug": p["slug"], "title": p["short"], "full": p["title"], "url": p["url"], "venue": p["venue"],
                                     "color": p["color"], "n": len(p["drafts"])} for p in data], ensure_ascii=False, indent=1) + "\n")
    size = sum(f.stat().st_size for f in PAGE.rglob("*") if f.is_file()) / 1e6
    print(f"done: {len(data)} papers, {sum(len(p['drafts']) for p in data)} drafts, {len(notes)} notes, {size:.0f} MB")
    if left:
        print(f"{left} notes are unread and not shown: decide in {(PRIVATE / 'review.txt').relative_to(SITE)} and run again")


if __name__ == "__main__":
    main()

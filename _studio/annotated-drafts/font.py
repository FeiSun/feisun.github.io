"""Cut the note typeface (LXGW WenKai GB Medium v1.530, SIL OFL 1.1) into web fonts.

All of GB2312 is covered: hand-0 holds the characters the notes use now, hand-1 the other common
ones, hand-2 the rest. Browsers fetch only what a page shows. Writes hand-*.woff2 and hand.css.
"""
from pathlib import Path

from fontTools import subset

FONT = Path(__file__).resolve().parent / "font/LXGWWenKaiGB-Medium.ttf"
gb = lambda rows: {bytes([r + 160, c + 160]).decode("gb2312", "ignore") for r in rows for c in range(1, 95)} - {""}


def cut(notes, OUT):
    used = set("".join(notes))
    used |= {chr(c) for c in range(32, 384)} | set("“”‘’…—，。！？；：、（）《》【】·")
    parts = [used, (gb(range(1, 56))) - used, gb(range(56, 88)) - used]
    css = ""
    for i, chars in enumerate(parts):
        opt = subset.Options(); opt.flavor = "woff2"; opt.name_IDs = [0, 1, 2, 3, 4, 6, 13, 14]; opt.name_languages = [0x409]; opt.hinting = False
        font = subset.load_font(str(FONT), opt)
        have = sorted(ord(c) for c in chars if ord(c) in font.getBestCmap())
        s = subset.Subsetter(opt); s.populate(unicodes=have); s.subset(font)
        for n in font["name"].names:                              # the licence reserves the name for the unchanged font
            if n.nameID in (1, 3, 4, 6):
                n.string = "RedInkHand" if n.nameID == 6 else "Red Ink Hand"
        subset.save_font(font, str(OUT / f"hand-{i}.woff2"), opt)
        runs = []
        for u in have:
            if runs and u == runs[-1][1] + 1: runs[-1][1] = u
            else: runs.append([u, u])
        ur = ",".join(f"U+{a:X}" if a == b else f"U+{a:X}-{b:X}" for a, b in runs)
        css += f"@font-face{{font-family:Hand;src:url(hand-{i}.woff2) format('woff2');font-display:swap;unicode-range:{ur}}}\n"

    (OUT / "hand.css").write_text(css)

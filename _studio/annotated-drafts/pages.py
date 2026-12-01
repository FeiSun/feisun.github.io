"""Pictures of pages, without their annotations and with private parts blanked."""
import subprocess, tempfile

from PIL import Image, ImageChops, ImageDraw, ImageFont

from marks import BODY, HERE, annots, mark, private, shown, text

K = 2                                      # pixels per point of the large pages
TOP, TALL = 56, 750                        # the part of a page's height that is kept
TILE = (54, 75)                            # a page in the small map


def render(pdf, i, dpi):
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(["pdftoppm", "-r", str(dpi), "-f", str(i + 1), "-l", str(i + 1), "-hide-annotations", "-singlefile",
                        "-png", str(pdf), f"{tmp}/p"], check=True, stderr=subprocess.DEVNULL)
        return Image.open(f"{tmp}/p.png").convert("RGB")


def large(pdf, i, x0, blank, out):
    src = render(pdf, i, 72 * K)
    for q in blank:
        src.paste("white", tuple(int(v * K) for v in q))
    pic = Image.new("RGB", (BODY * K, TALL * K), "white")
    pic.paste(src, (-int(x0 * K), -TOP * K))
    # print needs few colours and is then much smaller without loss; pages with plots keep more
    sat = sum(pic.convert("HSV").getchannel("S").histogram()[60:]) / (pic.width * pic.height)
    pic = pic.quantize(16, dither=0) if sat < .004 else pic.quantize(96, method=Image.MAXCOVERAGE, dither=0)
    pic.convert("RGB").save(out, "WEBP", lossless=True, quality=60, method=4)


def tiles(pdf, blanks, rows, out):
    sheet = Image.new("RGB", (5 * TILE[0], rows * TILE[1]), "white")
    for i, blank in enumerate(blanks):
        small = render(pdf, i, 72)
        for q in blank:
            small.paste("white", tuple(int(v) for v in q))
        sheet.paste(small.resize(TILE, Image.LANCZOS), (i % 5 * TILE[0], i // 5 * TILE[1]))
    sheet.save(out, "WEBP", quality=70, method=6)


def leaf(pdf, reader, i, out):
    """One whole page with its notes where they were written, for the booklets on Misc."""
    page, Z = reader.pages[i], 3
    W, H = float(page.mediabox.width), float(page.mediabox.height)
    im = render(pdf, i, 72 * Z)
    blank = private(pdf, i + 1, H)
    for q in blank:
        im.paste("white", tuple(int(v * Z) for v in q))
    tint = Image.new("RGB", im.size, "white"); d = ImageDraw.Draw(tint)
    kept = [a for a in annots(page) if not any(q[0] <= float(a["/Rect"][0]) and q[1] - 4 < H - float(a["/Rect"][3]) / 2 - float(a["/Rect"][1]) / 2 < q[3] + 4
                                                and float(a["/Rect"][2]) <= q[2] + 4 for q in blank)]
    for a in kept:
        if a["/Subtype"] == "/Highlight":
            m = mark(a, page, 0, False)
            for x, y, w, h in m["rects"]:
                d.rectangle([x * Z, y * Z, (x + w) * Z, (y + h) * Z], fill=m["color"])
    im = ImageChops.multiply(im, tint); d = ImageDraw.Draw(im)
    for a in kept:
        l, b, r, t = map(float, a["/Rect"])
        if a["/Subtype"] == "/FreeText" and shown(text(a)) and len(text(a)) > 1:
            size = 22; font = ImageFont.truetype(str(HERE / "font/LXGWWenKaiGB-Medium.ttf"), size)
            x, y, line = l * Z, (H - t) * Z, ""
            for c in text(a) + "\n":
                if c == "\n" or font.getlength(line + c) > (r - l) * Z:
                    d.text((x, y), line, fill="#c4161c", font=font); y += size * 1.12; line = ""
                line += c.strip("\n")
                if y > (H - b + 4) * Z:
                    break
        elif a["/Subtype"] in ("/Ink", "/Square", "/StrikeOut"):
            m = mark(a, page, 0, False)
            for s in m["strokes"]:
                d.line([(x * Z, y * Z) for x, y in s], fill=m["color"], width=5)
            for x, y, w, h in m["rects"]:
                d.line([x * Z, (y + h / 2) * Z, (x + w) * Z, (y + h / 2) * Z], fill=m["color"], width=4)
    out.parent.mkdir(exist_ok=True)
    im.resize((300, 424), Image.LANCZOS).save(out, "WEBP", quality=74, method=6)

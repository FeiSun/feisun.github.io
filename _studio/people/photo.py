#!/usr/bin/env python3
"""Make the 400 px square copy of a photo for the People cards.

    python3 _studio/people/photo.py assets/img/people/someone.jpg "Full Name" [--top]

The middle of the photo is kept, or its top with --top. An existing copy is not overwritten.
"""
import re, sys, unicodedata
from pathlib import Path

from PIL import Image, ImageOps

args = [a for a in sys.argv[1:] if a != "--top"]
if len(args) != 2:
    raise SystemExit(__doc__)
# as Jekyll makes it: runs of anything but letters, marks and digits become one dash
name = re.sub(r"\s*\(.*\)\s*$", "", args[1]).lower()
slug = re.sub("-+", "-", "".join(c if unicodedata.category(c)[0] in "LM" or unicodedata.category(c) == "Nd" else "-" for c in name)).strip("-")
out = Path(__file__).resolve().parents[2] / f"assets/img/people/cards/{slug}.jpg"
if out.exists():
    raise SystemExit(f"{out} is already there")
pic = ImageOps.exif_transpose(Image.open(args[0])).convert("RGB")
# phones save Display P3: without its profile the colours turn dull
ImageOps.fit(pic, (400, 400), Image.LANCZOS, centering=(.5, 0 if "--top" in sys.argv else .5)).save(out, quality=88, optimize=True, progressive=True, icc_profile=pic.info.get("icc_profile"))
print(out)

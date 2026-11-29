#!/usr/bin/env python3
"""Fetch per-year citation counts for each paper from Google Scholar.

For every entry in _bibliography/papers.bib with a google_scholar_id, opens the
paper's Scholar page (via the `scholarly` library already used by
citation_updater.py) and stores its "cites per year" histogram in
_utils/google_citation_yearly.json:  {"<scholar id>": {"2019": 12, ...}}.

Requests are spaced 15-30 s apart and no proxy is used. Papers already in the
JSON are skipped, so an interrupted run can simply be restarted. On the first
error (block, CAPTCHA, timeout) the script saves what it has and stops.

Usage: python3 _utils/scholar_yearly.py [--refresh]
"""
import json
import random
import re
import sys
import time
from pathlib import Path

from scholarly import scholarly

ROOT = Path(__file__).resolve().parent.parent
BIB = ROOT / "_bibliography" / "papers.bib"
OUT = ROOT / "_utils" / "google_citation_yearly.json"
USER = "OlRxBhcAAAAJ"


def wanted_ids():
    ids = re.findall(r"google_scholar_id\s*=\s*[{\"]([^}\"]+)[}\"]", BIB.read_text(encoding="utf-8"))
    return list(dict.fromkeys(i.strip() for i in ids))


def save(data):
    OUT.write_text(json.dumps(data, indent=2, sort_keys=True) + "\n", encoding="utf-8")


def main():
    data = {} if "--refresh" in sys.argv or not OUT.exists() else json.loads(OUT.read_text())
    todo = [i for i in wanted_ids() if i not in data]
    print(f"{len(todo)} papers to fetch, {len(data)} already cached", flush=True)
    if not todo:
        return
    author = scholarly.fill(scholarly.search_author_id(USER), sections=["publications"])
    pubs = {p["author_pub_id"].split(":", 1)[1]: p for p in author["publications"]}
    for n, pid in enumerate(todo, 1):
        if pid not in pubs:
            print(f"[{n}/{len(todo)}] {pid}: not on the profile, skipped", flush=True)
            continue
        time.sleep(random.uniform(15, 30))
        try:
            pub = scholarly.fill(pubs[pid])
        except Exception as e:  # blocked, CAPTCHA, network: stop politely
            print(f"[{n}/{len(todo)}] {pid}: stopped ({type(e).__name__}: {e})", flush=True)
            break
        years = {str(y): c for y, c in sorted(pub.get("cites_per_year", {}).items())}
        data[pid] = years
        save(data)
        print(f"[{n}/{len(todo)}] {pid}: {sum(years.values())} citations over {len(years)} years", flush=True)
    save(data)
    print(f"done: {len(data)} papers cached", flush=True)


if __name__ == "__main__":
    main()

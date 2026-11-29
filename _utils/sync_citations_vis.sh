#!/usr/bin/env bash
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
AUTO_PUSH=false
SRC_DIR="/Users/ofey/Research/citation_trend/citation vis/profiles/feisun/site"

for arg in "$@"; do
  if [[ "${arg}" == "--push" ]]; then
    AUTO_PUSH=true
  else
    SRC_DIR="${arg}"
  fi
done

DEST_DIR="${REPO_ROOT}/misc/citations_vis"
DATA_YML="${REPO_ROOT}/_data/misc.yml"

if [[ ! -d "${SRC_DIR}" ]]; then
  echo "Source directory not found: ${SRC_DIR}" >&2
  exit 1
fi

mkdir -p "${DEST_DIR}"
rsync -av --delete "${SRC_DIR}/" "${DEST_DIR}/"

# Automatically refresh summary numbers in _data/misc.yml and inject Home button into index.html
python3 - "${DEST_DIR}/index.html" "${DATA_YML}" <<'PY'
import json
import re
import sys
from pathlib import Path

index_path = Path(sys.argv[1])
index_html = index_path.read_text(encoding="utf-8")
yml_path = Path(sys.argv[2])
yml_text = yml_path.read_text(encoding="utf-8")

# Ensure index.html includes the circular Home button back to personal homepage (/)
if 'href="/"' not in index_html:
    index_html = index_html.replace(
        ".theme{flex:none;width:40px;height:40px;display:grid;place-items:center;border:1px solid var(--hair);border-radius:50%;background:none;color:var(--ink-2);cursor:pointer;transition:color .2s,border-color .2s}\n.theme:hover{color:var(--ink);border-color:var(--accent)}\n.theme svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}",
        ".acts{flex:none;display:flex;align-items:center;gap:10px}\n.icon-btn,.theme{flex:none;width:40px;height:40px;display:grid;place-items:center;border:1px solid var(--hair);border-radius:50%;background:none;color:var(--ink-2);cursor:pointer;text-decoration:none;transition:color .2s,border-color .2s}\n.icon-btn:hover,.theme:hover{color:var(--ink);border-color:var(--accent)}\n.icon-btn svg,.theme svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}",
    )
    index_html = index_html.replace(
        "footer{width:min(1080px,100% - 40px);margin:0 auto;padding:44px 0 40px;color:var(--muted);font-size:13px;display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap}",
        "footer{width:min(1080px,100% - 40px);margin:0 auto;padding:44px 0 40px;color:var(--muted);font-size:13px;display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap}\nfooter a{color:inherit;text-decoration:none;transition:color .2s}\nfooter a:hover{color:var(--accent)}",
    )
    index_html = re.sub(
        r'(<button class="theme" id="theme"[^>]*>.*?</button>)',
        '<div class="acts">\\n   <a class="icon-btn" href="/" aria-label="Back to homepage" title="Back to Fei Sun\'s homepage"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 7.5 8 3l5.5 4.5M4 6.5V13h3V9.5h2V13h3V6.5"/></svg></a>\\n   \\1\\n  </div>',
        index_html,
        count=1,
    )
    index_html = index_html.replace(
        "<span>Google Scholar · OpenAlex · Natural Earth</span>",
        '<span><a href="/">Homepage</a> · <a href="/misc/">Misc</a> · Google Scholar · OpenAlex · Natural Earth</span>',
    )
    index_path.write_text(index_html, encoding="utf-8")
    print("Injected Home button and footer links into index.html")

m = re.search(r"window\.CITATION_DATA=(\{.*?\});</script>", index_html)
if not m:
    print("Note: window.CITATION_DATA not found in index.html; kept existing _data/misc.yml stats.")
    sys.exit(0)

payload = json.loads(m.group(1))
stats = payload.get("stats", {})
as_of = str(payload.get("manifest", {}).get("as_of", ""))[:7]

updates = {
    "citing_works": f"{stats['citing_works']:,}" if "citing_works" in stats else None,
    "cities": f"{stats['cities']:,}" if "cities" in stats else None,
    "countries": f"{stats['countries']:,}" if "countries" in stats else None,
    "institutions": f"{stats['institution_count']:,}" if "institution_count" in stats else None,
    "snapshot": as_of or None,
}

for key, val in updates.items():
    if val:
        yml_text = re.sub(
            rf'^(\s*{key}:\s*)".*?"',
            rf'\1"{val}"',
            yml_text,
            flags=re.MULTILINE,
        )

yml_path.write_text(yml_text, encoding="utf-8")
print("Updated _data/misc.yml stats:", updates)
PY

cd "${REPO_ROOT}"

# Refresh the per-paper yearly citation bars shown on the Pubs page
python3 _utils/citation_yearly.py

echo ""
echo "Changed files:"
git status -s misc/citations_vis _data/misc.yml _data/citation_yearly.yml

if [[ "${AUTO_PUSH}" == "true" ]]; then
  if [[ -n "$(git status --porcelain misc/citations_vis _data/misc.yml _data/citation_yearly.yml)" ]]; then
    SNAP_DATE="$(date +%Y-%m-%d)"
    git add misc/citations_vis _data/misc.yml _data/citation_yearly.yml
    git commit -m "chore(misc): sync citation visualization (${SNAP_DATE})"
    git push
    echo "Committed and pushed to GitHub."
  else
    echo "No changes to commit."
  fi
fi

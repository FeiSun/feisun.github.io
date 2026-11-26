#!/usr/bin/env bash
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SRC_DIR="${1:-/Users/ofey/Research/citation_trend/citation vis/profiles/feisun/site}"
DEST_DIR="${REPO_ROOT}/misc/citations_vis"
DATA_YML="${REPO_ROOT}/_data/misc.yml"

if [[ ! -d "${SRC_DIR}" ]]; then
  echo "Source directory not found: ${SRC_DIR}" >&2
  exit 1
fi

mkdir -p "${DEST_DIR}"
rsync -av --delete "${SRC_DIR}/" "${DEST_DIR}/"

# Automatically refresh summary numbers in _data/misc.yml from index.html
python3 - "${DEST_DIR}/index.html" "${DATA_YML}" <<'PY'
import json
import re
import sys
from pathlib import Path

index_html = Path(sys.argv[1]).read_text(encoding="utf-8")
yml_path = Path(sys.argv[2])
yml_text = yml_path.read_text(encoding="utf-8")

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

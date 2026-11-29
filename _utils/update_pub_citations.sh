#!/usr/bin/env bash
# Refresh all citation data shown on the Pubs page, in one go:
#   1. per-year counts: new citestory snapshot (OpenAlex) in the citation_trend project
#   2. copy it into misc/citations_vis and rebuild _data/citation_yearly.yml (the bars)
#   3. totals: Google Scholar / Semantic Scholar counts in _utils/*_citation_info.json
# A step that fails is reported and the rest still run; nothing is committed.
#
# Usage: bash _utils/update_pub_citations.sh [citestory profile dir]
set -uo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
CITESTORY="/Users/ofey/Research/citation_trend/citation vis"
PROFILE="${1:-profiles/feisun}"
failed=()

echo "== 1/3 Per-year citations: citestory update (${PROFILE})"
(cd "${CITESTORY}" && python3 code/citestory.py update "${PROFILE}")
case $? in
  0) ;;
  2) echo "   Snapshot incomplete (rate limit or network); using the previous one. Rerun later to resume."
     failed+=("citestory update (incomplete, rerun to resume)") ;;
  *) failed+=("citestory update") ;;
esac

echo "== 2/3 Sync into the site and rebuild the bars"
bash "${REPO_ROOT}/_utils/sync_citations_vis.sh" "${CITESTORY}/${PROFILE}/site" || failed+=("sync_citations_vis.sh")

echo "== 3/3 Citation totals: Google Scholar and Semantic Scholar"
# citation_updater.py writes its JSON files to the current directory
(cd "${REPO_ROOT}/_utils" && python3 citation_updater.py) || failed+=("citation_updater.py")

echo "== Papers on the Pubs page without bars (no OpenAlex match or no citations yet)"
python3 - "${REPO_ROOT}" <<'PY'
import re, sys
from pathlib import Path
root = Path(sys.argv[1])
bib = (root / "_bibliography" / "papers.bib").read_text(encoding="utf-8")
keys = re.findall(r"^@\w+\s*\{\s*([^,\s]+)", bib, re.M)
yml = (root / "_data" / "citation_yearly.yml").read_text(encoding="utf-8")
have = set(re.findall(r'^  "([^"]+)":', yml, re.M))
missing = [k for k in keys if k not in have]
print("\n".join(f"   {k}" for k in missing) or "   none")
PY

echo
git -C "${REPO_ROOT}" status -s _utils/google_citation_info.json _utils/semantic_citation_info.json \
  _data/citation_yearly.yml _data/misc.yml misc/citations_vis | head -20
if ((${#failed[@]})); then
  printf 'Done with problems:\n'; printf '   - %s\n' "${failed[@]}"; exit 1
fi
echo "Done. Review the changes above, then commit and push."

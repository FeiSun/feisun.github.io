# Academic Homepage

## Updating citations on the Pubs page

Run this from the repo root:

```bash
bash _utils/update_pub_citations.sh
```

It refreshes both kinds of citation data:

| Shown on the page | Source | File the site reads |
|---|---|---|
| Per-year bars | OpenAlex, via citestory in `~/Research/citation_trend/citation vis` | `_data/citation_yearly.yml` (built from `misc/citations_vis/views.js`) |
| Citation count | Google Scholar (`_utils/citation_updater.py`) | `_utils/google_citation_info.json` |

Steps the script runs:

1. `citestory.py update profiles/feisun` takes a new snapshot. If it stops partway (rate limit, network), rerun later and it resumes.
2. `_utils/sync_citations_vis.sh` copies the snapshot into `misc/citations_vis/` and rebuilds the bars (`_utils/citation_yearly.py`).
3. `_utils/citation_updater.py` refreshes the totals. Google Scholar may block it; rerun later from another network.

When it finishes, it lists papers that still have no bars, shows the changed files and reports any step that failed. Nothing is committed: check the Pubs page locally (`bundle exec jekyll serve`), then commit and push.

A paper has no bars when it has no citations yet or citestory found no OpenAlex match for it (`openalex_ids: []` in `profiles/feisun/data/targets.json`). Unmatched titles are searched again on every update.

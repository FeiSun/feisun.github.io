# Pubs

Page: `/publications/`. Styles `shelf` (live) and `classic`, set by `pub_style` in `_pages/publications.md`; previews at `/publications/shelf/` and `/publications/classic/`.

## Update

- **A paper**: add it to `_bibliography/papers.bib`, then its key with its topics to `_data/pub_topics.yml`. A forgotten key is listed without a mark and the build warns. Do not edit `papers.bib` to fix a display problem.
- **A topic (volume)**: add it under `volumes` in `_data/pub_topics.yml`, and a `ps-<id>` ornament to `_includes/pub_shelf.liquid`. From two more volumes on, raise both `900px` in `_sass/_pubs_shelf.scss`, or titles cross their frames.
- **Citation counts and bars**, all in one go: `bash _utils/update_pub_citations.sh`. It needs the citation project beside this repository and the network; what fails is reported and nothing is committed.

## Files

| File | Does |
|---|---|
| `_data/pub_topics.yml` | the volumes and each paper's topics |
| `_plugins/pubs-shelf.rb` | counts, labels and the draft's sheets, while the site builds |
| `_includes/pub_shelf.liquid`, `_sass/_pubs_shelf.scss`, `assets/js/pubs-shelf.js` | the shelf: markup, look, filter |
| `_includes/pub_list.liquid`, `_layouts/publication.liquid`, `_layouts/bib.liquid` | the list below and one entry of it |
| `assets/js/bib-slip.js`, `_sass/_bib_slip.scss` | Bib on a slip of paper, and the stamp when it is copied |
| `_utils/update_pub_citations.sh` | refreshes everything about citations; calls the next three |
| `_utils/sync_citations_vis.sh` | copies the citation visualization into `misc/citations_vis` |
| `_utils/citation_yearly.py` | per-year bars: `_data/citation_yearly.yml` |
| `_utils/citation_updater.py` | totals from Google Scholar and Semantic Scholar |

## How it works

`pubs-shelf.rb` takes the list that jekyll-scholar renders, reads each entry's id, adds its topics as data attributes and counts papers per volume. A book's width follows its count. The script only toggles: entries without the chosen topic fade and the list closes up. The chosen book stays in the row, unseen, and keeps the focus; what is taken out and turned is a copy with the cover on its side. With reduced motion the book is only lifted.

## Design decisions

- The page is a selection, so a paper shows title, authors, venue and links; counts stay small.
- The shelf sorts by topic, and is the list's catalogue, not the papers themselves. Marks beside an entry are classification labels and always stay.
- Preprints are a clipped, marked-up draft leaning on the books.
- All yearly bars share one scale. The count is Google Scholar's, the bars are OpenAlex's; they do not add up and the tooltip names both.
- Dropped: hero cards and large numbers, conference logos, a shelf by year, papers flying between books and list (treating the list as physical papers makes all of them move).

Check the built page after editing the stylesheet: the CSS minifier breaks `calc(a + b)` and some colours with alpha.

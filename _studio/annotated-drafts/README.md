# Annotated Drafts

Page: `/misc/annotated-drafts/` · card on `/misc/` · both card styles: `/misc/drafts-styles/`

## Update

```bash
python3 _studio/annotated-drafts/update.py
```

1. **A new draft**: put the annotated PDF in its paper's folder under `assets/pdf/paper/`. Dates come from the marks inside the PDF, not from the file name.
   **A new paper**: also add an entry to `private/papers.yml` ([example](papers.example.yml)). Keep rebuttals and replies to reviewers in other folders, or leave them out with `only` / `skip`.
2. Run the command. Notes nobody has read yet are **not shown**; they are listed in `private/review.txt`.
3. In that file put `+` (show) or `-` (hide) in place of `?`, and run the command again.
4. Look at the page, above all at first pages: author blocks, e-mails, author footnotes, the group's repository links and acknowledgements are blanked automatically, but layouts differ. Add boxes under `blank` in `private/papers.yml` where something is left.
5. Commit `misc/annotated-drafts`, `_data/annotated_drafts.json` and `_studio`.

`--review` takes the decisions and lists what is unread, without building. Pictures are cached by PDF, page, blanked boxes and `pages.py`, so a run takes about a minute and a half instead of six. New files are put in place only when everything is made and checked; nothing is committed.

It stops, leaving the page as it was, when the authors on a first page cannot be found, a page has no text to search, a `blank` box belongs to no draft in use, or a line in `review.txt` cannot be read. Only marks signed by a name in `SIGNED` (`marks.py`) are used. **Pen strokes are not reviewed**: handwriting would be shown, so look at new drafts written with a stylus.

Needs Python 3.9+, `pypdf`, `Pillow`, `fonttools`, `brotli`, `PyYAML`, poppler (`pdftoppm`, `pdftotext`), and the typeface [LXGW WenKai GB](https://github.com/lxgw/LxgwWenkaiGB) Medium (v1.530, SIL OFL 1.1) as `font/LXGWWenKaiGB-Medium.ttf`.

## Never in git

| What | Where |
|---|---|
| The annotated PDFs | `assets/pdf/paper/` |
| The list of papers with folder and file names | `private/papers.yml` |
| Notes that are not shown | `private/hide.txt` |
| Notes read and kept; notes to read | `private/seen.txt`, `private/review.txt` |
| Cached pictures | `private/cache/` |

They exist only on this machine: **back up `private/` and the PDFs.** Losing `seen.txt` is safe (every note has to be read again); losing `hide.txt` means hidden notes come up for review again, as long as they are not in `seen.txt`.

What to keep and what not is written in `private/POLICY.md`.

## Files

| File | Does |
|---|---|
| `private/papers.yml`, [example](papers.example.yml) | the papers: folder, titles, link, colour |
| [update.py](update.py) | the one command: review, build, check, put in place |
| [marks.py](marks.py) | reads drafts and marks from PDFs; finds what must be blanked |
| [pages.py](pages.py) | page pictures: large, small map, booklet leaf |
| [font.py](font.py) | cuts the typeface into three web fonts |
| `misc/annotated-drafts/` | the page: `index.html`, `app.js`, `style.css`; generated: `data.js`, `drafts/`, `maps/`, `leaves/`, `hand*` |
| `_includes/annotated_drafts_entry.liquid` | the card; `style: clip` or `fold` in `_data/misc.yml` |
| `misc/annotated-drafts/clip.*` | card style "clip": a clipped pile per paper, one sheet per draft |
| `misc/annotated-drafts/{booklet,entry}.*` | card style "fold": booklets with five pages of the most annotated draft |

## How it works

A mark in a PDF is data: type, position, colour, text, time of creation. `update.py` renders the pages *without* their annotations and writes the marks to `data.js`; the page lays them over the picture again.

- **Three layers per page**: the picture; highlights as coloured boxes multiplied onto it; pen strokes and leader lines as SVG. Notes are real text.
- **Margins**: each note goes beside its passage, pushed apart where they would collide and made smaller when a column is full. So highlights and strokes are exactly where they were, margin notes are set anew.
- **Replay**: marks sorted by time, at an even pace. The ruler below shows the true times, with the hours between sittings folded; the desk takes the light of the hour.
- **The row**: all marked pages side by side, three in view. While playing it slides only when the next note is out of view, and the pen waits until the page has arrived.
- **Small maps**: every draft's pages in a canvas, with every mark made so far at its place.
- **Data sizes**: pages are lossless WebP with 16 colours (96 with plots); fonts are split by `unicode-range`.

`#slug/draft/note` opens a moment, for example `#blinded/1/40`.

## Design decisions

Kept:
- Starts with everything written; play writes it from blank. Written notes never fade, nothing dwells or zooms.
- Each draft is a separate version and has its own map. How the marks are spread over a whole draft is the most telling thing on the page.
- Highlights keep the PDF's colours. A hidden note leaves its highlight.
- The note face must be readable small and the same on every machine.
- The card says at a glance what it is; the real notes are on the page. The pen strokes on the clipped piles are drawn.

Dropped:

| Tried | Why |
|---|---|
| Camera moving to each note | uncomfortable to watch |
| Veiling the draft's text | no need; hides what the notes are about |
| Dwelling on chosen notes, the rest dimmed | an editor's emphasis; the page shows a process |
| Running-script handwriting face | hard to read, worst in mixed Chinese and English |
| All 43 drafts as one row of sheets on the card | dense, nothing to rest on |
| A draft history as one folded strip on the page | joins separate versions and loses the maps |
| Leaves from several drafts in one booklet | a booklet is one document |
| Ink-only view, colour tabs beside titles | not needed |

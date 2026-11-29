# Implementation notes

## 2026-11-28: Remove "Highest role" staircase from service page

- Assumptions/decisions: Removed the whole ascent row (label, staircase SVG, milestone dots, PC/SPC/AC/SAC scale) above the conference-roles matrix in `_pages/service.md`, along with its CSS and Liquid computation.
- Tradeoffs/deviations: None.
- Implementation notes: `role_first` was only used by the staircase and was removed. `role_short` is kept because the "peak" column still uses it. The `is-in` IntersectionObserver JS stays because the cell animation uses it.
- Tests: Built locally with `bundle exec jekyll serve`. `/service/` renders, there are no `.svc-asc`/`.svc-ms` elements left, and the peak column shows correctly.
- Follow-ups: None.

## 2026-11-28: Trim service page matrix; silence link-checker 403s

- Assumptions/decisions: User picked three trims: matrix hint text, "Venues / year" histogram, and legend counts. Kept the Workshop/Conference tags on organizing rows.
- Tradeoffs/deviations: Legend hover-spotlight still works; only the `<b>` counts and the c1–c4 tallies are gone.
- Implementation notes: Added `scholar\.google\.com`, `openreview\.net`, `anonymous\.4open\.science` to `.lycheeignore`. These sites return 403 to bots, so the links are valid but lychee can't verify them. Also fixed the missing trailing newline on that file.
- Tests: Local `jekyll serve`: no `.svc-hist-bar`/`.svc-mx-hint` in the DOM, legend shows labels only, and the matrix renders. The CI link check isn't re-run locally (lychee isn't installed).
- Follow-ups: If CI still fails, check the run's error summary for hosts other than these three.

## 2026-11-28: Quiet redesign of publication entries (Pubs + Home)

- Assumptions/decisions: Tone is understated; no hero cards or stat strip. Each entry is a grid: venue abbreviation (plain text) | title, authors, venue line with note and award | Google Scholar link holding a yearly-citation sparkline and the exact count. Abs/Bib are real `<button aria-expanded>`; other links are muted text. The Pubs header is left-aligned and the Google Scholar sentence moved into it.
- Tradeoffs/deviations: Sparkline heights use one scale across all papers (exponent 0.3 of the busiest year of any paper), not the per-paper scale of the misc picker, so the column can be compared down the page. Bars come from OpenAlex (`misc/citations_vis/views.js`), the number from Google Scholar (`_utils/google_citation_info.json`), so the two don't add up; the tooltip names both sources. The Semantic Scholar "H-Impact" badge is gone; its count is only in the tooltip / aria-label. Dropped the altmetric, dimensions, inspirehep and `preview` thumbnail code from `bib.liquid` (all disabled in `_config.yml`, no bib entry uses them). Venue colours in `_data/venues.yml` are no longer used.
- Implementation notes: `_utils/citation_yearly.py` writes `_data/citation_yearly.yml` (SVG path data per bib key, matched by normalized title); `_utils/sync_citations_vis.sh` now runs it and includes the file in its commit. New Liquid tag `google_scholar_citations_exact` (`_plugins/google-scholar-citations-exact.rb`) prints the count with thousands separators. `common.js` toggles now target `.links .abstract/.bibtex` and keep `aria-expanded` in sync. Removed per-author `console.log` scripts and the stray space before author commas. `--pub-muted` (#676767 light, #a3a3a8 dark) replaces the 3.8:1 global light grey for small text.
- Tests: Local `jekyll serve`; Pubs and Home checked at desktop and 375px, light and dark. Abs/Bib toggle, one open at a time, aria-expanded tracks, keyboard focus visible. Detector on built Pubs HTML: 226 findings before, 37 before the last two fixes (line-height of abstract text, header grey), not re-run after. Independent review found the title-regex miss (`sun-2016-aaai`), a nowrap overflow on expanded authors, ragged body widths and too-small bars; all fixed and re-checked (48 papers have bars, body width uniform).
- Follow-ups: 6 listed papers have no bars (not in the vis data) and 9 have no Scholar id, so no count. One entry uses abbr `ACL Findings` instead of `ACL (Findings)` and gets no venue link. Abs/Bib have no `aria-controls`; the "N more authors" expander is still click-only. The plugin caches the JSON per process, so `jekyll serve` needs a restart after `citation_updater.py`. Research-thread tags (what the author works on) are not built yet.

## 2026-11-28: Pubs entry tweaks: award column, pills, darker text, Scholar ids

- Assumptions/decisions: Awards now sit in the right column (`.pub-side`) under the sparkline + count, in the theme colour with a small drawn trophy. On mobile `.pub-side` uses `display: contents`, so the count stays top-right and the award gets its own row below the entry. Dividers between papers were removed; only year/Preprint headings keep a rule. Links are outlined pills, and the open Abs/Bib pill is filled. Secondary text is near-black (#3d3d3d light / #d6d6da dark).
- Tradeoffs/deviations: Pill borders are solid #8a8a8a / #7a7a80 so they reach 3:1. Hover text (theme blue on the chip) is about 4.3:1 in light mode, just under 4.5.
- Implementation notes: A global rule in `_base.scss` paints every `span` with the text colour, so spans inside entries now get `color: inherit` (award text, count, note, "more authors"). I added 8 `google_scholar_id` fields to `papers.bib`. The ids come from the saved Scholar profile page (`citation_trend/citation vis/profiles/feisun/scholar.html`), matched by normalized title. Backup: scratchpad `papers.bib.bak`.
- Tests: Local `jekyll serve`, desktop and 375px, light and dark. 50 entries now show a count (45 before). 54 entries still listed. An independent review found the span colour bug, weak pill borders and a square focus ring; all fixed and re-checked.
- Follow-ups: `fu-etal-2026-Steering` is not on Scholar yet. "Fine-tuning Done Right in Model Editing" and "GoalRank" are on Scholar but the upstream OpenAlex matching in `citation_trend` lists them as unmatched, so they show a count but no bars. MemBubble / Revisiting / AuditAgent have 0 citations, so nothing is shown.

## 2026-11-28: Home page redesign, design exploration (no site code changed)

- Assumptions/decisions: Direction chosen by the user is "Preprint" (paper-like typesetting, not a literal arXiv page). Details of the old home page to carry over are listed in `PRODUCT.md` (Lu Xun calligraphy name, Cairo Play "Fei", career arrow line, bot caption). Citation counts stay off the home page.
- Tradeoffs/deviations: Work so far is static mock-ups only, in the untracked `.impeccable/mocks/decision/`. Current candidate: `preprint-v2.html`. Earlier candidates are kept beside it.
- Implementation notes: Mock body serif falls back to a system face (Iowan Old Style); a real build needs a self-hosted serif, which requires the user's approval. Selected papers in v2 are the six `selected={true}` entries of `papers.bib`. Added a `mocks` static-server entry to `.claude/launch.json` (127.0.0.1:4173).
- Tests: v2 viewed at 1440x900 and 375x812; fonts, crop and wrapping checked by eye. No detector or independent review run yet.
- Follow-ups: Build as a switchable home style (`home_style` in `_pages/about.md`, old design kept as `classic`); dark mode; choose the body serif.
- Update (v3, `preprint-v3.html`): name smaller (2.45rem), "Abstract" and "Figure 1" labels removed, text links replaced by the old site's icons (Font Awesome + Academicons, font files copied into `mocks/decision/fonts/`), Tufte-style margin column holding the portrait and section labels. Tooltip text for 孙飞 moved into CSS `::after` so copying the name no longer pastes it.
- Update (v4, `preprint-v4.html`): user preferred v2's layout over v3's margin column, so v4 keeps v2's grid (title block with portrait on the right, research and news left, publications right) and carries over v3's smaller name, icons, unlabelled intro and caption, and contrast fixes.
- Decision (2026-11-28): body text stays serif (content in serif, interface in Poppins); compared side by side with an all-Poppins version (`preprint-v4-sans.html`, `compare.html`). Header is now sticky; its rule turns light grey after scrolling. The serif face for the real build is still to be chosen and self-hosted.

## 2026-11-28: Conference logos in the venue column (version B)

- Assumptions/decisions: The user compared three versions on a mock page: B, the original logo as a one-colour mask; C, hand-drawn line art; D, the logo traced into outlines. They chose B. Journals get no logo. A logo shows only when a file exists for that edition; otherwise the venue text is shown alone.
- Tradeoffs/deviations: Each logo is scaled to the same ink area (2100 CSS px²) and capped by a 100×34 box, so wide wordmarks come out shorter and compact marks taller. Colour information in the originals is lost, e.g. the red "2019" on the RecSys skyline.
- Implementation notes: Downloaded originals go in `assets/img/venues/<venue>-<year>.png`. The user approved the 4 files. CIKM 2019 came from the Wayback copy of cikm2019.net, because the live server timed out. `_utils/venue_logos.py` writes masks to `assets/img/venues/mono/` (400×136 at 4x) and the list of keys to `_data/venue_logos.yml`; per-logo crops live in `CROPS`. In `bib.liquid` the key is the abbr with " (…)" and " Findings" removed, lowercased, plus "-<year>". `.pub-logo` paints the mask in `currentColor`. The mock page and the C/D scripts were deleted.
- Tests: Local `jekyll serve`: Pubs page, desktop and 375px, light and dark; no horizontal overflow.
- Follow-ups: 34 more conference editions need logos. Collect the URLs, get user approval, then download and run the script. Some logos will need a crop entry.

## 2026-11-28: Two standalone Model Editing project pages

- Assumptions/decisions: Deliver two English HTML previews in `_previews/model-editing/` for local comparison before choosing a project-page design.
- Tradeoffs/deviations: Both editions summarize the four papers and link to original evidence. B uses an illustrative edit and a chronological narrative. C uses book jackets that open the corresponding reading notes.
- Implementation notes: Each file embeds its styles and illustrations, uses local system fonts, and works when opened directly from disk. The personal-site link uses its configured domain, ofey.me.
- Tests: Opened both pages in Chrome at 320, 390, 768, 1024 and 1440 pixels. Checked desktop and mobile screenshots, all fragment targets, zero horizontal overflow and zero external resource requests. Checked paper and code links against the publisher and repository pages.
- Follow-ups: Choose an edition if adding a public project route.

## 2026-11-28: Switchable home styles, "preprint" style built

- Assumptions/decisions: `home_style` in a page's front matter picks the style (`preprint`; unset = classic, the old page, unchanged). `_pages/about.md` is still classic; a preview of the new style is at `/home/preprint/` (`sitemap: false`). The site's own fixed navbar (social icons left, nav right) is used instead of the mock's header. Preprint content lives in `_data/home.yml`; the classic style still reads the body of `about.md`, so intro text exists in two places. Research wording follows the old about page (American spelling).
- Tradeoffs/deviations: Research run-in heads are italic regular, not semibold italic: only Regular, Italic and Semibold of Libertinus are shipped. Links use the site theme colour (#0076df light / cyan dark) instead of the mock's darker blue.
- Implementation notes: Libertinus Serif v7.051 (OFL-1.1, from github.com/alerque/libertinus release zip, sha256 4d9be29b…8c92) — only the three WOFF2 files + OFL.txt are in `assets/fonts/libertinus/` (~600 KB); font URLs are relative to main.css. New files: `_includes/home/preprint.liquid`, `_layouts/bib_preprint.liquid` (jekyll-scholar `--template`), `_sass/_home_preprint.scss` (imported in main.scss). `_base.scss` forces Poppins/1rem on every `p` and a colour on every `span`; the style resets both with `:where()` inside `.home-pp`. `header.liquid` hides the name brand when `home_style` is set. A second Jekyll (`jekyll-home`, port 4001, destination in the session scratchpad) was used so the other session's server on 4000 and `_site` were not touched.
- Tests: Built locally; checked `/home/preprint/` at 1280 and 375, light and dark; fonts load (3 faces); classic `/` output has no preprint markup; preview page absent from sitemap.xml. Impeccable detector: low-contrast (fixed, faint grey raised to #8b8f98, section numbers use the meta grey) and one cramped-padding warning on bibliography `li` (not visible; left). Independent review: no blocking defects; fixed tooltip semantics (role/aria-label on the group, visible focus ring), mobile top gap, root-absolute font URLs.
- Follow-ups: Switch `/` by adding `home_style: preprint` to `_pages/about.md`. Tooltip cannot be dismissed with Escape. News item "Contributions are welcome ！" has a full-width "！" after a space (content fix in `_news`). Poppins and Cairo Play still come from Google Fonts (slow or blocked in mainland China); consider self-hosting.

## 2026-11-28: Integrate both Model Editing editions into Projects

- Assumptions/decisions: Used the personal site's existing Projects route and enabled its navigation item. The showcase links to two readings of the same series. Existing collection pages remain accessible through a compact archive.
- Tradeoffs/deviations: The narrative edition has a marked-up paper slip. The reading-room edition has an inline bookshelf. Both use the native layout and theme.
- Implementation notes: A shared project layout and four study records supply evidence and references to both editions. The cover shelf reuses the detail-page illustrations. The previous standalone previews were preserved byte for byte.
- Tests: Opened all three Jekyll routes through the existing local server. Checked both cover links, chapter anchors, archive links, active navigation, and light/dark rendering. Chrome reported no horizontal overflow at 320, 390, 580, 768, 1024 or 1440 pixels and no local HTTP errors.
- Follow-ups: The pages are available locally for comparison before publication.

## 2026-11-28: One Model Editing project with four interactive studies

- Assumptions/decisions: Projects now links to one canonical detail route, /projects/model-editing/. The entry uses the marked-up editing slip. The small illustrated covers inside the feature navigate to the four studies. Earlier editions remain available for comparison.
- Tradeoffs/deviations: The before/after story and ROME comparisons work with native controls. The Mirage sequence starts on demand. The LocFT update schedule is illustrative, with measured 1,000-edit and 100,000-edit results reported separately.
- Implementation notes: Evidence is linked to the primary figures, tables and sections. The authors’ local copies of the original Butterfly figure and the static and animated Mirage SVGs are served with the site.
- Tests: Verified the live group's animation reference and checked the four papers. Exercised card hit targets, four anchors, both GPT-J states, three ROME model panels, SVG play/pause/seek/replay, mobile protocol switching and all nine training steps in Chrome. Checked six viewport widths (320–1440 px), dark theme, reduced motion, and JavaScript-disabled fallbacks. Local requests returned no HTTP errors.
- Follow-ups: Local preview for review before publication.

## 2026-11-28: Conference logos for the remaining editions

- Assumptions/decisions:
  - The user approved the download list. 25 files were downloaded (the earlier count of "28" was a miscount): 19 edition logos plus 6 series logos. The plain ACL mark is copied to acl-2026, emnlp-2021 and naacl-2025.
  - ICDE 2022 was dropped after processing because its only mark is a small gradient photo that turns into a grey block. It shows text only.
  - AAAI 2016/2026, IJCAI 2020, KDD 2020/2022, SIGIR 2011, WebConf 2025 and all journals stay text-only.
- Tradeoffs/deviations:
  - SVG logos (iclr, icml, neurips, sigir-2025/2026, webconf-2022) were rendered once to PNG with headless Chrome (`--screenshot`, transparent background). Only those PNGs are kept in assets/img/venues/, so the script needs no SVG library.
  - Series logos are scaled to 45% of normal ink area (WEIGHT), because a lone solid ACL mark reads much heavier than a wordmark.
- Implementation notes:
  - `_utils/venue_logos.py` now reads .png and .jpg, uses PIL channel ops instead of a per-pixel loop, and takes three per-logo settings:
    - MODES: `alpha` for white logos, `light` for a logo on a dark banner (wsdm-2021), `dark` to drop a grey wash (acl-2015);
    - CROPS: negative right/bottom values count from the edge;
    - ERASE: boxes cleared before measuring the ink, for cikm-2021's date line and wsdm-2021's small text.
  - The default ink curve is slightly steeper than before (full ink below a lightest channel of 100, zero above 230).
  - 30 masks in total, about 380 KB; originals about 2.3 MB.
- Tests:
  - Ran `python3 -I _utils/venue_logos.py`: 30 logos.
  - All 30 mask URLs on /publications/ return 200.
  - Checked the masks on contact sheets, and the Pubs page in light, dark and mobile (375px).
- Follow-ups:
  - Some edition logos keep small city/date text that is unreadable at 34px: kdd-2026, sigir-2024, sigir-2026.
  - webconf-2021's horse disappears into its filled circle.
  - Adding a logo later: save it as `assets/img/venues/<abbr base lowercased>-<year>.png|jpg`, then rerun the script.

## 2026-11-28: Restore the editorial Model Editing cover on Projects

- Assumptions/decisions: Applied the supplied poster composition to the Projects index. The navy cover sits under the shared site navigation. Its main spread links to the project, and its separate paper credit links to the publication.
- Tradeoffs/deviations: The studio correction is typeset as responsive HTML with a vector proofreading mark. In the narrow layout the paper follows the headline. Projects uses the standard collapsed menu below Bootstrap’s large breakpoint so the navigation fits the preview pane.
- Implementation notes: The index uses the default shell and supplies its own Projects heading. No image or font download was needed.
- Tests: Checked the Jekyll output and CSS fingerprint, inspected desktop (1440px), phone (390px) and the in-app pane, then clicked through to the canonical research feature and returned to the cover.
- Follow-ups: Local preview for review before publication.

## 2026-11-28: Present Model Editing as a Projects listing

- Assumptions/decisions: Used the standard page layout and the Misc header spacing. The project occupies one bordered entry in the normal reading column, above the archive.
- Tradeoffs/deviations: Kept the navy field and proofreading mark in a compact thumbnail. The main project link and the related paper remain separate destinations.
- Implementation notes: Replaced the full-width spread styles with scoped listing styles, including a compact phone layout. The project detail page is independent.
- Tests: Verified the generated header, stylesheet fingerprint, project and paper URLs. Inspected desktop and phone layouts and opened the detail page from the entry before returning to Projects.
- Follow-ups: Local preview for review.

## 2026-11-28: Logo review folder for manual cropping

- Assumptions/decisions:
  - The user will crop the logos by hand, and the script will then only process the files the user has checked.
  - `_venue_logos/` is ignored by Jekyll because its name starts with an underscore.
- Implementation notes:
  - `_venue_logos/original/` holds every downloaded file, including the SVGs and ICDE 2022.
  - `_venue_logos/crop/` holds full-colour PNG starting points: the current CROPS and ERASE settings are applied and the margins trimmed. The wsdm-2021 erase is not applied, so that the banner stays intact.
  - `_venue_logos/colour-options.png` compares four colour treatments in light and dark mode. Sizes in it use a draft rule: height = 24px × aspect^-0.3, width capped at 100px.
- Follow-ups:
  - Once the user has checked the crops, switch `venue_logos.py` to read `_venue_logos/crop/`, drop CROPS/ERASE, apply the chosen colour treatment and the new size rule, and remove the originals from `assets/img/venues/`.

## 2026-11-28: Fit the navy editorial cover inside the project card

- Assumptions/decisions: The card boundary in the supplied screenshot defines the cover area, including the related-paper row.
- Tradeoffs/deviations: Used a two-line desktop headline and a compact mobile line break. The tilted sheet shares the card background.
- Implementation notes: Scoped markup and styles to the Model Editing listing. The Projects heading, introduction, archive and detail route retain their existing structure.
- Tests: Confirmed the generated card and stylesheet fingerprint, both link destinations, and the desktop and phone compositions in the local browser.
- Follow-ups: Local preview for review.

## 2026-11-28: Remove the related-paper row from the Projects card

- Assumptions/decisions: Scoped to the Projects listing.
- Tradeoffs/deviations: None.
- Implementation notes: Removed the row, its divider and unused styles. Matched the bottom padding to the top padding.
- Tests: Verified that the rendered card links only to the Model Editing detail page.
- Follow-ups: None.

## 2026-11-28: Preprint mock v5 (back to the v1 "preprint" look)

- Assumptions/decisions: user prefers the first preprint mock (centred arXiv-style title, abstract, two columns). New file `.impeccable/mocks/decision/preprint-v5.html`; `preprint.html` left untouched. Name restored to Cairo Play / Poppins Light / Lu Xun with hover note; link row replaced by the old site's icons (email, Scholar, GitHub, X); STAR Group linked in the abstract. "Abstract" heading kept (user only asked to drop "Figure 1"). Left of running head stays italic "Home"; nav no longer repeats Home.
- Tradeoffs/deviations: v1 sizes were all `vw` (page scaled with window); v5 uses rem in a 900px column and a sticky running head. Photo shown at its own 1:1 ratio, 62% of column width, centred, no crop. Research text is the v1 wording the user quoted. References in paper style with initials and self in bold, all six `selected` papers; "all news →" and "all publications →" added to section heads. Body in self-hosted Libertinus Serif (copied into mock fonts/).
- Implementation notes: side stamp hidden below 1060px; justified text only on desktop.
- Tests: viewed at 1280 and 375 widths in the browser pane.
- Follow-ups: not yet built into the Jekyll site; would become a second switchable `home_style`.

## 2026-11-28: Remove four template projects from the site

- Assumptions/decisions: Marked the four template documents as unpublished so their sources are retained.
- Tradeoffs/deviations: None.
- Implementation notes: The existing Projects template hides its archive when the collection is empty.
- Tests: Verified that the generated index has no archive, the four example routes have no generated pages, and the Model Editing entry still links to its detail page.
- Follow-ups: None.

## 2026-11-28: Conference logos dropped; venue moved to the right column

- Assumptions/decisions:
  - The user dropped the logo idea: the logos differed too much and still looked messy after normalisation.
  - "Venue name on the right, citations under it" was read as: the venue abbreviation goes at the top of `.pub-side`, above the sparkline and count, with the award line below.
- Implementation notes:
  - `bib.liquid`: the left `.pub-venue` column and its logo lookup are gone. `.pub-venue` now renders inside `.pub-side`, which is shown when the entry has an abbr, citations or an award.
  - `_base.scss`: the grid is now `minmax(0,1fr) 8.25rem` with areas "body side", and the venue is right-aligned. Mobile keeps the venue/citation row above the body. The `.pub-logo` rule is removed.
  - Deleted everything the logo work created: `assets/img/venues/`, `_venue_logos/`, `_utils/venue_logos.py`, `_data/venue_logos.yml`. The two earlier notes entries on logos are kept for history only; none of that code exists any more.
- Tests:
  - Checked /publications/ in light, dark and mobile (375px), and the selected papers on Home.
  - 52 venue labels on Pubs and 6 on Home.

## 2026-11-28: Text-link row, coloured venue, Scholar yearly attempt

- Assumptions/decisions:
  - Of the three mocks the user compared, they picked C.
  - Abs/Bib/PDF… are now a quiet row of bold text links split by 1px hairlines. Hover and open use the theme colour plus an underline.
  - The venue label uses its colour from `_data/venues.yml`: conference orange #F25D27, journal indigo #4E52A6. A small square in that colour sits before the name.
  - Venue text is mixed toward black in light mode (78%) and toward white in dark mode (72%) so it stays readable.
- Tradeoffs/deviations:
  - On ≤640px the hairlines are dropped in favour of a 1.1rem gap, because wrapped rows would otherwise start with a hairline.
  - The `--pub-chip*` variables were replaced with `--pub-rule`.
- Implementation notes:
  - New `_utils/scholar_yearly.py` fetches each paper's Scholar "cites per year" histogram through `scholarly`, the library `citation_updater.py` already uses.
    - It spaces requests 15–30 s apart and uses no proxy.
    - It skips papers already cached and stops on the first error.
    - It writes `_utils/google_citation_yearly.json`.
  - First run: the author-profile requests worked, but the first per-paper request came back as a non-paper page.
    - A diagnostic request then got "MaxTriesExceeded: Cannot Fetch from Google Scholar", i.e. Scholar blocked this IP after 3 requests.
    - Stopped as agreed. The bars stay on OpenAlex, and the empty JSON was deleted.
- Tests:
  - Checked /publications/ in light, dark and mobile (375px).
  - 51 venue labels are coloured. The one `ACL Findings` entry has no venues.yml match and renders uncoloured.
- Follow-ups:
  - Retry `scholar_yearly.py` later from a network Scholar isn't blocking. It resumes where it stopped.
  - `citation_yearly.py` still needs to prefer the Scholar counts once they exist; that is not wired up yet.
  - Normalise `abbr = {ACL Findings}` to `{ACL (Findings)}` in papers.bib.
- Review fixes (same day):
  - The dark-mode venue colour never applied: the top-level rule lost on specificity to the nested light rule. It is now nested as `html[data-theme="dark"] &` at 66% toward white.
  - Measured on #1c1c1d: conference text rgb(246,148,112), journal text rgb(138,141,196), both comfortably above 4.5:1.
  - The square is mixed 80% toward white in dark mode.
  - The venue link got the same 2px focus-visible ring as the paper links.
  - At 700px no link row wraps.

## 2026-11-28: Redesign the Model Editing research chapters

- Assumptions/decisions: Revised the English detail page for readers familiar with language models who want to judge the evidence in each paper. Brought paper titles and direct reading links to the start of each chapter.
- Tradeoffs/deviations: Distinguished selected stress cases from representative edits, implementation stability from recall, protocol changes from editor differences, and training-order experiments from parameter-location comparisons. Preserved the original Mirage animation.
- Implementation notes: Added the matched-count HardCF comparison, ROME positional example and paraphrase results, FT-M evaluation ablation, and architecture-specific location results. Secondary equations, per-editor data and the illustrative training timeline use disclosures.
- Tests: Checked added numbers against the four primary papers and their cited tables. Validated generated HTML anchors and data, three configurations per model/benchmark selector, mathematical disclosures, animation playback and seeking, the training slider, no-JS fallbacks, and layout at six widths from 320 to 1440 pixels. No local HTTP failures during browser tests.
- Follow-ups: Local preview for review.

## 2026-11-28: Three Workshop designs

- Assumptions/decisions: Made Folio the default at /workshop/. Atlas and Index are linked alternatives under the same route.
- Tradeoffs/deviations: Atlas uses small crops of the existing workshop screenshots. Only locations identified in the source images are shown.
- Implementation notes: All three pages read the RecSys workshop collection. Folio features the highest-priority event, Atlas presents the images, and Index groups editions by series. Workshop uses the same tablet navigation breakpoint as Projects.
- Tests: Checked the three generated Jekyll pages in Chrome at 320, 390, 580, 768, 1024 and 1440 px. Verified all four destination URLs per page, images, keyboard view switching, light/dark rendering, and no content or navbar overflow. The local CSS detector reported no findings.
- Follow-ups: None.

## 2026-11-29: Pubs links/venue weight, ACL Findings, missing sparklines

- Assumptions/decisions: links stay a text row but become uppercase, tracked, 0.72rem/700 in the theme blue (open/hover → text colour + underline); venue grows to 0.9rem with a 0.55em square. `fu-etal-2026-Steering` abbr normalised to `ACL (Findings)` so venues.yml colours and links it.
- Implementation notes: GoalRank, Fine-tuning Done Right and Steering Away have no bars because the upstream citation-vis pipeline (`citation_trend/.../targets.json`) matched them to no OpenAlex work (`openalex_ids: []`); views.js therefore has no yearly counts for them. Scholar retry of `_utils/scholar_yearly.py` failed on the first paper page (AttributeError in scholarly's parser, likely a block/consent page); stopped, empty cache removed.
- Tests: checked GoalRank/AuditAgent rows in light and dark; Steering venue now `--venue: #F25D27` linking to ACL Anthology.
- Follow-ups: add OpenAlex ids for the three papers in the upstream pipeline (or get Scholar data) and resync misc/citations_vis.

## 2026-11-29: Refine Atlas for the Workshop landing page

- Assumptions/decisions: Adopted Atlas at /workshop/ and kept the three comparison routes available separately.
- Tradeoffs/deviations: Reduced the supporting photographs to shallow landscape crops so the workshop titles occupy more of the page.
- Implementation notes: Matched the main page heading to Projects. The lead pairs the existing Dublin triptych with the research topic. Conference, year and location use secondary type. Theme colors and a single divider replace the tinted panel.
- Tests: Built Jekyll with the local gems in UTF-8 and third-party downloads and image generation disabled. In Chrome, checked the Projects heading match, four destinations, keyboard focus, original preview routes, images and widths from 320 to 1280 px in both themes.
- Follow-ups: None.

## 2026-11-29: Reader edit of the Model Editing feature

- Assumptions/decisions: The canonical project detail page needs one paper/code link pair per chapter. The shared project credit stays in the introduction.
- Tradeoffs/deviations: Removed duplicate chapter-end citations and disclosure rows. Kept the key experiments visible, linked the full ROME equations and the per-editor Mirage data to the primary papers, and exposed the LocFT schedule directly.
- Implementation notes: The Butterfly table displays all three tasks side by side with baseline, random and difficult-edit results. The Mirage SVG uses a filled native button with a state-specific icon and label; the static fallback still works without JavaScript.
- Tests: Re-rendered the feature through Jekyll and checked all four chapter links and main-page anchors. In Chrome tested keyboard play/pause/resume, scrub and replay, 44px button size, both themes, mobile protocol switching, model choices, all nine training steps, 320–1440px widths and no-JS fallback. No local HTTP errors.
- Follow-ups: Local preview for review.

## 2026-11-29: Add playback to the LocFT training schedules

- Assumptions/decisions: Start paused on update 1. Each second advances both schedules by one update until step 9.
- Implementation notes: A single button controls play, pause, resume and replay. Moving the slider pauses playback. Both plots and their accessible descriptions use the same step.
- Tests: JavaScript syntax and rendered asset fingerprints passed. In the local preview, played to step 3, paused, resumed through step 9, replayed with Enter, and used the slider keyboard controls to pause and return to step 1.
- Follow-ups: None.

## 2026-11-29: Restore the complete earlier Workshop banners

- Assumptions/decisions: Used the mastheads from the three existing official site screenshots, including the lettering embedded in each image.
- Tradeoffs/deviations: Desktop banners retain their different heights and share a bottom edge. Mobile shows each banner above its entry at the available width.
- Implementation notes: Re-exported the 2026, 2025 and 2020 WebPs from the original PNGs and replaced the second display crop with proportional sizing.
- Tests: Verified all three decoded image dimensions and the rendered fit on both Workshop routes at 320, 390, 640, 768 and 1280 px. Inspected desktop and mobile screenshots. No horizontal overflow.
- Follow-ups: None.

## 2026-11-29: Match Workshop typography to the site

- Assumptions/decisions: Applied the same site font family to Atlas and both alternative Workshop views.
- Tradeoffs/deviations: Reduced the Atlas lead and card title sizes to suit the sans-serif face and gave descriptions more line spacing.
- Implementation notes: Removed the Workshop serif override. The views now use the existing site typography and specify only size, weight, style and leading where needed.
- Tests: Compared computed font families for all Workshop text against the Projects page title on all four routes. Checked line bounds at 320, 390, 640, 768 and 1280 px, with no horizontal text overflow. Offline Chrome rendered the site’s sans-serif fallback for visual review.
- Follow-ups: None.

## 2026-11-29: Align the three Atlas archive banners

- Assumptions/decisions: Used a common 8:3 frame across desktop and mobile, keeping the original mastheads as the source images.
- Tradeoffs/deviations: Centered the banners horizontally and anchored them at the top. This trims peripheral scenery while keeping all three embedded titles and their principal subjects visible.
- Implementation notes: Replaced letterboxing and the mobile natural-height override with a shared proportional cover fit.
- Tests: Checked both Atlas routes in Chrome at 320, 390, 640, 641, 768 and 1280 px. Measured identical banner heights, equal widths to subpixel rounding, aligned desktop image edges and headings, and no horizontal overflow. Visually inspected the final row.
- Follow-ups: None.

## 2026-11-29: Use the editing-slip hero on the Model Editing detail page

- Assumptions/decisions: Applied the supplied composition only to the opening band. The existing Projects breadcrumb sits above the title; the four-paper index follows the band in its existing site column.
- Implementation notes: Used responsive HTML and CSS for the serif headline, peach italic question, signed byline and angled, ruled Rome-to-Oslo slip. The detail page uses the same compact navigation breakpoint as the Projects index.
- Tests: Inspected the hero at 1440px, 390px and the in-app pane. Verified that the four-paper index and all four generated chapter subtrees match their pre-edit digest, and that the local build uses the revised CSS.
- Follow-ups: Local preview for review.

## 2026-11-29: Match the featured Workshop caption to the archive

- Assumptions/decisions: Interpreted “全称” as the topic used by the other HCRS entries, “Human-Centered Recommender Systems”.
- Tradeoffs/deviations: None.
- Implementation notes: All four Atlas captions now share one template for the series and year, full topic, venue and optional location.
- Tests: Checked the generated homepage and Atlas preview for the four ordered 2027 fields, the official URL, and the four workshop headings.
- Follow-ups: None.

## 2026-11-29: Align the Model Editing header to the site column

- Assumptions/decisions: The four-paper navigation defines the header’s left and right edges. The banner inherits its parent width and sizes its headline relative to that column.
- Implementation notes: Removed the viewport breakout and full-bleed background. Reduced the slip, type scale and vertical padding.
- Tests: Browser measurements confirmed matching header and navigation bounds at 1440px (both 900px) and 390px (both 360px). Checked both layouts visually and verified the generated four-paper index and chapters against the previous digest.
- Follow-ups: Local preview for review.

## 2026-11-29: One-shot Pubs citation update script

- Assumptions/decisions: `_utils/update_pub_citations.sh` runs citestory `update` → `sync_citations_vis.sh` → `citation_updater.py`, then lists bib keys without bars and the changed files. It never commits or pushes; a failed step is reported and the rest still run. citestory exit 2 (incomplete snapshot) is reported as a soft failure since the site is rebuilt from the previous snapshot. README.md (previously just a heading) now documents the update.
- Tests: `bash -n` passes; the missing-bars block lists the expected 6 keys. The network steps were not run here (Scholar is currently blocking this machine).
- Follow-ups: `citation_updater.py` never exits non-zero, so a blocked Scholar run is not flagged as failed; check its log output.

## 2026-11-29: Preprint mock v5, balanced columns

- Assumptions/decisions: two columns now flow like a paper (CSS `column-count:2; column-fill:balance`) instead of two fixed grid columns, so both columns end at about the same height. Flow order: Research, Recent, Selected References (splits across columns between items), then the photo as a bottom float in the right column. The footnote sits under the columns like a page footnote.
- Tradeoffs/deviations: the balance point moves with content length and width; headings, list items and the figure never split. On phones, columns become a flex stack with the photo first.
- Tests: viewed at 1280 (column bottoms within ~15px) and 375.

## 2026-11-29: Preprint mock v5, photo in first view

- Assumptions/decisions: user rejected the photo as a bottom float; on a personal page the photo must be seen first. New top row (`.lead`, grid 1fr / 300px): Abstract and 1 Research on the left, square photo with caption on the right. Only 2 Recent and 3 Selected References flow in the balanced columns below (references split [1] | [2]–[6]). "Abstract" heading now left-aligned to its column.
- Tests: 1280 — photo fully in the first viewport, column bottoms 815/814px; 375 — photo right after the icons, before the abstract.

## 2026-11-29: Preprint mock v5, centred abstract and level columns

- Assumptions/decisions: "Abstract" heading removed; abstract back to a centred single column. Body is two grid columns: left 1 Research + 2 Selected References; right photo + 3 Recent + footnote. Sections renumbered in reading order (references were 3, now 2).
- Implementation notes: right column is a flex column with the footnote at `margin-top:auto`, so both columns end on the same line whenever the left one is taller (it is, by design). On phones `.col{display:contents}` and `order` gives photo, 1, 2, 3, footnote.
- Tests: 1280 — both column bottoms at 1141px, photo in first viewport; 375 — order checked.

## 2026-11-29: Update the Model Editing byline and footer

- Assumptions/decisions: Used the personal homepage in Wanli Yang’s local member profile and the site-relative homepage for Fei Sun.
- Implementation notes: Made each author name its own link. Removed the STAR Group project link and kept the return-to-top link right-aligned.
- Tests: Confirmed both destinations, the absent STAR Group footer link, and the valid return-to-top anchor in the generated detail page.
- Follow-ups: None.

## 2026-11-29: Preprint mock v5, order 1 Research / 2 Recent / 3 References

- Assumptions/decisions: user wants left = 1 Research + 2 Recent, right = photo + 3 Selected References, bottoms level. Footnote moved to the foot of the left column (`margin-top:auto`), which is also where a paper would put it (its marker is in that column).
- Tradeoffs/deviations: the left column was ~330px shorter than the right, so Recent now lists 12 real items from `_news` (was 5); the remaining ~80px is the space above the footnote. If built into the site, `news_limit` must be about 12, and the slack changes as news lines wrap.
- Tests: 1280 — footnote bottom and references bottom both at 1294px.

## 2026-11-29: Restore the Workshop category and use one featured banner

- Assumptions/decisions: Restored the original RecSys category and divider using the existing site category style. HCRS 2027 remains the highest-priority entry and occupies the full first row.
- Tradeoffs/deviations: Used a wide crop of the local 2027 workshop screenshot that preserves the title, bridge and waterfront in one photograph.
- Implementation notes: Category filtering and headings share the layout’s display_categories list. Atlas uses one 8:3 image per entry, with a versioned URL for the banner assets.
- Tests: Verified RecSys on all four Workshop routes. In Chrome, checked both Atlas routes at five widths (320–1280 px), the featured row width, the three aligned desktop archive items, banner dimensions and decoding, and absence of horizontal overflow.
- Follow-ups: None.

## 2026-11-29: Pubs titles wrap normally

- Implementation notes: removed `text-wrap: pretty` from `.publications .title`. It pushed words to the next line to lengthen the last line, so titles broke early with room left (11 of 54 at 1280px, e.g. Lin-2019-pareto, BERT4Rec, LoRec).
- Tests: computed style is now `wrap`; Pareto title fits "…in e-commerce" on line one.

## 2026-11-29: Preprint mock v5, references flow across the columns

- Assumptions/decisions: per user sketch, 3 Selected References starts in the left column under 2 Recent and continues under the photo in the right column (photo = top float). News back to 5 items.
- Implementation notes: two lists (`#refs-a`, `#refs-b`); a small script tries each split point and keeps the one with the closest column heights, preferring left <= right so the footnote (`margin-top:auto`) lands on the shared bottom line. Re-runs on font load and resize; on phones all items stay in one list. Photo widened 72% -> 86% of the column so the split [1][2] | [3]-[6] leaves only ~7px slack.
- Tradeoffs/deviations: needs JS; without it all references sit in the left column. Slack above the footnote can be up to about one reference (~55px) when content changes.
- Tests: 1280 — bottoms 1170/1169px; 375 — order photo, 1, 2, 3 (6 items in one list), footnote.

## 2026-11-29: Home style "paper" built into the site

- Assumptions/decisions: mock preprint-v5 became a third switchable style, `home_style: paper` (classic and preprint unchanged). Preview page `/home/paper/` (`_pages/home-paper.md`, not in sitemap). Social icons are shown in the title block, so `_includes/header.liquid` skips the navbar icons for this style only. Research wording for this style is `paper_research` in `_data/home.yml` (falls back to `research`).
- Tradeoffs/deviations: real news items are full sentences, longer than the mock's short forms, so the split is 1 reference left / 5 right with ~40px above the footnote. Venue shown from `abbr` ("Findings of EMNLP", "CSUR"). Side stamp prints `site.url` (shows localhost in dev). Libertinus `@font-face` rules stay in `_home_preprint.scss`; removing that file would drop this style's font.
- Implementation notes: `_includes/home/paper.liquid` (markup + inline balance script), `_layouts/bib_paper.liquid`, `_sass/_home_paper.scss`. Script moves `<li>`s between two lists only when needed and re-runs on width change, not on every resize.
- Tests: local Jekyll on 127.0.0.1:4002 (scratch destination; 4001 is another session's server). 1280 light/dark: last text lines of both columns at the same y; focus on a reference link survives a resize event; headings read "1 Research / 2 Recent / 3 Selected References". 375: order photo, research, news, six references, footnote; no horizontal overflow. `/` has no `home-pa` markup. Independent review: 4 defects (focus loss on rebalance, dead phone margin, 7px bottom offset, run-together heading names), all fixed and re-checked.
- Follow-ups: photo comes last in DOM on phones (screen readers read it after the footnote); empty second list stays in DOM on phones; section 3 heading still shows with zero selected papers; "！" in the latest news item is content in `_news`.

## 2026-11-29: Paper style, navbar as running head

- Assumptions/decisions: user found the site navbar out of style with the paper home. Restyled with CSS only, scoped by `body:has(.home-pa) #navbar` in `_sass/_home_paper.scss`: Libertinus Serif links at weight 400, active item italic instead of bold theme colour, full-width grey border replaced by a 0.5px ink hairline the width of the text block, opacity 1 (theme uses 0.95, which let body text show through). No markup change; other pages keep the theme navbar.
- Tradeoffs/deviations: the navbar look changes when leaving the home page. Needs `:has()` (all current browsers); without it the theme navbar shows.
- Tests: 1280 top and scrolled; 375 with menu open; `/` still Poppins, 0.95 opacity, navbar icons present.

## 2026-11-29: News archive desktop mockup

- Assumptions/decisions: Desktop light theme, with year headings borrowed from Pubs.
- Tradeoffs/deviations: Used local Avenir Next for Latin type because the site's web fonts were unavailable offline.
- Implementation notes: Saved the proposed layout in `_previews/news/annual-archive.png` using the existing navigation and News entries.
- Tests: Verified 27 source rows and visually checked year dividers, links and wrapped text at 1160 CSS pixels wide.
- Follow-ups: Production implementation awaits design selection.

## 2026-11-29: Paper style, navbar type reverted; name/icon page morph

- Assumptions/decisions: user chose to keep the theme's Poppins navbar on the paper home; only the text-width hairline and opacity 1 remain (serif link rules removed). Navbar left stays empty on the home page: the name is the title right below it.
- Implementation notes: cross-document view transitions in `_sass/_home_paper.scss` (global rules, since both pages must opt in): `.pa-name` and `.navbar-brand.title` share `view-transition-name: site-name`; `.pa-icons` and `.navbar-brand.social` share `site-social`. Root animation is disabled so every other navigation swaps instantly as before. Wrapped in `prefers-reduced-motion: no-preference`.
- Tradeoffs/deviations: works in Chrome/Edge and Safari 18.2+; Firefox loads pages as before. Each name must be unique per page, or the browser skips the transition.
- Tests: paper home -> Pubs in the browser pane: `pageswap` reported a view transition; Pubs has exactly one of each named element. The moving frames were not captured in a screenshot.

## 2026-11-29: Editorial front-page concept for News

- Assumptions/decisions: The most recent HCRS announcement leads the desktop mock, followed by three briefs and the yearly archive.
- Tradeoffs/deviations: The mock uses edited headlines, a simplified navbar and the site's bundled Libertinus Serif with local Avenir Next.
- Implementation notes: The blue Dublin bridge engraving is an AI-generated editorial illustration. The final concept is stored in `_previews/news/research-news-front-page.png`.
- Tests: Checked the headline, location, venue and briefs against the News and Workshop content. Visually checked text wrapping, illustration crop and archive at a 1240-pixel desktop width.
- Follow-ups: Static desktop concept only.

## 2026-11-29: Paper style, cleaner page morph; serif running head restored

- Assumptions/decisions: user found the name morph inelegant (text seemed to grow before moving). Cause: the transition name was on the full-width `<h1>` and the full-width icon `<nav>`, so the small navbar snapshot was stretched across a 900px box at the start. Now the name is on `.pa-name-in` (inline-block around the text) and `.pa-icons` is `inline-flex`; snapshots use `object-fit: contain`, so text only scales and moves. Easing changed to ease-in-out, 0.5s.
- Also per user: the paper home navbar is serif again (matches the page); `#navbarNav .navbar-nav` has `view-transition-name: site-nav`, so the menu cross-fades between serif and the theme's Poppins in place. The page body now cross-fades in 0.25s on every same-origin navigation (was an instant swap).
- Tests: flying boxes measure 250x49 (name) and 140x32 (icons), down from 900px wide. A same-document transition into the Pubs markup created animations for root, site-name, site-social and site-nav. The pane's screenshots do not include the transition layer, so the motion itself was not inspected frame by frame.

## 2026-11-29: Home page switched to the paper style

- Assumptions/decisions: `home_style: paper` added to `_pages/about.md`; removing the line restores classic. The classic body, subtitle and profile settings in `about.md` are kept but unused while this style is on.
- Tests: `/` on the local preview (127.0.0.1:4002) at 1280: paper markup, no classic header, "Home" active in italic, both columns end at the same y; at 375: no horizontal overflow, six references in one list.
- Follow-ups: `/home/paper/` now duplicates `/` (kept as a preview address, not in the sitemap).

## 2026-11-29: Postcard and monthly News concepts

- Assumptions/decisions: Illustrated the October workshop announcement and chose August as a sample issue with two conference announcements and an appointment.
- Tradeoffs/deviations: The postcard uses a generated Dublin travel illustration and proposed first-person copy. Both mockups simplify the site's navigation.
- Implementation notes: Saved both desktop concepts under `_previews/news/` as `postcards-from-the-lab.png` and `news-monthly.png`.
- Tests: Checked the workshop location, dates, acceptance counts and names against local entries. Visually checked both compositions and the final monthly typography at 1180 CSS pixels.
- Follow-ups: Static concepts for design selection.

## 2026-11-29: News page, year sections with a month track

- Assumptions/decisions: the user picked the "rhythm line" direction. Only `/news/` changed; the home page still uses `_includes/news.liquid` as before. Each `_news/*.md` now has `kind:` (paper, service, workshop, award); a missing `kind` falls back to paper. `kind` was used instead of `type` to stay clear of Jekyll's own keys.
- Tradeoffs/deviations: news copy is kept as written (typos and venue spacing fixed, venue names bolded in every entry). "Congrats to …" is muted by a Liquid `replace_first` on that phrase rather than by markup in each entry, so it only applies when the phrase is the last sentence. Two-digit years ("WWW 27", "ACL25") were left alone.
- Implementation notes: markup and the hover script are in `_includes/news_rhythm.liquid`; CSS is page-scoped in `_pages/news.md` (`_styles`, `nw-` prefix), as on the Service page. Mark position is `((month-1)*31 + day-1) / 372`, computed in Liquid. The year head is sticky below the 60px navbar from 768px up (`--nw-nav`). The track is `aria-hidden`; rows carry the kind as an `aria-label` on the glyph.
- Tests: built page has 27 rows and 27 marks in 3 year sections; checked in the browser at 1280 and 375 wide, light and dark, no horizontal overflow; hovering a row enlarges its mark; clicking a mark lands the row right below the sticky head.
- Review (one independent reviewer): fixed marks merging (a mark within 2.7% of the previous one is raised above the line), marks landing on a month tick (now centred in the day), no edge under the stuck head (border added), redundant CSS. Not changed: grey `--global-text-color-light` text is about 3.9:1 on white, the site-wide token; year numeral size and ink-coloured links are deliberate.
- Follow-ups: `_config.yml` has no `timezone`, so the three entries stamped 02:14 show one day early on a machine west of UTC (Feb 10, Dec 14, Aug 20); this predates the redesign. The home page news list is unchanged.

## 2026-11-29: Keep working notes off the public site

- Assumptions/decisions: added `implementation-notes.md` and `PRODUCT.md` to `exclude` in `_config.yml`. Both stay in the repo (notes are tracked; PRODUCT.md is still not committed) but are no longer copied into the built site.
- Tests: after restarting the local Jekyll, `/implementation-notes.md` and `/PRODUCT.md` return 404; `/` and `/home/paper/` return 200.
- Follow-ups: the notes file is still readable in the public GitHub repository; hiding that would need a private repo or untracking the file.

## 2026-11-29: HCRS 2027 social media poster

- Assumptions/decisions: English copy for an international research audience, 4:5 portrait format.
- Tradeoffs/deviations: the poster lists May 2027 because the exact workshop day is pending.
- Implementation notes: saved the shareable PNG at `_previews/hcrs-2027-call-for-papers.png`.
- Tests: checked the workshop name, themes, deadline, city and submission route against the official CFP. Verified the 1080 × 1350 export and inspected a 360-pixel-wide preview.
- Follow-ups: refresh the date if the organizers change the deadline.

## 2026-11-29: Dublin postcard for the featured workshop

- Assumptions/decisions: Applied the approved Dublin postcard concept to the highest-priority Atlas workshop when it has postcard metadata. Used the host city in the address line to avoid presenting the announcement date as the event date.
- Tradeoffs/deviations: Both the main Workshop page and its Atlas preview share this layout. The postcard reads as one link to the workshop website.
- Implementation notes: The HCRS 2027 entry carries the greeting, invitation and locally optimized WebP illustration. Desktop pairs the print with the letter. At 640px and below they stack.
- Tests: Verified the generated pages for all four Workshop routes and the order and destinations of the four Atlas links. Checked five viewport widths from 320 to 1240px, image decoding, overflow, archive alignment and dark-theme colors. Inspected desktop and phone captures. The postcard markup passed the design detector and git diff whitespace checks passed.
- Follow-ups: None.

## 2026-11-29: Live Home looked unstyled after the push — stale CSS cache

- Cause: the deploy was correct (live main.css has all `.home-pa` rules; a fresh browser renders the paper layout). The stylesheet link is `main.css?<md5>`, but `bust_css_cache` in `_plugins/cache-bust.rb` hashed `assets/_sass`, which does not exist, so the query was always the md5 of an empty string (`d41d8cd9…`). Browsers holding the previous main.css kept using it with the new HTML.
- Fix: hash `{_sass,assets/css}` instead (58 files). Local build now links `main.css?4ee5d7c0…`; the query changes whenever any stylesheet source changes.
- Tests: live https://ofey.me/ in the browser pane after load shows the paper layout and icons; local restart shows the new hash.

## 2026-11-29: No scroll progress bar on the paper home

- Assumptions/decisions: the theme-coloured progress bar under the navbar clashed with the paper home's hairline running head, and the page is only ~1.5 screens tall, so it is dropped for `home_style: paper` only (`_includes/header.liquid`). Other pages, including /home/preprint/, keep it.
- Tests: built `/` and `/home/paper/` have no `#progress`; Pubs and preprint still do. Scrolled `/` at 1280: hairline only, no console errors (`progress-bar.js` runs on an empty jQuery set).

## 2026-11-29: Switchable News designs; "Figure 1" style

- Assumptions/decisions: "keep the original" read as keeping both earlier designs, the al-folio table (classic) and the month track (rhythm). `news_style` in `_pages/news.md` picks the live one (now `figure`), mirroring `home_style`; `/news/classic/`, `/news/rhythm/`, `/news/figure/` preview each (`sitemap: false`). Month labels are abbreviations (Jan–Dec) in both track styles (rhythm switched from single letters at the user’s request; its raise threshold also went from 2.7% to 3.6%, as in figure).
- Tradeoffs/deviations: list items in the figure style carry no kind glyph; the figure and the hover link supply it. Reference numbers count from the oldest item, so adding news never renumbers old items.
- Implementation notes: `_includes/news_style.liquid` dispatches; `news_figure.liquid` is new; `news_body.liquid` (item text, muted "Congrats to") and `news_marks_script.liquid` (row/mark hover) are shared with rhythm. Rhythm CSS moved unchanged from `_styles` into `_sass/_news.scss` (imported in `main.scss`) so the preview pages get it; shared glyph and text rules now also cover `.nf-*`. The caption uses the Libertinus Serif already loaded for the paper home.
- Tests: /news/ has 27 marks and 27 references numbered [27]–[1]; four marks are raised (Aug 3 and Apr 3 2026, Oct 31 2025, Dec 14 2024); checked 1280 and 375 wide, light and dark, no horizontal overflow; hover enlarges the matching mark; rhythm and classic previews render as before.
- Review (one independent reviewer), fixed: day-1 and month-end marks sat on month rules (x now kept inside its month); marks merged on phones (raise threshold 2.7% → 3.6%); single-year caption read "2025–2025" and empty news broke the figure (guards added); list date now "Aug 3" like the tooltip; list year headings enlarged to 1.05rem; `[n]` hidden from screen readers; hover script skips a missing row. Not changed: grey text at about 3.9:1 in light mode (site-wide token); serif caption kept on purpose; 10px month labels on phones.

## 2026-11-29: Match Workshop corners to Misc

- Assumptions/decisions: Used the Misc radius scale: 12px for the feature panel, 8px for archive images and their link outlines, and 6px for the postcard print.
- Tests: Checked computed radii for all four entries at 1240px and 390px, verified no horizontal overflow and refreshed both visual previews.

## 2026-11-29: Navbar no longer wobbles between pages

- Cause: the active nav link is bold, and bold text is wider, so the right-aligned menu sat 1–3px differently on every page (ul left 508.7–511px at 1280). Before the page transition this was an instant 1–3px jump; with the `site-nav` view transition the browser animated that size/position change over 0.5s and stretched the menu snapshot, which read as a slow wobble.
- Fix: each nav link reserves its bold width with a hidden `::after` copy of its label (`data-label` added in `_includes/header.liquid`; rule in `_sass/_base.scss`, weight fixed at 700 because `bolder` is relative and made the active link reserve 900). Menu snapshots in the transition are pinned to the right edge at their own size (`_home_paper.scss`), so home <-> other pages only cross-fade, never stretch.
- Tests: link x positions identical on Pubs, Students, Projects, Service, Workshop, Misc and /home/preprint/ at 1280; phone menu on Misc renders normally.
- Tradeoff: non-active links are a few px wider than before (gaps grow slightly). Dropdown links (none in use now) do not get the reserve.

## 2026-11-29: Three alternative HCRS poster concepts

- Assumptions/decisions: retained the English 4:5 social format and made each concept usable as a standalone call for papers.
- Tradeoffs/deviations: each poster focuses on one question and uses the workshop website for the full scope.
- Implementation notes: exported the proof, receipt, and rings PNGs and a three-up comparison under `_previews/`.
- Tests: checked titles, workshop details, deadline and website in all three images against the CFP, verified 1080 × 1350 exports, and reviewed each at 360 pixels wide.
- Follow-ups: the official workshop day remains to be confirmed.

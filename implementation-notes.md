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

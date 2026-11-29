# Implementation notes

## 2026-11-28: Remove "Highest role" staircase from service page

- Assumptions/decisions: Removed the whole ascent row (label, staircase SVG, milestone dots, PC/SPC/AC/SAC scale) above the conference-roles matrix in `_pages/service.md`, along with its CSS and Liquid computation.
- Tradeoffs/deviations: None.
- Implementation notes: `role_first` was only used by the staircase and was removed. `role_short` is kept because the "peak" column still uses it. The `is-in` IntersectionObserver JS stays because the cell animation uses it.
- Tests: Built locally with `bundle exec jekyll serve`. `/service/` renders, there are no `.svc-asc`/`.svc-ms` elements left, and the peak column shows correctly.
- Follow-ups: None.

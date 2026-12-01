# People

Page: `/people/`. Styles `cards` (live) and `classic`, set by `people_style` in `_pages/profiles.md`; previews at `/people/cards/` and `/people/classic/`.

## Update

- **A student**: a file in `_people/` with `name`, `photo`, `info`, `category` (`phd`, `master`, `undergraduate`) and links.
- **An alumnus**: an entry in `_data/alumni.yml`; `name`, `url`, `note` serve both styles, `card` holds what only the cards use.
- **A photo**: the original in `assets/img/people/`, and a 360 px square copy as `assets/img/people/cards/<slug>.jpg`. Without the copy the original is used, without both a default.

  ```bash
  python3 _studio/people/photo.py assets/img/people/someone.jpg "Full Name"
  ```
- **Papers** are found by themselves: an author's full name must match exactly. Papers that are not on Pubs go to `_bibliography/people.bib`.

## Files

| File | Does |
|---|---|
| `_people/*.md`, `_data/alumni.yml` | the people |
| `_plugins/people-cards.rb` | joins people with their papers, while the site builds; warns about double names |
| `_includes/people_cards.liquid`, `_includes/people_cards_script.liquid`, `_sass/_people_cards.scss` | markup, behaviour, look |
| `_includes/people_classic.liquid` | the classic style |
| [photo.py](photo.py) | makes the square copy of a photo |

## Design decisions

- Every tile is the same; results are never compared side by side.
- Two groups, Students and Alumni. The default view is plain; a card grows out of the photo, with one paper shown and the rest folded.
- A paper is attributed only on a confirmed full name.
- Dropped: a list of papers under each person, branch charts, envelopes and letters, a paper list at the foot of the page.

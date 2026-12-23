# Studio

How the hand-made pages of this site are built: their scripts, where each part lives, why they look the way they do, and how to update them. Jekyll skips this folder (leading underscore), so nothing here is published on the site.

| Page | What it is | Update | Guide |
|---|---|---|---|
| [/misc/annotated-drafts/](https://ofey.me/misc/annotated-drafts/) | Drafts of papers with the notes written on them, replayed in the order they were made | `python3 _studio/annotated-drafts/update.py` | [annotated-drafts](annotated-drafts/README.md) |
| [/publications/](https://ofey.me/publications/) | Selected publications with a shelf of topics | edit `papers.bib` and `pub_topics.yml` | [pubs](pubs/README.md) |
| [/people/](https://ofey.me/people/) | Students and alumni as cards | edit `_people/` and `alumni.yml` | [people](people/README.md) |
| `assets/img/share/` | The picture a link to this site shows in X, Slack and the like: Home (for every page without its own), Pubs, Projects | `_studio/share/update.sh`, with the site running | [cards.html](share/cards.html) |

## Shared rules

- Understated. The layout explains; no captions on how to use a page, no hero numbers.
- Every polished design is kept and stays switchable by one line; each style has a preview page outside the sitemap.
- One column of 900 px, light and dark. Poppins; Libertinus Serif for paper-like things.
- Motion is small and never needed to understand the page; reduced motion gets none.

## Where code has to live

Jekyll fixes some places, so a page's parts stay where Jekyll finds them and this folder holds what makes or explains them:

- `_plugins/` data prepared while the site builds; `_includes/`, `_layouts/` markup; `_sass/`, `assets/js/` style and behaviour
- `misc/<name>/` pages that bring their own files
- `_utils/` citation data
- `_studio/` scripts run by hand, and these guides

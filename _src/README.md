# Site source

The site pages are generated. Edit these files, not the generated HTML:

- `build.py` — all page content (biography, experience, skills, projects, FAQ), structured data, llms.txt and sitemap
- `home_body.html` — the home page layout
- `../home.css` — home page styles; `../style.css` — styles for the other pages

Rebuild after editing (Python 3):

    python _src/build.py

Then commit and push. GitHub Pages publishes automatically in about a minute.
Folders starting with `_` are not published, so this folder stays private to the repo.

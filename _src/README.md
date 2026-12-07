# Site source

The site pages are generated. Edit these files, not the generated HTML:

- `build.py` — all page content (biography, experience, skills, projects, FAQ), the shared header/footer/contact shell, the logo map, structured data, `llms.txt`, `llms-full.txt`, `sitemap.xml` and `404.html`
- `home_body.html` — the home page layout (main content only; header and footer come from `build.py`). `{{i:name}}` inserts a logo from `/images/tech`, `{{play}}` the logo playground
- `../base.css` — shared tokens, header, footer, reveal system, order HUD, bonus round
- `../home.css` — home page; `../style.css` — the other pages
- `../site.js` — all motion and interaction. Content never depends on it
- `../images/tech/` — technology and platform logos (Devicon, Simple Icons). Add a file, then a line in `ICONS` (skills) or `ORGS` (companies) in `build.py`. Companies without a file get a monogram tile

Rebuild after editing (Python 3):

    python _src/build.py

Preview locally: `python -m http.server 8080` from the repo root, then open http://127.0.0.1:8080/

Then commit and push. GitHub Pages publishes automatically in about a minute.
Folders starting with `_` are not published, so this folder stays private to the repo.

## Motion rules

- No click gate. The opening curtain plays by itself once per visit and is skipped for bots and `prefers-reduced-motion`.
- Everything animated is plain HTML first; `site.js` only moves it.
- The "order" game stores progress in `localStorage` (`mta-order`). Item list is `ITEMS` in `site.js`.

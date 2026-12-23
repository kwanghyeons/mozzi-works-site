# Free Web Tools (`mozzi-works.com/tools/`)

Staging structure for migrating free calculators/tools from temporary hosts (`freehtmlhost.com`) onto the single official domain `https://mozzi-works.com`.

- Expected layout: `tools/{slug}/index.html` (static assets relative to folder).
- Example slugs: `kr`, `br`, `sea`, `en` (or tool-specific slugs).
- After receiving final files via shared Google Drive (`Pickle_수익화_공유폴더/`), drop them into `tools/{slug}/`, update `sitemap.xml`, run `python3 verify_site.py`, and push to `main`.

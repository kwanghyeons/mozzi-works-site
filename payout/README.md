# Korea Payout Guide (`mozzi-works.com/payout/`)

Staging structure for consolidating `koreapayout.com` under `https://mozzi-works.com/payout/`.

- Preserve existing route structure (e.g. `payout/en/index.html`) so `koreapayout.com/*` can 301-redirect cleanly without breaking links already sent in newsletters.
- Cloudflare 301 redirect rules on `koreapayout.com` are configured separately by `@atom67` (Coco) once the static files are live here.

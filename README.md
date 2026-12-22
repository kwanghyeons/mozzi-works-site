# MOZZI WORKS — official English landing site

Static site for **getmozziworks.com** (GitHub Pages), built 2026-12-22 for the Creem account review
(own custom domain · Privacy Policy · Terms of Service · Refund Policy · price display · support email).

## Pages

| Path | Purpose |
|---|---|
| `index.html` | Home: hero, product showcase, "look inside" gallery, features, pricing ($12.90), how it works, FAQ, support |
| `products/inventory-po-invoice-tracker-2027.html` | Product detail page: facts table, what's inside (5 files), screens, who it's for, FAQ, buy box |
| `privacy.html` | Privacy Policy (controller: MOZZI WORKS / Kwanghyeon Baek, Seoul, Korea · support email) |
| `terms.html` | Terms of Service (Merchant of Record: Creem · single-user/one-business licence · Korea governing law) |
| `refund-policy.html` | Refund Policy (14-day window, Creem-processed refunds, EU/UK withdrawal note) |
| `404.html` | GitHub Pages 404 |
| `robots.txt`, `sitemap.xml`, `CNAME`, `.nojekyll`, `_headers` | Hosting config (`CNAME` = getmozziworks.com; `_headers` is used only by Cloudflare Pages and ignored by GitHub Pages) |
| `assets/css/styles.css`, `assets/js/site.js` | Shared styles and tiny script (mobile nav, gallery lightbox, year). No trackers, no external fonts. |
| `assets/img/*` | Cover 1280×720 / 600×600, 3 preview sheets (900×1125), 6 workbook screens (1280 wide) — all from `projects/3week-money/assets/global-en-inventory-2027/` |
| `verify_site.py` | Static QA: 361 checks (files, tag balance, links, anchors, images, required copy, canonical = `https://getmozziworks.com/...`) |

## Facts baked into the site

- Brand: **MOZZI WORKS** · operator: Kwanghyeon Baek · Seoul, Republic of Korea
- Support email: **cherycookie2@gmail.com** (shown in header/footer/support of every page, `mailto:` links)
- Product: **2027 Inventory, Purchase Order & Invoice Tracker** — **$12.90 USD** one-time, ZIP of 5 files
- Checkout: **Creem** (Merchant of Record) — all "Buy" links are `data-buy-link` → `https://www.creem.io/product/prod_6bO6gdkaup9ykO4pX8sJTx`
  (replace with the direct product checkout URL once created in Creem: `sed -i 's#https://www.creem.io/product/prod_6bO6gdkaup9ykO4pX8sJTx#<new-url>#g' *.html products/*.html`)
- Postal address / phone are intentionally **not** published on the site (the operator keeps them private, as on BOOTH "on request"); the legal pages state "Seoul, Republic of Korea" + support email. Add them only if Creem review asks.

## Deploy to GitHub Pages

1. Create a GitHub repository (public) — e.g. `mozziworks-site` or `getmozziworks.com` — under the authenticated account.
2. Push the contents of this folder to the default branch root (`git init && git add -A && git commit -m "MOZZI WORKS site" && git push`).
3. Repo → Settings → Pages → Source: *Deploy from a branch* → `main` / `/ (root)` → Save.
4. Custom domain: enter `getmozziworks.com` (the `CNAME` file is already present) → Save → wait for the certificate.
5. DNS at Porkbun (domain `getmozziworks.com`):
   - `A  @  185.199.108.153`
   - `A  @  185.199.109.153`
   - `A  @  185.199.110.153`
   - `A  @  185.199.111.153`
   - `CNAME  www  <github-user>.github.io`
   - (optional IPv6) `AAAA @ 2606:50c0:8000::153`, `::154`, `::155`, `::156`
6. In GitHub Pages settings tick **Enforce HTTPS** once the certificate is issued, and add `www.getmozziworks.com` + redirect if desired.
7. Check live: `https://getmozziworks.com/`, `/privacy.html`, `/terms.html`, `/refund-policy.html`, `/products/inventory-po-invoice-tracker-2027.html`.

## Creem account review checklist

- [x] Own custom domain (`https://getmozziworks.com`) — no `.netlify.app` / `.github.io` in the canonical URLs
- [x] Privacy Policy page (`/privacy.html`)
- [x] Terms of Service page (`/terms.html`)
- [x] Refund Policy page (`/refund-policy.html`)
- [x] Price shown (`$12.90 USD`, one-time) on home + product page, with JSON-LD Offer
- [x] Support email `cherycookie2@gmail.com` on every page (matches Creem business info email)
- [x] Product live with description, screens and a Buy button
- [ ] After deploy: paste `https://getmozziworks.com` into Creem onboarding step 3 (website URL), then submit for review (1–2 business days)
- [ ] After Creem approval: add payout account (Korean bank account — payout fields open in live mode), then replace the Buy links with Creem product checkout URLs

## Local preview

```bash
cd projects/3week-money/assets/mozziworks-site
python3 -m http.server 8080     # open http://localhost:8080/
python3 verify_site.py          # 361 checks, "ALL PASSED — site is ready to deploy"
```

## Changing the domain (one command)

The domain is a single switch — the current value lives in `CNAME`.

```bash
python3 set_domain.py                     # show current domain
python3 set_domain.py mozzisheets.com     # rewrite CNAME, robots.txt, sitemap.xml and every canonical/og:url
python3 verify_site.py                    # re-check (canonical URLs follow CNAME automatically)
```

> Domain status 2026-12-22: `getmozziworks.com` was held in the Porkbun cart (NOT paid) after a stop request —
> the operator wants a domain clearly differentiated from the taken `mozziworks.com`. Until a new domain is
> confirmed, `CNAME`/canonical still read `getmozziworks.com`; run `set_domain.py <chosen-domain>` first.

## Edit notes

- Canonical / og:url / sitemap all use the domain from `CNAME` (`getmozziworks.com` at build time).
- All copy avoids superlatives and income claims; numbers match the workbook (`4,480 formulas`, `144 sales lines`, `30 POs`,
  `$149,714.10 revenue`, `$102,870.90 gross profit`, `$5,351.30 ending inventory`) and the fictional sample "Harbor & Pine Goods".
- The price `$12.90` appears on `index.html` (hero badge, product card, pricing panel, FAQ copy via JSON-LD) and the product page.

# Agent Guide — `go.eatatbeacon.com` (Beacon Pizza LLC Landing Pages)

This repository hosts standalone, static marketing landing pages for **The Beacon Pizza** (`Beacon Pizza LLC`, 1233 Roosevelt Trail, Raymond, ME 04071), published to **`https://go.eatatbeacon.com/`** via GitHub Pages.

## Security & Scope Rules
- **Zero secrets ever:** This repo publishes 100% public client-side static HTML/CSS/JS. Never add Square access tokens, Meta CAPI access tokens, Postgres URLs, or private credentials anywhere in this repo.
- **Only touch `site/<slug>/`:** Never modify `site/CNAME`, `site/.nojekyll`, `site/index.html`, or `.github/workflows/deploy.yml` unless explicitly asked.
- **Never modify live Meta Ads, Square promo codes, or `eatatbeacon.com` (Lovable)** as part of landing page PRs.
- **PR workflow:** Create a branch (`lp/<slug>`), open a Pull Request, and wait for review before merging to `main`.

## Directory Convention
Only the `./site/` directory is deployed to GitHub Pages:

```text
site/
├── CNAME              # go.eatatbeacon.com (do not change)
├── .nojekyll
├── index.html         # Redirects root go.eatatbeacon.com/ → https://eatatbeacon.com/
├── 404.html           # Branded fallback page
└── <slug>/            # Published at https://go.eatatbeacon.com/<slug>/
    ├── index.html
    └── assets/        # Compressed images (WebP + JPEG), self-hosted fonts, icons
```

Do not put `scripts/`, `screens/`, `node_modules/`, or draft notes inside `site/`.

## Brand & Tracking Standards
- **Business Info:** The Beacon (`Beacon Pizza LLC`), 1233 Roosevelt Trail, Raymond, ME 04071 · `(207) 655-6432` · Instagram `@thebeaconpizza` · `https://eatatbeacon.com`
- **Visual Direction:** Dark charcoal (`#161513`), warm cream (`#f4eee6`), gold CTA (`#d4b15c`), `Merriweather` headings + `Montserrat` body (self-hosted `.woff2` fonts are already available in `site/gifts/assets/fonts/`).
- **Meta Pixel (Dataset ID):** **`3007658192914696`** (`Beacon Pizza` dataset, connected to Ad Account `1858535098135520` and server-side Square → Meta CAPI Purchase events in `admin.eatatbeacon.com`).
  - Fire `fbq("track", "PageView")` on load and `fbq("track", "InitiateCheckout", ...)` (or appropriate standard event) on primary CTA clicks with a ~300ms navigation delay so beacons flush reliably.
- **Asset & Metadata Hygiene:**
  - Use **relative asset paths** (`assets/...`) so pages work both locally and under `https://go.eatatbeacon.com/<slug>/`.
  - Set `<link rel="canonical">`, `og:url`, `og:image`, and `twitter:image` to `https://go.eatatbeacon.com/<slug>/...`.
  - Keep hero images responsive (`WebP` + `JPEG` fallback) and CTA buttons at least `48px` tall with visible `:focus-visible` outlines.

## Local Verification
Run before opening a PR:

```bash
node scripts/check-site.mjs
python3 -m http.server 4173 --directory site
# Preview at http://127.0.0.1:4173/<slug>/
```

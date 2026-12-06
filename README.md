# Beacon Landing Pages (`go.eatatbeacon.com`)

Standalone static marketing landing pages for **The Beacon Pizza** (`Beacon Pizza LLC`, Raymond, ME), hosted on **GitHub Pages** (`https://go.eatatbeacon.com`).

Completely isolated from `admin.eatatbeacon.com` — zero server runtime, zero secrets.

## Live Pages
- **`https://go.eatatbeacon.com/`** → redirects to `https://eatatbeacon.com/`
- **`https://go.eatatbeacon.com/gifts/`** → 2026 Holiday eGift Card offer (`$5` off `$50+` through Dec 25)
  - Bridgton: `https://go.eatatbeacon.com/gifts/?promo_code=2026XMAS5OFFMIN50B`
  - Casco: `https://go.eatatbeacon.com/gifts/?promo_code=2026XMAS5OFFMIN50C`
  - Windham: `https://go.eatatbeacon.com/gifts/?promo_code=2026XMAS5OFFMIN50W`
  - Meta Pixel / Dataset ID: `3007658192914696` (`PageView` + `InitiateCheckout`)

## Local Preview & Validation
```bash
node scripts/check-site.mjs
python3 -m http.server 4173 --directory site
# Open http://127.0.0.1:4173/gifts/?promo_code=2026XMAS5OFFMIN50B
```

## DNS Setup (AWS Route 53)
Add one CNAME record in the `eatatbeacon.com` hosted zone:
- **Record name:** `go`
- **Record type:** `CNAME`
- **Value:** `gsdean.github.io.`
- **TTL:** `300`

Then confirm **Enforce HTTPS** is checked under **GitHub Repo → Settings → Pages**.

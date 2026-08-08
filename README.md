# InOffice

**40% in-office attendance calendar** with India holidays for the next five years (2026–2030).

Live site (after Pages is enabled):

`https://gha-learnings.github.io/cursor-learnings/`

## What it does

- Monthly calendar to mark in-office days (stored in your browser)
- Tracks progress toward a **40%** target (also 30 / 50 / 60%) of working days
- Working days exclude weekends and India gazetted / national holidays
- Year + quarter summaries
- **Suggest days** picks remaining mid-week office days to hit the target
- India holiday list for **2026–2030** (official where published; projected later years)

## Holidays

| Year | Status |
|------|--------|
| 2026–2027 | Aligned to published central gazetted holiday lists |
| 2028–2030 | Astronomical / panchang projections (may shift ±1 day; confirm with DoPT / company calendar) |

Fixed national holidays every year: Republic Day (26 Jan), Independence Day (15 Aug), Gandhi Jayanti (2 Oct).

## Local use

Open `docs/index.html` in a browser, or:

```bash
python3 -m http.server 8080 --directory docs
```

Then visit `http://localhost:8080`.

## Enable GitHub Pages (required)

GitHub Actions cannot create the Pages site for this org (token lacks permission). Enable branch deploy once:

1. Open https://github.com/gha-learnings/cursor-learnings/settings/pages
2. **Build and deployment → Source** → **Deploy from a branch**
3. Branch: **main** · Folder: **/docs** → **Save**
4. Wait about a minute, then open https://gha-learnings.github.io/cursor-learnings/

You should see `has_pages: true` / a green Pages check after Save. Choosing “GitHub Actions” alone is not enough for this repository.

## Cloud Agent sandbox

This repo also includes a small Express notes API for Cloud Agent practice:

```bash
npm ci
npm test
npm run dev   # port 3000
```

- `scripts/cloud-agent-install.sh` — install dependencies
- `scripts/cloud-agent-start.sh` — start API and wait for readiness

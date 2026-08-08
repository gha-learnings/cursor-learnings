# InOffice

**40% in-office attendance calendar** with India holidays for the next five years (2026–2030).

Live on GitHub Pages after enabling Pages (Settings → Pages → Source: GitHub Actions):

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

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8080
```

Then visit `http://localhost:8080`.

## Enable GitHub Pages

1. Merge this branch to `main`
2. Repo **Settings → Pages → Build and deployment → Source: GitHub Actions**
3. The workflow in `.github/workflows/pages.yml` deploys on every push to `main`
# cursor-learnings

A minimal learning sandbox for Cursor Cloud Agent development.

## Development

```bash
npm ci          # install dependencies
npm test        # run automated tests
npm run dev     # start dev server with hot reload on port 3000
npm start       # start production server
```

## API

- `GET /health` — health check
- `GET /api/notes` — list notes
- `POST /api/notes` — create a note (`{ "text": "..." }`)

## Cloud Agent scripts

- `scripts/cloud-agent-install.sh` — idempotent dependency install
- `scripts/cloud-agent-start.sh` — start the API server and wait for readiness

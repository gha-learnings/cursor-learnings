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

# NZ Address Checker

Login-protected NZ address validator using OpenStreetMap Nominatim. No backend or API key required.

## Run locally

```bash
npm install
npx serve frontend -l 3000
```

Open [http://localhost:3000](http://localhost:3000) — login with `admin` / `password123`

## Run tests

```bash
npm run test:unit
npx playwright install chromium  # first time only
npm run test:e2e
```

## CI

Pushes to `main` run all tests then auto-deploy to GitHub Pages via `.github/workflows/deploy.yml`.

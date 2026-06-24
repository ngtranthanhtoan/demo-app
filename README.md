# demo-app — CRM (jedibuild example #1)

A small but real CRM, built as the first example app produced by **jedibuild**
(the app-builder). Stack:

- **TanStack Start** (React 19, SSR, file-based routing)
- **Cloudflare Workers** runtime via `@cloudflare/vite-plugin`
- **Cloudflare D1** (SQLite) for CRM data — added in Stage 2
- **Tailwind v4** for styling, **Vitest** for tests

## Live

Production: **https://demo-app.jeditech-cloudflare.workers.dev**

## Develop

```bash
npm install
npm run dev          # local dev on http://localhost:3000 (workerd via vite-plugin)
npm run build        # production build (client + SSR worker bundle)
npm test             # vitest
```

## Deploy (Cloudflare Workers)

Requires `CLOUDFLARE_API_TOKEN` (with **Workers** + **D1 Edit**) + `CLOUDFLARE_ACCOUNT_ID`.

```bash
npm run deploy             # vite build && wrangler deploy (worker only)

# Full one-pass deploy incl. remote D1 provisioning + migrations (+ optional seed):
bash scripts/deploy.sh --seed
```

`scripts/deploy.sh` ensures the D1 database exists, writes its id into
`wrangler.jsonc`, applies all migrations `--remote`, deploys, optionally seeds
sample data, then HTTP-verifies the live routes.

## Verify (no browser automation needed)

Every stage is verified over HTTP — the deploy is only "done" when these are green:

```bash
curl -s -o /dev/null -w "%{http_code}\n" https://demo-app.jeditech-cloudflare.workers.dev/
```

## Build stages (each = one git commit)

| Stage | What | Status |
|-------|------|--------|
| 0 | Scaffold TanStack Start on Workers, build green | ✅ |
| 1 | Deploy walking skeleton to Cloudflare, HTTP 200 | ✅ |
| 2 | D1 schema + data layer (contacts) | ✅ |
| 3 | Contacts CRUD UI (list/create/detail/edit/delete) | ✅ |
| 4 | Companies, deals/pipeline + relationships | ✅ |
| 5 | Activities/notes + dashboard | ✅ |
| 6 | Production deploy: remote D1 + migrations + seed, live HTTP-verified | ✅ |

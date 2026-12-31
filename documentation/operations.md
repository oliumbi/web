# Web operations

## Local run

```sh
cp ../infrastructure/.env.local.example ../infrastructure/.env.local
docker compose -f ../infrastructure/compose.local.yaml --env-file ../infrastructure/.env.local up -d postgres mailpit platform
pnpm install
pnpm generate
PLATFORM_URL=http://localhost:8080 STUDIO_SECURE_COOKIES=false pnpm dev:studio
```

Ports: Studio 8000, Jublawoma 8001, Uncle-T 8002, Zelglihof 8003, Oliumbi 8004.
Platform: 8080; Mailpit UI: 8025. `STUDIO_SECURE_COOKIES=false` is the explicit
local-HTTP opt-out; the default is Secure/`__Host-` cookies.

## Configuration

- `PLATFORM_URL` — platform base URL.
- `PLATFORM_TIMEOUT_MS` — server-side request timeout (default 5000).
  Production Studio sets 120000 because uploads are processed synchronously by
  platform (large images/PDFs may take longer than 5s); public sites keep the
  fast 5s SSR timeout.
- `STUDIO_SECURE_COOKIES` — defaults to secure; set `false` only locally on HTTP.
- No database credentials are passed to web containers.
- Server functions use explicit TanStack CSRF middleware (`src/start.ts`); the
  Studio login POST route additionally enforces same-origin requests.
- Error identity is structural (`Error` + known `code`) so degraded/not-found
  branches survive TanStack/Seroval server-function serialization.

## Verification

```powershell
pnpm check
pnpm check:design-tokens # pins design.lock.json (v0.19.0) and checks ../design (or DESIGN_TOKENS_DIR) against it
pnpm typecheck
pnpm test
pnpm test:coverage   # optional coverage summary over loaded modules
pnpm build
```

Tests are grouped by ownership under `tests/packages` (shared packages and
contracts), `tests/sites` (public site models/forms and cross-site guards) and
`tests/studio` (Studio models, session, authorization and wiring guards).
`pnpm generate` owns i18n generated output and the generated platform client
types. Route trees are committed and regenerate via `pnpm dev`/`pnpm build`
after route changes.

## Contract updates

1. Update platform endpoints and regenerate `platform/openapi/openapi-v1.json` (platform CI fails if the generated spec differs from the checked-in file).
2. Copy it to `packages/platform-client/openapi-v1.json`.
3. Run `pnpm --filter @oliumbi/platform-client generate`.
4. Update server functions/mappings and tests; commit the schema change. Web CI checks `schema.d.ts` freshness.

## Deployment contract

- Web images are built from `web` per site Dockerfile and pinned by
  `vMAJOR.MINOR.PATCH` tags.
- Runtime environment contains only `PLATFORM_URL`, timeouts and
  `STUDIO_SECURE_COOKIES`; platform URLs are internal container addresses.
- Static/legal pages and degraded mode remain available if platform is down.

# Web operations

## Local run

```sh
cp ../infrastructure/.env.local.example ../infrastructure/.env.local
docker compose -f ../infrastructure/compose.local.yaml --env-file ../infrastructure/.env.local up -d postgres mailpit platform
pnpm install
pnpm generate
PLATFORM_URL=http://localhost:8080 pnpm dev:studio
```

Ports: Studio 8000, Jublawoma 8001, Uncle-T 8002, Zelglihof 8003, Oliumbi 8004.
Platform: 8080; Mailpit UI: 8025.

## Configuration

- `PLATFORM_URL` — platform base URL.
- `PLATFORM_TIMEOUT_MS` — server-side request timeout (default 5000).
- `STUDIO_SECURE_COOKIES` — `true` in production; `false` locally on HTTP.
- No database credentials are passed to web containers.

## Verification

```powershell
pnpm check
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

1. Update platform endpoints and regenerate `platform/openapi/openapi-v1.json`.
2. Copy it to `packages/platform-client/openapi-v1.json`.
3. Run `pnpm --filter @oliumbi/platform-client generate`.
4. Update server functions/mappings and tests; commit the schema change.

## Deployment contract

- Web images are built from `web` per site Dockerfile and pinned by
  `vMAJOR.MINOR.PATCH` tags.
- Runtime environment contains only `PLATFORM_URL`, timeouts and
  `STUDIO_SECURE_COOKIES`; platform URLs are internal container addresses.
- Static/legal pages and degraded mode remain available if platform is down.

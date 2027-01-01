# Web

Thin TanStack Start SSR/BFF applications for OliUmbi projects: four public
sites (`jublawoma`, `unclet`, `zelglihof`, `oliumbi`) and Studio. Domain rules,
persistence, sessions, assets, templates and notifications live in `../platform`;
this repo owns routing, UI, translations, presentation and degraded-mode
handling.

**Status:** production runs the split stack since the 2027-01-01 cutover with
web `v1.0.0` / platform `v1.0.1` / infrastructure/Caddy `v1.0.4`; owner
end-user acceptance passed (sites/media, Studio login/features, uploads,
real-provider SMTP delivery via forms and Studio) and the post-test backup was
verified with the production recovery identity. Legacy `apps` artifacts remain
preserved through stabilization as the rollback line; the production-domain
DNS-01 renewal smoke check and stabilization cleanup remain.

## Boundaries

- Browser traffic goes browser → web → platform `/api/v1`; browsers never call
  platform directly for web pages.
- Web never receives database credentials, contains Drizzle schemas, or stores
  sessions. The platform-issued opaque session token is forwarded from the
  TanStack cookie (`__Host-studio_session` by default; local HTTP opts out with
  `STUDIO_SECURE_COOKIES=false`).
- Platform error messages are English developer-facing; web translates stable
  error codes with a mandatory generic fallback. Error identity is structural
  (`Error` + known `code`) so it survives TanStack Start/Seroval RPC
  serialization, not class `instanceof` checks.
- Server functions use explicit TanStack CSRF middleware (`src/start.ts`);
  Studio's plain login POST route also enforces same-origin checks.
- Studio session cookies default to Secure + `__Host-`; local HTTP development
  opts out explicitly with `STUDIO_SECURE_COOKIES=false`.
- Static/legal pages stay available when platform is down. Dynamic pages render
  a clearly disclosed degraded state instead of hanging or blanking.
- Generated platform client files are never hand-edited.

## Requirements

- Node.js 26+
- pnpm 12+ (`packageManager` pins the version)

## Local development

Run platform infrastructure from `../infrastructure` (PostgreSQL, Mailpit,
one-shot migration, platform):

```sh
cp ../infrastructure/.env.local.example ../infrastructure/.env.local
docker compose -f ../infrastructure/compose.local.yaml --env-file ../infrastructure/.env.local up -d postgres mailpit platform
```

Then from this repo:

```sh
pnpm install
pnpm generate
PLATFORM_URL=http://localhost:8080 STUDIO_SECURE_COOKIES=false pnpm dev:studio
```

(`STUDIO_SECURE_COOKIES=false` is only for local HTTP; production/default is secure `__Host-` cookies.)

Site ports: studio 8000, jublawoma 8001, unclet 8002, zelglihof 8003,
oliumbi 8004. The full local stack including web containers is
`docker compose -f ../infrastructure/compose.local.yaml --env-file ../infrastructure/.env.local up -d --build`.

## Commands

```powershell
pnpm check        # Biome style/lint
pnpm check:design-tokens # Studio/Oliumbi semantic color tokens vs sibling ../design/tokens
pnpm generate     # i18n messages + generated platform client types
pnpm typecheck    # generate, workspace type checks, test type checks
pnpm test         # node:test suite (tests/packages, tests/sites, tests/studio)
pnpm test:coverage # same suite with built-in coverage summary
pnpm build        # all five sites
pnpm --filter studio build
```

## Configuration

- `PLATFORM_URL` — platform base URL (default `http://localhost:8080`)
- `PLATFORM_TIMEOUT_MS` — server-side platform timeout (default `5000`; production Studio sets `120000` for synchronous large uploads)
- `STUDIO_SECURE_COOKIES` — defaults to secure (`__Host-` cookie + `Secure` flag); set `false` only for local HTTP development
- `ZELGLIHOF_PUBLIC_URL` is only needed by platform email templates, not web

No database credentials are read by web.

## Contract

Platform owns the OpenAPI contract at `../platform/openapi/openapi-v1.json`.
`packages/platform-client/openapi-v1.json` is the checked-in copy used to
generate `packages/platform-client/src/schema.d.ts`; sync it when platform
publishes contract changes and regenerate. `@oliumbi/platform-client` wraps
`openapi-fetch` with platform error-envelope → typed `AppError` mapping, bearer
token forwarding and runtime validation of every successful JSON response against
the checked-in OpenAPI schemas (invalid shapes become generic `internal`
AppErrors). Non-JSON streams (asset/document proxies) skip JSON validation.

## Documentation

- [documentation/README.md](documentation/README.md) — decisions, design,
  features, operations and assumptions.
- [LICENSE](LICENSE) — MIT code license.
- [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md) — bundled font notices (SIL OFL 1.1).
- Standards: `../standards`.
- Migration plan/ADRs: `../apps/assessment/adrs/` and
  `../apps/documentation/work/backend-platform-migration-plan.md`.

Release tags use `vMAJOR.MINOR.PATCH`.

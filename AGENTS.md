# AGENTS.md

Read `README.md`, `documentation/README.md` and `../standards` before editing.

## Scope

This repo owns the TanStack sites and Studio, SSR/BFF, UI/i18n, generated API
client, contract validation, static/legal pages and degraded mode. It must not
own domain logic, database access, secrets or session state.

## Map

- `packages/platform-client` — generated OpenAPI types, typed fetch client and
  server-only platform helpers (`platform`, `platformPublic`, `dataOf`,
  `proxyPlatformContent`).
- `packages/contracts` — shared pure contracts, error types and validation
  helpers (no DB).
- `packages/ui`, `packages/i18n`, `packages/seo`, `packages/query` — shared
  presentation utilities and translations.
- `packages/assets`, `packages/identity`, `packages/messaging` — browser-safe
  asset/identity/messaging types and schemas.
- `packages/{jublawoma,unclet,zelglihof}-data` — pure content/type/form
  validation contracts used by UI; no repositories, services or DB code.
- `sites/{studio,jublawoma,unclet,zelglihof,oliumbi}` — TanStack applications.
- `tests/` — web-only unit, contract and wiring tests.

## Rules

- Browser → web → platform; no direct browser-to-platform calls for web pages.
- No DB packages, credentials, Drizzle schemas or session stores in this repo.
- Platform error messages are English/developer-facing; translate stable codes
  in web with a mandatory generic fallback.
- Platform owns domain validation and mutations; web keeps only UX validation
  derived from the contract and maps platform DTOs into view models.
- Generated client files (`packages/platform-client/src/schema.d.ts`) are never
  hand-edited; regenerate from the checked-in OpenAPI copy.
- Static/legal pages must remain available when platform is unavailable.
- Release tags use `vMAJOR.MINOR.PATCH`.
- Verification: `pnpm check`, `pnpm check:design-tokens`, `pnpm typecheck`, `pnpm test`, `pnpm build`.
- Keep a nearby README and `documentation/` page updated with behavior changes.

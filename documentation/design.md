# Web design

## Repository layout

- `packages/platform-client` — generated OpenAPI types, typed client with
  platform error-envelope mapping, server helpers for token forwarding and
  same-origin asset/document proxying.
- `packages/contracts` — pure shared contracts: error codes/classes, links,
  validation helpers, markdown and notification event names.
- `packages/ui`, `packages/i18n`, `packages/seo`, `packages/query` — shared
  presentation/runtime utilities.
- `packages/assets`, `packages/identity`, `packages/messaging` — browser-safe
  types/schemas plus public asset proxy helpers.
- `packages/{jublawoma,unclet,zelglihof}-data` — pure content model and form
  validation contracts only.
- `sites/studio` — authenticated administration BFF/UI. Server functions read
  the session cookie, forward the token to platform and enforce UI-level role
  checks; platform remains the authorization source.
- `sites/{jublawoma,unclet,zelglihof,oliumbi}` — public SSR sites with their own
  layouts, copy, metadata and server functions.

## Request flow

1. Browser calls web (page, server function, form or same-origin asset route).
2. TanStack server function reads the platform token cookie (Studio) or none
   (public), then calls platform `/api/v1` through `@oliumbi/platform-client`.
3. Platform returns a read model or discriminated outcome; platform errors are
   mapped to `AppError` codes.
4. Web maps DTOs into site view models, translates outcomes/errors and renders.

## Degraded mode

- Legal/privacy/terms/imprint routes are static in web. Jublawoma's imprint
  treats platform leadership data as optional.
- When platform is unreachable or times out, server functions throw
  `AppError("unavailable")`; route error components detect that code and show
  the degraded message plus retry instead of the generic failure.
- Asset/document proxies return `503` when platform cannot be reached.

## Contract evolution

- Platform OpenAPI is copied into `packages/platform-client/openapi-v1.json`
  and types are generated with `openapi-typescript`; `openapi-fetch` supplies
  typed path/method calls.
- Additive platform changes require regenerating and committing the schema.
  Breaking changes need a new platform API version and coordinated web update.

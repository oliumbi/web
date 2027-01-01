# Web decisions

Accepted directions from the split ADRs and repo-local decisions.

| Decision | Direction |
| --- | --- |
| Boundary | Browser → TanStack SSR/BFF → platform `/api/v1`; browsers never call platform directly for web pages. |
| Ownership | Web owns UI/SSR, routing, accessibility, metadata/SEO, translations, presentation validation and degraded mode; platform owns domain rules, persistence, sessions, assets, templates and notifications. |
| Sessions | Platform issues opaque bearer tokens; web holds only the `__Host-studio_session` cookie (HttpOnly, Secure in production, SameSite=Lax) and forwards the token. No web session store. |
| Contract | Platform OpenAPI is the source; `@oliumbi/platform-client` is generated from the checked-in spec copy and validates/forwards requests. |
| Errors | Platform errors use `{ error: { code, message, requestId, fields, details } }`; web maps to typed `AppError` and translates stable codes with a generic fallback. |
| Assets | Public image/document URLs stay same-origin on web; web proxies platform asset/document content. |
| Degraded mode | Static/legal pages render without platform; dynamic content shows a disclosed degraded state with retry instead of hanging. |
| DB access | None in web. No database credentials, Drizzle schemas or repositories. |
| Release | Semantic release tags `vMAJOR.MINOR.PATCH`; API version `/api/v1` is independent. |

## Repo-local decisions

- `packages/{site}-data` keep only pure content types and form validation
  schemas used by UI; repositories/services moved to platform.
- Runtime response validation (accepted and implemented 2026-12-23): every
  successful JSON platform response is validated centrally in
  `@oliumbi/platform-client` (`src/validate.ts`) against the checked-in OpenAPI
  schemas; invalid JSON/shapes throw `AppError("internal", ...)` with
  `detail` `response.invalid-json` / `response.validation: ...`. Optional
  properties may be absent/null to match Spring's generated schemas; Zelglihof's
  local `parsePlatform` view-model schemas remain as extra mapping guards.
  Non-JSON asset/document streams skip JSON validation.
- Rate-limit/error direction (accepted 2026-12-23): edge/Caddy/web limit browser
  traffic; platform adds app-level limits with a distinct rate-limit error code
  (`rate.limited`); web maps HTTP 429 or that code to `AppError("rate-limited")`
  and renders a distinct rate-limit page/login message instead of `unavailable`.
  Platform app-level limits are implemented; Caddy edge limits live in
  `infrastructure/caddy/Caddyfile`. Web forwards the validated first Caddy
  `X-Forwarded-For` value and production enables platform forwarded-header trust
  only on the private platform network (no published platform port); the
  platform default remains `false`.
- Design tokens/fonts pin the tagged design artifact: `design.lock.json` pins
  design.oliumbi `v0.19.0` and `tokens/tokens.css` sha256;
  `pnpm check:design-tokens` (in workspace/full verification) verifies the
  sibling `../design` (or `DESIGN_TOKENS_DIR`) tokens file against the pin, then
  checks Studio/Oliumbi dark semantic color tokens. `study` and `cv` pin their
  copied token files the same way; bump `design.lock.json` together with copies
  when adopting a new design version.
- Public site server functions map platform DTOs into the existing view-model
  shapes so UI behavior and copy stay stable during the split.
- `PLATFORM_TIMEOUT_MS` defaults to 5 seconds so platform outages fail fast on
  SSR. Production Studio overrides it to 120000ms because image/PDF uploads are
  processed synchronously by platform and large uploads can exceed 5 seconds;
  public sites and other SSR calls keep the 5s default.
- `AppError` identity is structural across the TanStack server-function boundary:
  `isAppError` accepts any `Error` with a known code because Seroval reconstructs
  errors without the class prototype. Wire identity is `code`, not JS class.
  TanStack SSR route errors additionally dehydrate as plain
  `Error(message)` without custom properties; degraded-mode detection uses
  `isPlatformUnavailable(error)` (code `unavailable` or the stable
  `Platform is unavailable` message) so initial SSR hydration keeps the
  disclosed degraded state (verified by `degraded-smoke.mjs`).
- CSRF is explicit in every site's `src/start.ts` via `createCsrfMiddleware`;
  Studio's plain login route uses the shared same-origin request helper.
- Session cookies are secure by default (`STUDIO_SECURE_COOKIES` defaults true);
  local HTTP development opts out explicitly.
- Database-driver error helpers were removed from web contracts; web owns no DB
  concepts. Zod content/form validation remains UX-only; platform is
  authoritative.
- Web CI pins GitHub Actions by commit SHA, matching platform/infrastructure.

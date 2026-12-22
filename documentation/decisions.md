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
- Public site server functions map platform DTOs into the existing view-model
  shapes so UI behavior and copy stay stable during the split.
- `PLATFORM_TIMEOUT_MS` defaults to 5 seconds so platform outages fail fast on
  SSR.

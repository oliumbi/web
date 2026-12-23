# Web assumptions

Assumptions made while extracting `web` locally from `apps/web`:

- `apps` remains the production reference; no production deployment or cutover
  happened. Production code/data in `apps` was not changed.
- Platform API shapes were designed during the split; web server functions map
  platform DTOs into the existing site view models where the shapes differ, so
  public UI behavior and copy remain stable.
- Session login/logout uses the platform `/api/v1/auth/sessions` endpoints and
  the existing TanStack cookie helpers; TanStack stores no session state.
- CSRF protection is implemented at the TanStack boundary: each site has an
  explicit `src/start.ts` with `createCsrfMiddleware`, and Studio's plain
  `/api/session/login` POST route also enforces a same-origin check. Caddy/proxy
  controls remain defence in depth.
- Studio session cookies default to Secure/`__Host-`; `STUDIO_SECURE_COOKIES=false`
  is an explicit local-HTTP opt-out only.
- Error identity across the TanStack Start RPC boundary is structural: `AppError`
  survives Seroval as an `Error` with copied `code`/`errorId`/`detail`/`fields`
  properties, so degraded-mode and not-found branches work on client navigation.
- Public asset/document URLs stay same-origin on web and proxy platform content
  with platform-provided cache headers.
- Degraded mode uses route error components: platform `unavailable` errors show
  a disclosed degraded message with retry; static/legal routes do not depend on
  platform (except optional leadership names on Jublawoma's imprint, which are
  omitted on failure).
- Client-side form validation schemas remain in `packages/{site}-data` for UX
  only; platform validation and outcomes are authoritative.
- Web tests cover pure web behavior, wiring, contract/client mapping, Seroval
  error round-trips, same-origin request checks and degraded/static routes;
  domain integration/concurrency tests live in platform. The suite is grouped by
  ownership under `tests/packages`, `tests/sites` and `tests/studio`; current
  baseline is 147 tests with built-in Node coverage around 81.4% line / 82.6%
  branch / 79.5% functions over loaded modules (`pnpm test:coverage`). A full
  browser E2E harness against live platform is a remaining gap. Manual local
  smoke verification covered public pages, Studio login/session cookie flow,
  platform-down degraded pages, static legal pages and asset/login `503`
  responses.
- Platform OpenAPI schema-name collisions (public vs admin product/variant/
  inquiry/promotion/donation responses) were fixed with explicit schema names
  and the web generated types/schema references were regenerated.
- Generated OpenAPI types use `openapi-typescript` pinned to TypeScript 5.9
  inside `packages/platform-client` because the workspace TypeScript 7 package
  does not expose the compiler API that tool needs.
- No release tags have been created yet; tags will use `vMAJOR.MINOR.PATCH`.

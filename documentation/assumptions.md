# Web assumptions

Assumptions made while extracting `web` locally from `apps/web`:

- Production cut over to the split stack on 2027-01-01 (web `v1.0.0`, platform
  `v1.0.1`, infrastructure/Caddy `v1.0.4`) and owner end-user acceptance passed
  the same day (sites/media, Studio login/features, uploads, real-provider SMTP
  delivery via forms and Studio, post-test backup verified). `apps` remains the
  untouched preserved legacy rollback line through stabilization.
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
  baseline (2026-12-30) is 152 tests with built-in Node coverage around 85.9%
  line / 82.6% branch / 79.4% functions over loaded modules
  (`pnpm test:coverage`). Browser smoke (public forms -> Mailpit, Studio
  login/upload/logout, CSRF 403s, degraded mode) lives in
  `../infrastructure/scripts/browser-smoke.mjs` and is run by its
  compose-backed `verify.mjs`; the 2026-12-30 test-server rehearsal and the
  2027-01-01 production cutover/acceptance (including real-provider SMTP
  delivery) passed, while the production-domain DNS-01 renewal smoke check and
  stabilization cleanup remain.
- Platform OpenAPI schema-name collisions (public vs admin product/variant/
  inquiry/promotion/donation responses) were fixed with explicit schema names
  and the web generated types/schema references were regenerated.
- Generated OpenAPI types use `openapi-typescript` pinned to TypeScript 5.9
  inside `packages/platform-client` because the workspace TypeScript 7 package
  does not expose the compiler API that tool needs.
- Server-side platform calls forward the validated first Caddy
  `X-Forwarded-For` value as `X-Forwarded-For` (stripped of control characters,
  bounded length); platform trusts it only on the private network. Server calls
  outside a request context omit the header.
- Release tags use `vMAJOR.MINOR.PATCH` and never move once published;
  `v0.1.0` is pre-release validation only. Web stays on immutable `v1.0.0`;
  the current production release line is platform `v1.0.1`, web `v1.0.0`,
  infrastructure/Caddy `v1.0.4` (`v1.0.4` supersedes `v1.0.3` for the cutover
  fix without moving it), and the 2027-01-01 cutover ran that pairing.

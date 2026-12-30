# Open work

Actionable follow-ups and cutover gates for `web`.

- [x] **Browser E2E smoke (2026-12-25)**: `infrastructure/scripts/browser-smoke.mjs` covers sites/Studio/static pages, Studio invalid login, seeded login/logout cookie flow, Studio browser image upload, public newsletter confirmation/welcome + contact + Uncle-T inquiry forms -> Mailpit worker delivery, cross-origin fetch CSRF 403 rejections, plus `degraded-smoke.mjs`; client-side navigation/404-state and unsubscribe browser coverage remain follow-ups.
- [ ] **Content validation parity regression check** between web Zod rules and platform Java rules (title/body/date/timestamp/range/link); keep platform authoritative.
- [ ] **Server-side field error mapping in forms**: platform returns field errors; map them to translated field messages or record accepted fallback debt.
- [ ] **Production deployment verification**: extracted Caddy routes/edge rate limits/security headers/body limits and `STUDIO_SECURE_COOKIES` defaults are config-validated; verify in the test-server rehearsal and confirm production web receives only `PLATFORM_URL`.
- [x] **Cross-repo OpenAPI copy check & generated-client freshness (2026-12-25)**: `infrastructure/scripts/workspace-check.mjs` verifies the web spec copy matches platform and structural compatibility; `verify.mjs`/web CI check `schema.d.ts` freshness. Explicit base-SHA wiring in platform PR CI remains.
- [ ] **Design token consumption** (accepted direction 2026-12-23: tagged design releases + exported artifact): `pnpm check:design-tokens` verifies tokens against sibling `../design`; switch to released artifact/version once design release is published (`v0.19.0` pinned; sibling design dirty v0.23.0 WIP left untouched).
- [x] **Studio asset route malformed input** (2026-12-30): `sites/studio/src/routes/api.assets.$id.ts` parses `site`/`kind`/`id` and calls `requireActor` inside the handled `try`, returning 400/401/403/404/502; wiring test asserts guard placement and status mappings.
- [ ] **Stale Studio design contract**: `sites/studio/DESIGN.md` still cites old PostgreSQL integration counts, Java assets services and site-role/RLS behavior; refresh it or mark historical and link it from `documentation/`.
- [ ] **Self-contained references**: README/docs link `../apps/assessment/adrs`, `../apps/documentation/work/...`, `../platform` and `../infrastructure`; canonical decisions must move to stable homes and the workspace checkout assumptions be documented in `infrastructure`/`standards`.
- [x] **Release tags/workflows** (2026-12-25): `web/.github/workflows/publish.yml` publishes `ghcr.io/oliumbi/web-{studio,jublawoma,unclet,zelglihof,oliumbi}` on immutable `vMAJOR.MINOR.PATCH` tags after CI; `infrastructure/environments/*.json` pins all five with platform/caddy. `v0.1.0` was pushed, publishing succeeded and all five images are publicly pullable; verify in rehearsal.

## Parity audit follow-ups (2026-12-30)

Full evidence and verified-parity coverage: `../../../standards/documentation/work/split-parity-audit-2026-12-30.md`.

- [x] **Document-slot hidden fallback (PA-05, Medium)** (2026-12-30): platform returns 410 for an assigned hidden/deleted document (404 only for unassigned); web maps 410 to 404 without static fallback and keeps unassigned fallback; route and proxy tests added.
- [x] **Forward client IP to platform for rate limits (PA-04, High, with platform/infrastructure)** (2026-12-30): `platform-client` forwards the validated first Caddy `X-Forwarded-For` value via lazy request-context lookup (bounds/control-character checks); tests added; infrastructure enables trusted forwarded headers only on the private platform network. Per-client buckets remain part of test-server rehearsal.
- [x] **Studio timestamp validation compatibility (PA-01, High, platform fix)** (2026-12-30): platform always emits seconds via shared formatter; web `timestampSchema` regression test added.
- [x] **Studio asset route malformed input (PA-31, existing item verified)** (2026-12-30): guards moved inside handled `try` and wiring test asserts placement and status mapping.
- [x] **Immediate content-entry image upload failure path (PA-16, Low/Medium)** (2026-12-30): immediate upload persists only the stored record with the new image id (preserving unrelated pending edits), validation/save failures surface in the upload dialog, and the unattached uploaded asset is deleted on failure; upload dialog/collection behavior updated.
- [x] **Refresh stale web docs (PA-30, Low)** (2026-12-30): `features.md` and `assumptions.md` updated for 152 tests/coverage, browser smoke in `../infrastructure`, `v0.1.0` pre-release vs `v1.0.0` launch policy and production infrastructure ownership. `sites/studio/DESIGN.md` stale-contract item remains tracked separately above.
- [x] **Revisit legacy string parity after platform fixes** (2026-12-30): platform restored legacy Uncle-T/Zelglihof transaction copy, campaign plain-text Markdown projection and `×` reservation body while retaining themed HTML; web has no conflicting snapshots/tests.

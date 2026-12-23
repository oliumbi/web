# Open work

Actionable follow-ups and cutover gates for `web`.

- [ ] **Browser E2E smoke** against a live platform: client-side navigation degraded/404 states, Studio login/logout cookie flow, CSRF rejection, uploads, public forms, newsletter confirm/unsubscribe; workspace harness is owned by `infrastructure`.
- [ ] **Content validation parity regression check** between web Zod rules and platform Java rules (title/body/date/timestamp/range/link); keep platform authoritative.
- [ ] **Server-side field error mapping in forms**: platform returns field errors; map them to translated field messages or record accepted fallback debt.
- [ ] **Production deployment verification**: Caddy routes/rate limits/security headers and `STUDIO_SECURE_COOKIES` defaults verified in rehearsal; ensure local opt-out never leaks to production.
- [ ] **Cross-repo OpenAPI copy check**: `infrastructure/scripts/workspace-check.mjs` now verifies `packages/platform-client/openapi-v1.json` matches `platform/openapi/openapi-v1.json`; still add a breaking-change comparison and generated-client freshness in the workspace/CI path (web CI checks only local `schema.d.ts` freshness).
- [ ] **Design token consumption** (accepted direction 2026-12-23: tagged design releases + exported artifact): `pnpm check:design-tokens` now verifies Studio (37) and Oliumbi (29) dark semantic color tokens against sibling `../design/tokens/tokens.css` (numeric/whitespace normalized; passing locally/in workspace verify). Remaining: switch to pinning the released `vX.Y.Z` artifact/version once the design release tag is published; keep parity until then.
- [ ] **Studio asset route malformed input**: `sites/studio/src/routes/api.assets.$id.ts` parses `site`/`kind` and calls `requireActor` outside the `try`, so missing/invalid query values or auth failures can escape as 500 instead of controlled 400/401/403; move guards inside handled errors and test malformed requests.
- [ ] **Stale Studio design contract**: `sites/studio/DESIGN.md` still cites old PostgreSQL integration counts, Java assets services and site-role/RLS behavior; refresh it or mark historical and link it from `documentation/`.
- [ ] **Self-contained references**: README/docs link `../apps/assessment/adrs`, `../apps/documentation/work/...`, `../platform` and `../infrastructure`; canonical decisions must move to stable homes and the workspace checkout assumptions be documented in `infrastructure`/`standards`.
- [ ] **Release tags** (`vMAJOR.MINOR.PATCH`) and paired platform/web releases after cutover rehearsal.

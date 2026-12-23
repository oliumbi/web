# Open work

Actionable follow-ups and cutover gates for `web`.

- [ ] **Browser E2E smoke** against a live platform: client-side navigation degraded/404 states, Studio login/logout cookie flow, CSRF rejection, uploads, public forms, newsletter confirm/unsubscribe; workspace harness is owned by `infrastructure`.
- [ ] **Content validation parity regression check** between web Zod rules and platform Java rules (title/body/date/timestamp/range/link); keep platform authoritative.
- [ ] **Server-side field error mapping in forms**: platform returns field errors; map them to translated field messages or record accepted fallback debt.
- [ ] **Production deployment verification**: Caddy routes/rate limits/security headers and `STUDIO_SECURE_COOKIES` defaults verified in rehearsal; ensure local opt-out never leaks to production.
- [ ] **Cross-repo OpenAPI copy is manual**: `packages/platform-client/openapi-v1.json` is copied by hand from `platform/openapi/openapi-v1.json`; add a workspace/CI parity check (or consume a versioned contract artifact) and a breaking-change comparison. Web CI currently checks only `schema.d.ts` freshness against the local copy.
- [ ] **Runtime response validation is inconsistent**: only Zelglihof uses `parsePlatform` Zod schemas for platform responses; Jublawoma, Uncle-T and Studio trust compile-time generated types and `??` fallbacks. Decide and implement consistent boundary validation or document the compile-time-only guarantee and correct README/AGENTS claims.
- [ ] **Rate-limit error mapping**: `packages/platform-client/src/index.ts` maps HTTP 429 (and 502/503/504) to `unavailable`; a rate-limited login/form shows the platform-outage degraded state instead of a distinct rate-limit UX. Add the contract code/translation and test with `platform`/`infrastructure`.
- [ ] **Studio asset route malformed input**: `sites/studio/src/routes/api.assets.$id.ts` parses `site`/`kind` and calls `requireActor` outside the `try`, so missing/invalid query values or auth failures can escape as 500 instead of controlled 400/401/403; move guards inside handled errors and test malformed requests.
- [ ] **Stale Studio design contract**: `sites/studio/DESIGN.md` still cites old PostgreSQL integration counts, Java assets services and site-role/RLS behavior; refresh it or mark historical and link it from `documentation/`.
- [ ] **Self-contained references**: README/docs link `../apps/assessment/adrs`, `../apps/documentation/work/...`, `../platform` and `../infrastructure`; canonical decisions must move to stable homes and the workspace checkout assumptions be documented in `infrastructure`/`standards`.
- [ ] **Release tags** (`vMAJOR.MINOR.PATCH`) and paired platform/web releases after cutover rehearsal.

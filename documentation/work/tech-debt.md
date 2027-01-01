# Tech debt and accepted trade-offs

Structural debt and accepted trade-offs for `web`.

| ID | Area | Severity | Next action |
| --- | --- | --- | --- |
| WTD-01 | Source-regex structural tests | Low | `degraded`/wiring/auth tests still scan source text for conventions; keep them as cheap guards alongside behavioural tests (Seroval error round-trip, same-origin helper, session cookie tests). |
| WTD-02 | Validation duplication | Low | UX Zod validation mirrors platform rules; add parity regression checks tracked in `open-work.md`, keep platform authoritative. |
| WTD-03 | Generic field-error fallback | Low | Platform field codes are not fully translated in forms; implement mapping or accept fallback in ADR-005 debt register. |
| WTD-04 | Shared CSRF/session snippets | Low | `start.ts` middleware and secure-cookie helper are duplicated per site; sites stay independent by design, revisit only if the middleware needs a shared package. |
| WTD-05 | Manual OpenAPI copy | Medium | `infrastructure/scripts/workspace-check.mjs` checks platform/web OpenAPI copy parity, structural compatibility (`openapi-compat.mjs`) and generated-client freshness in workspace checks/CI; explicit base-SHA wiring in platform PR CI remains open (also tracked in `platform`). |
| WTD-07 | Sibling-path and archive references | Medium | Docs/AGENTS point at `../apps`, `../platform`, `../infrastructure` and `../standards`; `apps` is the preserved legacy rollback line through stabilization, so canonical decision/ADR links still need stable homes or workspace-bootstrap docs before it is archived. |
| WTD-08 | Stale copied Studio contract | Low | Resolved (2027-01-01): `sites/studio/DESIGN.md` refreshed for split ownership, legacy RLS freeze and current verification baseline; linked from `documentation/README.md`. |
| WTD-09 | Font/third-party notices | Low | `LICENSE` (MIT) and `THIRD-PARTY-NOTICES.md` + `third-party/fonts-OFL.txt` were added; keep them with bundled font changes. |

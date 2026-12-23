# Tech debt and accepted trade-offs

Structural debt and accepted trade-offs for `web`.

| ID | Area | Severity | Next action |
| --- | --- | --- | --- |
| WTD-01 | Source-regex structural tests | Low | `degraded`/wiring/auth tests still scan source text for conventions; keep them as cheap guards alongside behavioural tests (Seroval error round-trip, same-origin helper, session cookie tests). |
| WTD-02 | Validation duplication | Low | UX Zod validation mirrors platform rules; add parity regression checks tracked in `open-work.md`, keep platform authoritative. |
| WTD-03 | Generic field-error fallback | Low | Platform field codes are not fully translated in forms; implement mapping or accept fallback in ADR-005 debt register. |
| WTD-04 | Shared CSRF/session snippets | Low | `start.ts` middleware and secure-cookie helper are duplicated per site; sites stay independent by design, revisit only if the middleware needs a shared package. |
| WTD-05 | Manual OpenAPI copy | Medium | `infrastructure/scripts/workspace-check.mjs` now checks platform/web OpenAPI parity; breaking-change diff and generated-client freshness in workspace CI remain open. |
| WTD-06 | Inconsistent response validation | Medium | Accepted direction: runtime-validate all platform responses; currently only Zelglihof does. Implement across sites/Studio with generic fallback before cutover. |
| WTD-07 | Sibling-path and archive references | Medium | Docs/AGENTS point at `../apps`, `../platform`, `../infrastructure` and `../standards`; isolated checkouts and the eventual `apps` archive need stable links/workspace bootstrap. |
| WTD-08 | Stale copied Studio contract | Low | `sites/studio/DESIGN.md` describes the old monolith services/roles/test counts; refresh or mark historical. |
| WTD-09 | Font/third-party notices | Low | `LICENSE` (MIT) and `THIRD-PARTY-NOTICES.md` + `third-party/fonts-OFL.txt` were added; keep them with bundled font changes. |

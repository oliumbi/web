# Tech debt and accepted trade-offs

Structural debt and accepted trade-offs for `web`.

| ID | Area | Severity | Next action |
| --- | --- | --- | --- |
| WTD-01 | Source-regex structural tests | Low | `degraded`/wiring/auth tests still scan source text for conventions; keep them as cheap guards alongside behavioural tests (Seroval error round-trip, same-origin helper, session cookie tests). |
| WTD-02 | Validation duplication | Low | UX Zod validation mirrors platform rules; add parity regression checks tracked in `open-work.md`, keep platform authoritative. |
| WTD-03 | Generic field-error fallback | Low | Platform field codes are not fully translated in forms; implement mapping or accept fallback in ADR-005 debt register. |
| WTD-04 | Shared CSRF/session snippets | Low | `start.ts` middleware and secure-cookie helper are duplicated per site; sites stay independent by design, revisit only if the middleware needs a shared package. |

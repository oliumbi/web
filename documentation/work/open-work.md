# Open work

Actionable follow-ups and cutover gates for `web`.

- [ ] **Browser E2E smoke** against a live platform: client-side navigation degraded/404 states, Studio login/logout cookie flow, CSRF rejection, uploads, public forms, newsletter confirm/unsubscribe.
- [ ] **Content validation parity regression check** between web Zod rules and platform Java rules (title/body/date/timestamp/range/link); keep platform authoritative.
- [ ] **Server-side field error mapping in forms**: platform returns field errors; map them to translated field messages or record accepted fallback debt.
- [ ] **Production deployment verification**: Caddy routes/rate limits/security headers and `STUDIO_SECURE_COOKIES` defaults verified in rehearsal; ensure local opt-out never leaks to production.
- [ ] **Release tags** (`vMAJOR.MINOR.PATCH`) after cutover rehearsal.

# Web

TanStack Start public sites and Studio for OliUmbi projects.

**Status:** Reserved for extraction — code currently lives in `../apps/web`. Extraction starts after platform domain slices make the web layer thin; schema stays frozen through the split checkpoint.

## What this repo will own

- TanStack public sites + Studio, SSR/BFF, routing, UI, accessibility
- Visual/flow state, metadata/SEO, static/legal pages and degraded mode
- Generated platform API client, contract validation, UI/validation/error translations
- Minimal caching; no domain logic, DB access, secrets or session store

## Planned work

- Follow the accepted ADRs in `../apps/assessment/adrs/` and standards in `../standards`.
- Consume the platform `/api/v1` OpenAPI contract via a generated client.
- Forward the platform-issued session token in a `__Host-studio_session` cookie; TanStack holds no session state.
- Serve static/legal pages independently of platform; show the documented degraded state when platform is unavailable.
- Release tags use `vMAJOR.MINOR.PATCH`.

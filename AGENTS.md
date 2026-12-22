# AGENTS.md

Read `README.md` and `../standards` before editing.

## Scope

This repo will own the TanStack sites and Studio, SSR/BFF, UI/i18n, generated API client, contract validation, static/legal pages and degraded mode. It must not own domain logic, database access, secrets or session state.

## Rules

- Extraction happens only after platform slices are ready and the web layer is thin; keep `../apps` production working until the split checkpoint.
- Browser → web → platform; no direct browser-to-platform calls for web.
- Platform error messages are English/developer-facing; translate stable codes in web with mandatory fallback.
- No DB packages/credentials/Drizzle schemas in web after the split.
- Generated client files are not hand-edited.
- Release tags use `vMAJOR.MINOR.PATCH`.
- Verification commands: to be defined from the current `apps/web` gates when extraction starts (`pnpm check`, `typecheck`, `test`, `build`, contract/E2E checks).
- Stop and propose when a contract/security/auth decision is unresolved.

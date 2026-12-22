# @oliumbi/platform-client

Generated OpenAPI types and the typed fetch client for the platform `/api/v1`
contract.

- `openapi-v1.json` — checked-in copy of `../platform/openapi/openapi-v1.json`.
- `src/schema.d.ts` — generated with `pnpm --filter @oliumbi/platform-client generate`;
  never edit by hand.
- `src/index.ts` — browser-safe `createPlatformClient` wrapper around
  `openapi-fetch`; forwards the bearer token, applies a timeout and maps platform
  error envelopes to typed `AppError` codes.
- `src/server.ts` — server-only helpers: `platform(token?)`, `platformPublic()`,
  `dataOf`, `proxyPlatformContent`.

# @oliumbi/platform-client

Generated OpenAPI types and the typed fetch client for the platform `/api/v1`
contract.

- `openapi-v1.json` — checked-in copy of `../platform/openapi/openapi-v1.json`.
- `src/schema.d.ts` — generated with `pnpm --filter @oliumbi/platform-client generate`;
  never edit by hand.
- `src/index.ts` — `createPlatformClient` wrapper around `openapi-fetch`;
  forwards the bearer token, applies a timeout, maps platform error envelopes to
  typed `AppError` codes and runtime-validates successful JSON responses against
  the checked-in OpenAPI response schemas.
- `src/validate.ts` — OpenAPI schema walker (`$ref`, objects, arrays, required,
  enums, anyOf/oneOf/allOf, types); optional properties may be absent/null to
  match Spring's generated schemas. Invalid JSON/shape throws `AppError("internal")`
  with `detail` `response.invalid-json` or `response.validation: ...`.
- `src/server.ts` — server-only helpers: `platform(token?)`, `platformPublic()`,
  `dataOf`, `proxyPlatformContent`.

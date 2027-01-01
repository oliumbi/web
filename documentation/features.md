# Web features

## Sites

- **Jublawoma** — home (promotions, next event), events list, stories list/detail,
  members/leadership, donations and donation commitment form, join/inquiry
  links, stable document slots with legacy redirect fallback only for unassigned
  slots (an assigned hidden/deleted document returns 404 without falling back to
  the bundled PDF), legal/privacy, sitemap, analytics beacon, same-origin image proxy.
- **Uncle-T** — home (showcase preview, reviews), services/about, showcases
  list/detail/gallery, inquiry and review submissions, legal/privacy/terms,
  sitemap, analytics beacon, image proxy.
- **Zelglihof** — home (products, promotions, updates, newsletter signup),
  products list/detail with platform availability/stock, reservation form,
  updates list/detail, contact inquiry, newsletter confirm/unsubscribe routes
  and one-click unsubscribe endpoint, legal/privacy/terms, sitemap, analytics
  beacon, image proxy.
- **Oliumbi** — static root page, theme toggle, analytics beacon; works without
  platform dynamic content.
- **Studio** — session login/logout via platform opaque token cookie, account
  and permission administration, self-service profile/password, notifications
  inbox/preferences, audit trail, traffic, messaging delivery history, asset
  and document library with uploads/visibility/alt/usage/delete, document
  slots, Jublawoma/Unclet/Zelglihof content CRUD (uploads from an existing
  content entry persist only the stored record + image id immediately, keeping
  unrelated pending edits until Save; a failed save surfaces in the upload
  dialog and removes the unattached upload), Zelglihof subscribers
  and campaigns (a sent campaign reports queued while deliveries are pending,
  then sent or failed from its delivery state). Missing detail records open as
  record-missing and deleting an already-deleted record is idempotent.

## Shared packages

- `@oliumbi/platform-client` — generated OpenAPI types + typed client + server
  helpers (`platform`, `platformPublic`, `dataOf`, `proxyPlatformContent`);
  server calls forward the validated first Caddy `X-Forwarded-For` value so
  platform app-level rate limits are per browser client, while server calls
  outside a request context omit it.
- `@oliumbi/contracts` — typed errors, validation, links, markdown helpers.
- `@oliumbi/ui`, `@oliumbi/i18n`, `@oliumbi/seo`, `@oliumbi/query` — shared UI,
  translations, metadata and query utilities.
- `@oliumbi/assets` — asset types/sizes/URLs and platform-backed public
  image/document proxies.
- `@oliumbi/{jublawoma,unclet,zelglihof}-data` — pure content types and form
  validation schemas.

## Current gaps

- Browser smoke against the live stack lives in `../infrastructure/scripts/browser-smoke.mjs`
  (run by its compose-backed `verify.mjs`); this repo carries unit, wiring and
  contract tests. Client-side navigation/404-state and unsubscribe browser
  coverage remain follow-ups. See
  [documentation/work/open-work.md](documentation/work/open-work.md).
- Production infrastructure (Ansible/Caddy/monitoring/compose) lives in
  `../infrastructure`; production cut over on 2027-01-01 and owner acceptance
  passed, while `apps` remains the untouched preserved legacy rollback line
  through stabilization. Remaining: production-domain DNS-01 renewal smoke
  check and stabilization cleanup. Accepted post-cutover debt:
  content-validation parity automation and server-side field-error mapping.

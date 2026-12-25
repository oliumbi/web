# Web features

## Sites

- **Jublawoma** — home (promotions, next event), events list, stories list/detail,
  members/leadership, donations and donation commitment form, join/inquiry
  links, stable document slots with legacy redirect fallback, legal/privacy,
  sitemap, analytics beacon, same-origin image proxy.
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
  content entry attach and save that entry immediately), Zelglihof subscribers
  and campaigns (a sent campaign reports queued while deliveries are pending,
  then sent or failed from its delivery state).

## Shared packages

- `@oliumbi/platform-client` — generated OpenAPI types + typed client + server
  helpers (`platform`, `platformPublic`, `dataOf`, `proxyPlatformContent`).
- `@oliumbi/contracts` — typed errors, validation, links, markdown helpers.
- `@oliumbi/ui`, `@oliumbi/i18n`, `@oliumbi/seo`, `@oliumbi/query` — shared UI,
  translations, metadata and query utilities.
- `@oliumbi/assets` — asset types/sizes/URLs and platform-backed public
  image/document proxies.
- `@oliumbi/{jublawoma,unclet,zelglihof}-data` — pure content types and form
  validation schemas.

## Current gaps

- Browser E2E suite against a live platform is not yet automated in this repo;
  local smoke verification and contract/wiring tests cover the split. See
  [documentation/work/open-work.md](documentation/work/open-work.md).
- Infrastructure production extraction (Ansible/Caddy/monitoring) remains in
  `apps`; local compose lives in `../infrastructure`.

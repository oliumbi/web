# Studio design & workflow contract

This document records how **studio.oliumbi** applies `design.oliumbi` (design
ADR 0017 and 0018), how the application is organised, and how its common flows
behave. It is the working reference for Studio UI/flow changes: when a view or
flow disagrees with this page, fix the disagreement in the same change.

**Split-ownership note (aligned 2027-01-01):** Studio UI, routing, i18n and
degraded behavior live in `web`; domain rules, persistence, sessions, assets,
messaging and PostgreSQL integration tests live in `../platform`; deployment,
Caddy, monitoring and backups live in `../infrastructure`. References below to
database implementation details are behavior contracts, not web code
ownership; current verification numbers live in `../documentation/` and
`../../standards/verification.md`.

## 1. Design adoption by principle

Studio is deliberately **dark-only** (fixed `data-theme="dark"`, no switch, no
light branches) and base-layer-first: space, weight and hairline rules carry
the structure; raised surfaces exist only for overlays and standalone pieces.

| Principle / foundation | How Studio applies it |
| --- | --- |
| **Essence first** | The record is the page. The rail carries grouped navigation, the top bar carries only context (kicker / title) and the account inbox bell, and every workspace opens on the actual task. |
| **Three roots, derived color** | `styles.css` defines only `--ink`, `--paper`, `--signal` and derives every semantic color as an OKLCH formula, mapped into Tailwind v4 with `@theme inline`. No raw hex or palette token exists outside the roots. |
| **One Signal element per view** | `primary` buttons use Signal (`--accent`, `--accent-fg`). Save/Create is the Signal action in editors and dialogs; upload in the media library is the Signal action of that view; the sign-in submit owns Signal on login. Navigation active state, switches, unread dots, counts and role switches are neutral inversion, never Signal. |
| **Monochrome first** | Status hues appear only on real outcomes with geometric glyph + mono label + text (`Alert`: square error, circle success; `Badge`). Status colors are never decorative and never color alone. |
| **Typography** | Interface voice: Geist + Geist Mono. Labels are mono uppercase, tracked, `--text-xs`/`--text-2xs`, ≤ 3 words. Body copy is 16px with `--leading-body` and capped at `--layout-measure` (38rem), never `ch`. Headings use tight display/heading tracking; serif stays out of product chrome. |
| **Grid & space** | The shell uses a fixed 16rem rail (desktop) and a fluid content column capped at 90rem; the top bar shares the same max width and gutter as `main`. Forms are one field column (`max-w-3xl`) plus a sticky 16rem action rail; lists and tables align to the page edge with 16px column gutters and hairline rows rather than cards. Every top-level view uses `PageStack` (24px rhythm); see the layout system below. |
| **Shape & depth** | `--radius-none` for callouts, structural rows, markers and status blocks; `--radius-sm` (4px) for controls; `--radius-md` (8px) for standalone tiles and every floating overlay. No shadows, no glow, no glass; dialogs, menus, selects, popovers and tooltips share one overlay surface (`--surface-overlay` in dark mode = ink `l + 0.065`, quieter than `--surface-raised` cards; light = `--surface-raised`), 1px `--line-strong`, 8px corners over `--scrim`. |
| **Motion** | Tokens only (90/140/220/320/480ms), `--ease-out`. Content is visible at frame 0; no load or route animations. Hover/press are instant color/inversion steps with `translateY(1px)` and `--opacity-active`; overlays enter with the documented **Block reveal** (`overlay-reveal`), callouts with **Wipe reveal** (`status-reveal`). Reduced motion makes all motion instant. |
| **Controls & boundaries** | Every control has a 44px target (`min-h-11` / `size-11`); the switch's visible track is compact (36×20, 14px square thumb, 4px corners) inside its 44×44 hit area. Boundaries use opaque `--line-control` (≥ 3:1 on all surfaces), icon-only buttons carry `aria-label` + Base UI tooltip, focus-visible uses a 2px outline offset 2px (hugging the switch track). Disabled Signal buttons demote to readable neutral state (`--surface`, `--line-control`, `--fg-muted`, full opacity). |
| **Atmosphere** | One Signal-built field, static, only at threshold moments: the login scenery panel and the contained site-overview cover. Content over it is a short display statement and solid ink chips; controls sit on solid `--bg` panels, never on the field. |
| **Voice & language** | Chrome is German throughout (`<html lang="de">`; the copy is Swiss German, sentence case, no exclamation marks). Labels are mono tokens, explanations are sentences. Errors say what happened and what to do next; loading is present participle + ellipsis; buttons are verb + object. |
| **Images** | Images are the content; thumbnails are contained in an aspect frame with `--line` hairline. The canonical alt text is visible and editable wherever an image is uploaded, picked or listed. |

### Layout system — one grid for shell, rows, forms and overlays

The seams and overlays are governed by shared leaves, not per-view styling:

- **Shell grid.** Fixed 16rem rail (`Sidebar`; the mobile `Drawer` mirrors it at the
  same width), 4rem top bar. The top bar's inner row and `main` share
  `max-w-[90rem]`, horizontal gutter 1rem mobile / 2rem from md, and vertical
  padding 2rem / 2.5rem — breadcrumb, page headers, rows and tables share one
  left grid line at every viewport width.
- **Page rhythm.** Every top-level view is a `PageStack` (`gap-6`, 24px) of
  `PageHeader` / `RecordHeader` (hairline bottom rule, 20px bottom padding) and
  blocks. `RecordHeader` back controls are ghost buttons with `-ml-3` so the
  arrow starts on the page edge. `Panel` starts with a 2px strong rule and 20px
  top padding; its header ends in a hairline and the body follows 20px below.
  Paired panels in a two-column row use CSS subgrid (`subgrid`) so both headers
  and both bodies start on the same row even when one description wraps taller.
- **Rows & tables.** Content aligns to the page edge: list rows, table cells,
  empty states, loading skeletons, overview rows and record fields carry no
  horizontal cell padding; columns are separated by a 16px gutter (`gap-4` /
  `pr-4`, last column `pr-0`). Hoverable rows keep their content on the page
  edge at rest and bleed into the page gutter so the hover surface has breathing
  room on both sides: `ListRow` bleeds 12px (16px from `md` up), desktop
  `CollectionTable` rows extend their surface 16px through `ui/table.css`
  pseudo-elements while rules and text stay on the page grid, and overview
  directory links bleed 12px inside a column-width hairline wrapper. `ListRow` / `StaticListRow` share one
  responsive anatomy: on small screens the leading cell and trailing meta share
  a top row and content spans full width below; on desktop it is a three-column
  grid (`auto` for marker/avatar/badge, `columns` = fixed 10rem leading column
  for audit actions and message statuses so every row's main content starts on
  the same x). `CollectionTable` uses `ui/table.tsx`; tables switch to stacked
  rows below `lg` (1024px).
- **Forms & record editors.** A record create/edit view is a two-column grid on
  wide screens (`xl`): the field column (`max-w-3xl` when stacked) and a 17rem
  action rail separated by a hairline and a 32px gutter. Both columns start on
  the same top line; the rail is sticky, and the rail order is primary action,
  secondary cancel, optional grouped side actions under the mono label
  `AKTIONEN`, optional danger group behind a danger rule, then the reserved
  feedback slot at the bottom (8.5rem, conflict + reload). The feedback slot no
  longer separates cancel from side actions. Panel forms use `grid gap-5` →
  `FormFooter` (hairline, right-aligned actions) → reserved feedback block.
  Labels are mono uppercase; controls are 44px with opaque `--line-control`;
  hints sit directly under their control and the 20px error slot sits below the
  hint, so hints never drift toward the next field. Search fields carry no
  validation rules and omit the empty message slot (`reserveMessage={false}`),
  capped at `max-w-md`.
- **Switches.** Visible track 36×20px with a 14×14 square thumb and 4px corners
  inside a 44×44 hit target; checked is neutral inversion; the focus ring hugs
  the track. `SwitchField` is either the default row (label + description left,
  switch right) or `compact` (short channel label + switch, used in fixed 8rem
  notification-preference columns).
- **Overlays.** One surface (`ui/overlay.ts`): `--surface-overlay`, 1px
  `--line-strong`, 8px corners, no shadow; scrim behind modals. Modal anatomy is
  identical in `ConfirmDialog` and `DialogPanel`: header `px-6 py-5` (title +
  description, optional 44px close), body `px-6 py-5`, footer
  `border-t px-6 py-4` with right-aligned actions; sizes `sm` 28rem (confirm),
  `md` 32rem (upload form / document upload), `lg` 48rem (image picker / image
  upload), `xl` 64rem; 16px viewport gutter. Menus, selects, popovers and
  tooltips share the same surface and 6px trigger offset. Menus and selects
  match their trigger width (`--anchor-width`) and edge with no horizontal
  drift: menus align start (site switcher 255px trigger → 255px menu at x=0),
  selects open below the trigger at trigger width; the dense date popover stays
  compact at the trigger's leading edge. The mobile drawer mirrors the rail
  (16rem, base canvas, 64px header). Top-bar account controls are direct buttons
  (account opens profile, icon button signs out) — no dropdown sits between a
  trigger and its action.
- **Typography & actions.** `Title` (sm/md/lg), `Kicker` (xs mono), `Meta` (2xs
  mono uppercase metadata for table heads, badges, row meta and status labels),
  `Body` (14px/24px, measure cap); one `Button` base with primary / secondary /
  ghost / link / danger variants, 44px height, 12px (`sm`) / 16px (`md`)
  horizontal padding, link flush with zero padding; `IconButton` is 44px square
  with tooltip; tile actions (`ActionTile`, picker trigger, upload dropzone)
  share the dashed tile.

## 2. Information architecture & navigation

Studio is one authenticated workspace (search-parameter routing) with three
areas: **site**, **account** (`profile`, `notifications`) and **administration**
(administrators only).

- **Rail (left, fixed):**
  - Header: the `studio.oliumbi` lockup (returns to the current site overview).
  - Site switcher: only sites the account can manage (or all for administrators),
    with domain and monogram.
  - Site navigation, grouped by workflow priority and labelled with one of six
    groups:
    - **Inhalte** — content collections for that site.
    - **Angebot** — products, variants, reservations (Zelglihof).
    - **Verein** — members (Jublawoma).
    - **Spenden** — donation campaigns, commitments (Jublawoma).
    - **Kommunikation** — inquiries, subscribers, campaigns.
    - **Medien** — images and documents.
    - Groups that have no sections for a site are omitted; the overview is the
      standalone first row.
  - Administration (administrators only): Konten, Versandverlauf, Audit-Protokoll.
  - The navigation column is the only scrolling part of the rail; the active row
    scrolls into view on route change so deep administration links are never
    clipped below the fold. The rail has no account footer: account controls
    live in the top bar.
- **Top bar (right, fixed):** a single 64px context row. Left: the breadcrumb
  trail, derived from the workspace plus the record label the active
  `RecordHeader` contributes:
  - `[site] / [section]` for lists and overviews, `[site] / [section] / [record]`
    for record create/detail, `Konto / [page]` for account pages and
    `System / [section] / [record]` for administration. Ancestors are real
    buttons — the site name returns to the site overview, the section returns to
    its list (clearing the record selection) — and the current item carries
    `aria-current="page"`. Group roots without a destination (`Konto`, `System`)
    are plain labels. On phones only the current item shows (ancestors and
    separators appear from sm up), so the title never truncates into a stub next
    to the trailing controls.
  - Right: the notification bell (unread count badge; opens the inbox), the
    account button (monogram + name on ≥ sm, monogram only below sm; opens
    **Mein Profil**) and the sign-out icon button (`Abmelden`, pending label
    “Abmeldung läuft …”, disabled while signing out). No page actions live in
    the global header.
- **Mobile (below md, 48rem):** the rail collapses into a drawer with the same
  grouped navigation, filter-free and full-height, mirroring the rail width;
  the top bar keeps the menu trigger, the current breadcrumb item, the
  notification bell, account button and sign-out control.
- **Site overview:** one contained static atmosphere cover (domain chip, display
  title) carrying the public-site link as its one Signal primary action at the
  top right, placed on a solid `--bg` plate so the control never sits directly
  on scenery; then the traffic dashboard first: the section
  header, four base-layer stats (30-day total with period trend, last 7 days
  share, today, peak day), a fixed-height monochrome 30-day bar chart with the
  peak day in the strong ink step, and a top-pages list capped at five routes
  plus one aggregated “Weitere Seiten” bucket (rank, readable page name, route
  path, proportional bar, count). Below it sits the quieter two-column directory
  grouped by the same six workflow groups with compact label + description rows
  and instant full-row inversion hover. The overview is the single index of a
  site; no second navigation list exists.
- **Traffic data:** the public sites send one first-party route-id beacon per
  resolved navigation (no cookie, identifier or referrer); unknown routes fall
  back to `other`. Each site's route allowlist is resolved lazily on the first
  request from the generated route tree, so importing the route module does not
  read the still-uninitialised tree during the module cycle. The summary
  zero-fills the 30-day window, compares the previous 30 days, and folds routes
  beyond the top five into one remainder row so the overview never grows
  without bound.
- **Record workspaces:** opening or creating a record replaces the list inside
  the same section route with a `RecordHeader` — the kicker row carries the
  destination-named back control on its trailing edge (“Zurück zu «Aktuelles»”,
  “Zurück zu «Konten»”) so the actual record title (or “Neuer Eintrag”) starts
  directly below without an extra row pushing it down; an optional aside (status,
  public-site state) sits at the title's end. The header registers the record
  label in the top-bar breadcrumb; nested related collections pass
  `breadcrumb={false}` so the parent record stays in the trail, and their own
  back control returns to the related list. The create action lives only in the
  list header; record actions live in the form rail. Lists remain reachable
  through Back, the breadcrumb section crumb and the section navigation; a
  missing/deleted record offers the same named return action.
- **Administration vs site scope:** account administration, delivery history
  and audit are cross-site and administrator-only; every other screen is scoped
  to the selected site and enforced server-side (`mayManage`).

## 3. Common flows & actions

### Sign-in

Atmosphere scenery beside a solid form panel. The title and description explain
what the workspace is and that access is assigned by administration. Username
and password fields use German Base UI validation (no browser-language native
messages), the submit button reads “Anmeldung läuft …” while pending and
disables, and failures surface in a reserved error callout below the button.
The form height is identical before and after the longest failure message at
320/390/1440px (measured 100.4px callout inside a 112px/7rem slot).

### Browse & manage a collection

Every collection list has one flow: search (page lists only; scoped/related
collections omit search), count-free hairline rows with the primary column,
image thumbnail when applicable, workflow fields and row affordances, plus a
load-more button for paginated reads. Clicking anywhere on a row (title, cell or
thumbnail) opens the record; the trailing “Öffnen” control stays as the
keyboard-focusable affordance with the same action. The list header holds the
single “Erstellen” Signal action when the collection is creatable. Loading uses a fixed
structure-preserving skeleton (`LoadingState`), empty states say what is
missing and how to start (`EmptyState`), errors say what happened and offer
“Erneut versuchen”, and a missing/deleted record detail shows a back-to-list
empty state. On narrow screens table rows stack so nothing overflows at 320px.

### Edit / create a record

1. `ContentForm` validates against the shared Zod schema, translates issues to
   German (`studioValidationMessage`) and distributes field errors into Base UI
   field slots via `Form errors`.
2. The record editor is a two-column grid (`Form`): field column left, 17rem
   sticky action rail right, separated by a 32px gutter and a vertical hairline;
   both columns start on the same top line. The rail holds the Signal action
   (Erstellen / Speichern) and Abbrechen, then optional side actions under the
   mono label `AKTIONEN`, then the danger action behind a danger rule, then the
   reserved feedback slot at the bottom. The feedback slot is always 8.5rem tall
   so the longest state (conflict + Reload) never moves the actions; keeping it
   at the bottom keeps the actions visually grouped and connected to the fields.
   Below `xl` the rail stacks under the fields with a top rule and the two
   primary buttons sit side by side from `sm` up.
3. Dirty navigation is guarded by both an in-app confirmation and
   `beforeunload`; the dialog is an AlertDialog with Cancel (secondary) and
   “Änderungen verwerfen” (danger), never Signal.
4. A successful save returns the record and timestamp, remounts the editor with
   saved values and shows “Änderungen gespeichert.”; a stale `updatedAt`
   returns a conflict outcome and offers reload instead of overwriting.
5. Workflow-specific side actions stay in the rail: publish/view on site,
   archive (confirmed, one-way, danger), reservation cancellation, campaign
   send/test, subscriber correction and unsubscribe. Destructive actions never
   use Signal and always confirm with consequence copy.

### Image & alt-text management

Studio treats editing content and its images as the main job:

- **Canonical alt text on the image asset.** V014 adds `assets.image.alt`
  (≤ 300 chars, default empty). One description travels with the image across
  content fields and the library. Public sites read `/image-meta?ids=…` (public
  endpoint returning visible image ids + alt only) in one bounded batch per
  page and fall back to the record title when an image has no alt yet.
- **Library (`Medien → Bilder`).** Page header with the one “Bild hochladen”
  Signal action; alt-text search (server-side, debounced); responsive grid of
  image tiles. Each tile has the preview, an inline alt-text field that saves
  on blur or Enter with a reserved status block (“Alt-Text gespeichert.”,
  “Alt-Text fehlt.” or the error), a public-visibility switch
  (`Öffentlich sichtbar`) and a danger delete action. Cards stretch to the row
  height so the delete footers align across the grid; the status block never
  shifts the row below.
- **Upload dialog.** A 48rem two-column media dialog: the left side is one
  drag-and-drop/click upload surface with a fixed 4:3 preview frame (placeholder
  icon + prompt before selection, contained image preview after), a bottom bar
  with file name, size and “Andere Datei wählen”, and a separate remove control;
  the right side holds the alt textarea, visibility switch and reserved error
  block. The frame keeps its height before and after selection, so the dialog
  never jumps; the alt text travels in the upload request. Library uploads
  default private, content-form uploads are public immediately with a hint.
  Document upload uses the same upload surface in its compact file-row variant
  inside a 32rem dialog (file, slug, visibility, reserved error block).
- **Content forms.** `ImageField` shows the current preview, “Bild ändern” /
  “Bild auswählen” (library picker), “Neues Bild hochladen”, an inline alt-text
  editor for the chosen asset (saves on blur/Enter, updates every list via cache
  invalidation) and the hint that content uploads are public. Uploading a new
  image from an existing content entry attaches and saves that entry
  immediately instead of waiting for a separate Save click; new entries keep
  the selected image locally until creation. The picker
  dialog searches by alt text server-side, shows each image’s alt text (or
  “Alt-Text fehlt”), supports infinite scroll plus a keyboard button, and
  offers “Keine Auswahl” for nullable fields. `/image-meta` failure degrades to
  title fallback rather than breaking a public page.
- **Gallery images** (`article_image`, `story_image`, `showcase_image`) keep
  their per-entry alt text in the existing `description` field (labelled
  “Alt-Text” in Studio); those records hide the canonical asset alt editor so
  there is only one alt field per usage. Their public renderers already use
  that description as alt and do not print it as a caption.

### Date & time picker

`DateField` is one control for date or date + time: the trigger shows the full
value, and the popover holds a dense 36px calendar grid (no cell lattice, 16px
popover padding, 36px month/year selects and nav buttons, compact weekday row,
six fixed weeks) plus, when `includeTime` is set, a time row inside the same
overlay (`UHRZEIT` input + `Fertig`) whose input and footer actions stay 44px.
Outside days use `--fg-muted` at full opacity so adjacent-month dates stay
readable. A date-only pick closes on selection; a nullable date offers
`Datum entfernen`. Choosing a day applies the drafted time so date and time
never drift apart; the time draft re-syncs from the value whenever the popover
closes; there is no second time field beside the date.

### File uploads

`UploadField` is the only upload surface: click, keyboard or drag-and-drop, a
fixed image preview frame or compact file row, file name + size, an explicit
replace hint and a separate remove control. It is used by the image upload
dialog (48rem, preview beside alt/visibility fields) and the document upload
dialog (32rem, compact row above slug/visibility).

### Newsletter (Zelglihof)

Subscribers are read-only records with a separate change-email panel (email
correction with conflict/unchanged/sent states) and unsubscribe/re-send
confirmation actions. Campaigns are editable drafts with Markdown body/preview;
Send is a secondary action that opens a confirmation reading the saved draft
version (stale draft refuses without queueing) and Test sends the saved draft
once to the signed-in account address. Once queued, a campaign is read-only and
not deletable.

The newsletter workflow is verified for an audience span, not only single
records:

- Platform integration tests drive an audience span of **150 addresses**
  through request → confirmation → pending/active/unsubscribed states → two
  campaigns (crossing the 100-recipient batch cursor) → per-recipient
  unsubscribe tokens and one-click unsubscription from delivered mail. This
  proves each active address gets exactly one mail per campaign with its own
  `List-Unsubscribe` URL and that pending, unsubscribed and departed addresses
  receive nothing.
- Existing platform/web suites cover the 205-recipient batch cursor, the exact
  500-recipient boundary and refusal above it, pending/active/unsubscribed
  filtering, concurrent send locking, confirmation expiry/replay and address
  correction conflicts. Remaining gaps are listed in §8.

### Accounts, roles & notification preferences

**Roles.** Identity stores permission strings; Studio owns the role catalog in
`src/model/permissions.ts` and presents each permission as a named role with
what it grants:

- **Administrator** (`studio.admin`) — manages all sites, accounts, delivery
  history, audit and every notification.
- **Redaktion \<site\>** (`<site>.manage`) — manages content, media, inquiries,
  reservations, newsletter and traffic for that one site.

The account workspace shows details + active switch, role switches (optimistic
with rollback on failure and server error feedback), notification preferences for
every event granted by those roles, password reset, and the delete danger zone.
Administrators cannot disable/delete themselves or remove their own
administrator role; revoked roles stop both inbox visibility and email delivery.

**Notifications are account-bound.** `@oliumbi/contracts/notifications.ts`
defines the event catalog (`zelglihof.inquiry`, `zelglihof.reservation`,
`unclet.inquiry`, `jublawoma.donation`). `studio.account_notification` stores
explicit per-event channel choices (`in_app`, `email`); absence means both
channels on. `studio.notification` is the per-account inbox row (site, event,
entity, entity_id, title, body, created_at, read_at). The
`studio.notification_recipient` view resolves enabled accounts with
`studio.admin` or `<event site>.manage` — one row per account/site — and lets
site services read recipients without direct access to `identity.account`. The
frozen V017 schema still contains legacy NOLOGIN site roles and RLS policies,
but they are not the runtime isolation boundary (the runtime role is DML-only
across schemas with `studio` membership); application authorization and tests
enforce site scoping, and schema cleanup retires the legacy roles/RLS. The
`oliumbi` static role has no notification access.

Each public submission service resolves recipients and dispatches inside the
same transaction as the submission. `dispatchNotification` bounds the inbox
title (240 characters) and body (4000 characters) before inserting — a long
legal item or product name is truncated with an ellipsis instead of failing the
CHECK and rolling back the customer's submission — and logs a rate-limited
warning when no enabled account is eligible for an event:

- Zelglihof inquiry/reservation, Uncle-T inquiry and Jublawoma donation
  commitment insert inbox rows for recipients with the inbox channel enabled and
  queue one email per recipient with the email channel enabled; customer
  confirmations (where they exist) still go to the customer address with the
  site inbox as Reply-To. The old fixed `*_REQUESTS_EMAIL` mailbox is no longer
  the team notification recipient.
- `ZELGLIHOF_NOTIFICATION_*`, `UNCLET_NOTIFICATION_*` and
  `JUBLAWOMA_NOTIFICATION_*` copy lives in the message catalog and email
  templates; transactional mail keeps the shared `root@oliumbi.ch` sender
  (`MESSAGING_SENDER_EMAIL`), while all Zelglihof subscriber-facing mail uses
  `newsletter@zelglihof-maegenwil.ch` through the separate
  `zelglihof-newsletter` mailbox (D40).

**Profile → Benachrichtigungen** lets the signed-in account (or an
administrator editing another account) toggle “Im Studio” and “Per E-Mail” per
available event. Toggles update optimistically, save via an upsert and roll back
on failure; a reserved feedback block announces success or error. Changing roles
invalidates the preferences query so events appear/disappear immediately.

**Inbox.** The bell in the top bar polls every 60s, on window focus and after
actions, shows a neutral unread count and opens `area=notifications`. The inbox
lists the account’s notifications for sites it can still manage — the visible
site filter runs in SQL before the 100-row limit — and opening a row marks it
read and deep-links to the record (`zelglihof.inquiry`,
`zelglihof.product_reservation`, `unclet.inquiry`,
`jublawoma.donation_commitment`). “Alle als gelesen markieren” marks only the
account’s unread rows in visible sites read. Everything has loading/empty/error/
retry states and focus returns to the content area on route change. Inbox rows
age out after 180 days in platform retention (previously host housekeeping);
the latest 100 visible rows are shown without paging.

## 4. Stable-space contract

**Content never shifts over time.** This is a contract, not a best effort:

| Surface | Reserved space | Longest state verified |
| --- | --- | --- |
| Login failure | Explicit `min-h-[7rem]` (112px) slot around the error Alert | Error copy wraps to 100.4px at 320/390/1440; inputs, heading, submit and form height have 0px movement. |
| Form fields | `FieldMessage` places the hint directly under the control and reserves the `.field-error` line (`min-h-5` = 20px) below it; search fields omit the slot | Inline alt-text save status, password policy, required/email bounds. |
| Form-level Alerts | `Alert` reserves `min-h-15` (60px) even while empty; callers with wrapped/action feedback add a measured slot (content rail 8.5rem at the bottom of the action rail, login 7rem) | Error + retry, save confirmation, conflict + reload. |
| Inline feedback | `InlineFeedback` reserves one line (20px), two lines (`block`, 32px) or three lines (`tall`, 48px) with the glyph rendered only when text exists; used in panel forms, alt-text editors, image cards, confirm dialogs and upload dialogs | Profile save error (0px shift at 320/390/1440), confirm delete error (0px shift at 320/390/1440), upload dialog error (0px shift with fixed preview frame) |
| Focused records | Loading/error/missing workspace states replace only the body below the `RecordHeader`; the header geometry stays fixed | Record load, retry, missing record. |
| Lists | `LoadingState` uses fixed-height skeleton rows; search/filter and empty/error feedback replace the list branch or appear after the list; mutation errors never sit in a permanently reserved page row | Search results/no results, refetch errors. |
| Switches & inline status | The switch target stays 44×44 while the visible track/thumb (36×20, 14px thumb) only translate the thumb; label/description rows keep a 44px floor; status lines keep their height while empty | Notification preference toggles, visibility switches, alt-text status. |

Practical rules: measure the region in its default, invalid and longest-content
states at 320, 390 and 1440px; if anything moves, either reserve more or shorten
the state. Reserved space is invisible while empty — no empty bordered boxes or
permanent “No errors.” placeholders. Reduced motion removes the small reveal
animations without changing layout.

## 5. Base UI adoption & stack fit

Studio keeps **Base UI** (`@base-ui/react` 1.9) as the primitive layer and adds
only leaf wrappers in `components/ui/`. Current inventory:

| Primitive | Where it is used |
| --- | --- |
| `Button` | `Button`, `IconButton` (with tooltip) |
| `Form` | All workspace forms (validation integration, pending state) |
| `Field`, `Fieldset` | `FieldRoot`/`FieldLabel`/`FieldControl`/`Field.Error`, `TextField`, `FormFields`; German validation via `createFieldValidate` and cross-field `validate` (password policy/matching) |
| `Input`/file | `FieldControl`, `FieldInput`, `UploadField` (click, keyboard, drag-and-drop), upload dialogs |
| `Switch` | Binary content settings (`ToggleField`), account active, role grants, notification channels, image/document visibility |
| `NumberField` | `NumberField` leaf with 44px minus/plus steppers and nullable support |
| `Checkbox` | Leaf retained for future multi-select lists (no current screen uses single-checkbox semantics; roles/settings are switches) |
| `Select` | `SelectRoot`/`SelectTrigger`/`SelectValue`/`SelectPanel`/`SelectItem` (status fields) |
| `Dialog`, `AlertDialog` | Image picker, upload dialogs, destructive/delete/discard confirmations |
| `Drawer` | Mobile navigation |
| `Menu` + RadioGroup/RadioItem | Site switcher (only remaining menu) |
| `Popover` + calendar | Unified date / date + time picker |
| `Toolbar` | Markdown editor toolbar (roving focus, `preserveFocus`, 44px buttons) |
| `Tooltip` + Provider | Icon buttons, Markdown toolbar commands, notification bell |
| `Collapsible` | Markdown syntax help |
| `Toggle` | Filter chips (`FilterChip`) |

**Stack assessment.** Base UI fits Studio and remains the interaction primitive
layer; no stack replacement is needed. The only friction encountered was
browser-native constraint validation: Chromium renders `validationMessage` in
the browser UI language, which mixed English into the German chrome and made
messages depend on the user's browser. That was solved at the leaf layer by
stripping native constraint attributes and validating through Base UI's
`Field.Root validate` with German messages (including cross-field rules such as
password confirmation). Tooltip triggers composing Base UI Button/Toolbar
buttons required a small render-prop wrapper because the trigger state types
differ (`TooltipTriggerState` vs `ButtonState`); it is local to the leaves and
does not motivate changing primitives.

## 6. Design pass checks & evidence

Current split verification baseline lives in `../documentation/assumptions.md`
and `../../standards/verification.md`: web 152 tests and platform 388 tests /
0 skipped (PostgreSQL integration suites) at the 2027-01-01 production release,
plus workspace browser/Mailpit smoke and production acceptance. The detailed
bullets below include the original Studio design-pass evidence and the current
split equivalents.

- TypeScript: `pnpm typecheck` passes all packages/sites/tests.
- Web tests: 152 passing (role catalog, notification event mapping, password
  validation, image alt fallback/batch/failure handling, navigation deep links,
  lazy analytics allowlist and route-id collection, visible-site filtering and
  invalid date/time drafts).
- Platform PostgreSQL integration suites (388 tests / 0 skipped current):
  notification recipient expansion, channel preferences, dispatch, grants,
  max-length bounding, zero-recipient logging, the 150-subscriber newsletter
  audience lifecycle, zero-filled/capped traffic summary, max-length legal
  item/product names and inquiry/reservation/donation notification flows.
- Platform asset tests: alt update, search, public metadata deduplication,
  authorization, variants/storage and usage/delete guards.
- Playwright (headless Chromium, local stack with PostgreSQL + identity +
  assets + Studio): login copy and 0px layout shift at 320/390/1440; axe
  WCAG 2.0/2.1/2.2 A/AA **0 violations** on login, site overview, audit,
  accounts, images library, article create, notifications, profile, messages
  and account editor; audit row cells share identical x positions across rows
  (288 / 464 / trailing 1296) on desktop and a two-row meta/content grid on
  mobile; picker/upload dialogs align title, body input, close and footer
  buttons to the same 24px inset; image upload with alt → inline alt edit →
  visibility toggle → server search/no-results → content form picker → inline
  alt editor → discard guard; notification inbox badge → open → deep link to
  inquiry detail → read_at persisted; account create with German required and
  password-policy validation → role grant → notification events appear → delete;
  confirm, upload and panel-form errors move nothing at 320/390/1440; the
  switch keeps a 44×44 target around a 36×20 track and 14×14 thumb with the
  focus ring on the track; 0px horizontal overflow at 320/390/768/1440.
- Navigation & breadcrumb pass: the top-bar trail renders the full hierarchy
  with clickable ancestors (`Zelglihof / Aktuelles / Neuer Eintrag`,
  `System / Konten / admin`, `System / Versandverlauf / Neue Spenden-Zusage`);
  clicking the section crumb returns to the list with record state cleared,
  clicking the site returns to the overview, and on phones only the current item
  shows while ancestors and separators appear from sm up; record back controls
  name their destination (`Zurück zu «Aktuelles»`, `Zurück zu «Konten»`) and sit
  on the kicker row; the account button (Mein Profil) and sign-out icon sit
  next to the notification bell and sign-out returns to the login form; the
  active rail row scrolls into view instead of clipping under the fold. 0px
  overflow at 320/390 on the top bar.
- Overlay, picker, upload and editor-grid pass: floating overlays use the
  darker `--surface-overlay` (measured oklch lightness 0.215 ≈ `#1a1918` on
  confirm dialogs, menus, selects and popovers); site-switcher trigger and menu
  both 255px wide at x=0 (no offset), status select trigger and popup both 816px
  wide at x=288 opening below the trigger; date picker popover 286×322
  (date-only) and 286×391 (date + time) with 36px day cells and 36px header,
  44px time input/footer actions and the date + time row in the same popover;
  image
  upload dialog 768×538 with a 369×283 fixed preview frame that does not change
  height when a file is chosen; record editor header 117px tall with the back
  control on the kicker row, fields column 288–1104 and sticky rail 1136–1408
  both starting at y=246; mobile create view has 0px overflow with the 4×2
  toolbar grid and current-item-only breadcrumb.
- Overview, traffic & hover pass: the analytics beacon records real route ids
  (`/` and `/latest/` verified end to end after resolving each site's route
  allowlist lazily on the first request; unknown routes still collapse to
  `other`), the summary zero-fills the 30-day window and compares the previous
  period; the overview places the traffic dashboard above the directory with
  four base-layer stats (30-day total + trend, 7-day share, today, peak),
  a fixed-height monochrome 30-day bar chart (peak in the strong ink step) and
  a top-pages list capped at five routes plus one `Weitere Seiten` bucket;
  the public-site link is the cover's one Signal primary action at the top
  right on a solid ink plate; the directory is a compact two-column grouped
  index. Hoverable list rows, desktop table rows and directory links keep
  content on the page edge while their hover fill bleeds into the gutter with
  12–16px padding (account row 272–1424 with avatar at 288; table hover surface
  272–1424 with text at 288 while table and rules stay 288–1408; directory
  hover 276–840 with label at 288 and hairline wrapper 288–828) while frame
  and separator rules stay on the page grid; 0px overflow at 320/390/768/1440
  and 0 axe violations on the overview, including the empty state.

## 7. `oliumbi.ch` root page

The root site is the English family front door in the same language (design ADR
0017/0018): dark default with a persisted light switch, Geist + Geist Mono +
Newsreader, one contained atmosphere cover, editorial root statement and facts,
and a numbered destination index now carrying a short description for each
destination (Jublawoma, Uncle T, Zelglihof Mägenwil, Studio, design.oliumbi,
GitHub). The index rows use the module-index idiom (number, display title,
description, mono domain, arrow; instant full-row inversion; external new-tab
hint). Root metadata includes canonical and `og:url` for `https://oliumbi.ch/`.

## 8. Known gaps & next changes

- **Permissions** are still two role tiers (administrator and per-site editor),
  not per-action capabilities (publish vs media vs private inboxes). The role
  catalog and server check are the single place to extend if a site owner needs
  narrower roles; notification events already scope by site role.
- **Notification events** cover the four current public submission flows.
  Newsletter signups, review moderation and message delivery failures are not
  events yet; adding one means extending the contract catalog, Studio event
  definitions and the site service dispatch together.
- **Inbox** keeps the latest 100 visible rows per account without paging; older
  rows age out after 180 days in housekeeping.
- **Gallery alt text** lives per gallery entry, while single-image fields use
  the canonical asset alt. Asset deletion checks usage and lists references;
  content and document-slot foreign keys use `ON DELETE RESTRICT`.
- **Newsletter delivery** is tested through queued mail and database state for
  150+ users; real-provider SMTP delivery from both mailboxes was verified on
  production via forms and Studio on 2027-01-01, while high-volume fan-out
  pacing, bounce suppression and explicit retry rules for uncertain sends
  remain later work (open work). Queued campaigns show aggregate delivery
  counts and the failed-recipient list from the messaging correlation summary.
- **Oliumbi.ch** remains a one-page root index; real personal content
  (portfolio/CV/projects/legal pages) is later work.

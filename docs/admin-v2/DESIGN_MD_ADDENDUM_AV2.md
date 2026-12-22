# Design MD addendum — Admin V2 (AV2-1B / AV2-1C / AV2-2)

**Status:** owner-approved direction 2026-12-18; to be merged into the authoritative `docs/QRAIVY_DESIGN_SYSTEM.md` (branch `preview/studio-app-e1`) as the next version entry. The authoritative file is not on this branch, and its worktree currently has unrelated uncommitted edits, so this addendum carries the decisions in the meantime.

## 1. Admin V2 navigation (supersedes the NAV-01 Rev2 eight-module list for the business Admin)

- Row ①: **Start · Seiten · Marketing · Kunden · Analytics | Menü** (EN Home · Pages · Marketing · Customers · Analytics | Menu). The Rev2 look is unchanged: 56 px, `#101012`, active `#171719` fill with a 1 px `#FF5B2A` border, 44 px hit areas.
- Wallet, Loyalty, Offers (Deals) and Campaigns & Push are not primary items. They are reached through the **Marketing** hub and **Menu → Marketing**. (Push and Campaigns were two modules until AV2-4C; see §AV2-4C below.)
- **Menu:** a full-width panel below Row ① (desktop, from 1024 px). Below that it is a drawer, one column. Groups:
  - Main areas (plus "QRAIVY setup" while setup is incomplete);
  - Marketing;
  - Tools (QR tools, AI Print Designer, Academy);
  - Account (Settings, Billing & Plans, Language, Support).
- **Unreleased modules** (Communications, AI Marketing, Integrations, Multi-location) are **not shown** to customers until they are ready.
- **Phone bottom bar (< 768 px):** Start · Seiten · Marketing · Kunden · Mehr. Analytics and everything else are under "Mehr". It is safe-area aware.
- **Customer labels:** "Angebote / Offers" (module still Deals internally), "Kampagnen & Push / Campaigns & Push" (since AV2-4C; the Marketing hub keeps its "Push-Nachrichten" card, which opens the same page in Push mode).
- **Content width** 1180 px. The Admin is **dark only** for now; no Appearance control is shown until a light Admin exists.
- The Studio V3 GlobalNav (NAV-A) is unchanged by this addendum; aligning it is a separate, approved-later step.

## 2. Home

- Three questions:
  1. What is happening (KPIs with real sources only: Customers, Page views, QR scans);
  2. Up next (newest page, prominent);
  3. What would you like to do (4 actions).
- After those come Your pages.
- No Activity feed and no Wallet / Engagement numbers until a reliable source exists.

## 3. Narrow exception: green for guided setup (AV2-1C)

**Green = QRAIVY guides me.** Orange = I choose and operate QRAIVY.

- Tokens:
  - `--qr-guide: #22c55e` (the QDS success colour);
  - `--qr-guide-hover: #16a34a`;
  - tint `rgba(34,197,94,.09)`;
  - line `rgba(34,197,94,.45)`.
  - Text on green is near-black `#0a0a0a`: contrast 8.69:1, hover 6.01:1.
- **Allowed only for:**
  - guided setup buttons;
  - "Continue setup";
  - setup success messages;
  - setup completion / check states.
- **Not allowed for** ordinary module buttons, navigation, links, save / create / send actions. Those stay orange (`#ff5a1f` / hover `#ff7a45`; active navigation `#FF5B2A`).
- Completed setup features show "✓ Ready / Bereit" with a neutral **Manage / Verwalten** button, never the green action.
- Completion is never colour-only: there is always a check icon plus text.

## 4. Guided setup rules

- **Starts after the first page:** the guided setup begins only once the customer has a real first page. Onboarding, template selection and Studio V3 are unchanged.
- **Order and completion:**
  - the customer chooses the order;
  - each card opens the existing module setup;
  - completion comes only from real records;
  - "Status not tracked yet" appears where no reliable source exists (Wallet, Campaigns).
- **Returning customer:** Home shows "Ihre QRAIVY-Einrichtung · {n} von 6 Schritten abgeschlossen" with green "Einrichtung fortsetzen →" and a quiet "Später".
  - "Später" shrinks the card to one line on Home; it never removes setup.
  - Setup can also be resumed from Menu → Main areas → QRAIVY setup, and is not an Account setting.
- **One setup journey:** this replaces the earlier AV2-1B setup checklist.

## AV2-2.1: read-only data sources and acceptance preview (owner-approved 2026-12-18)

- **Read-only guard.** All Admin V2 requests go through `guardedFetch` (`js/admin-v2/data.js`).
  - Only `GET` is allowed, and only to these endpoints:

    | Base | Endpoint |
    |---|---|
    | API | `/dashboard` |
    | API | `/deals` |
    | API | `/lp/stamp/settings/:slug` |
    | API | `/api/lp/:slug` |
    | Push | `/lp/push/:slug/history` |

  - Everything else is refused in the browser before it is sent.
  - Existing production modules are not affected.
- **Loyalty.** Read from the owner-only, read-only `GET /lp/stamp/settings/:slug` (`StampSettings.enabled`), never from `GET /loyalty/programs`. That endpoint creates stamp tokens (LOYALTY-READ-01, open).
- **Wallet: temporary completion rule.** A saved Wallet banner (`sections.walletHero.url`, read with the owner-only `GET /api/lp/:slug`) means "Wallet configured ✓". Without a banner, Wallet shows "Status wird noch nicht erfasst" / "Status not tracked yet". It never shows "not configured" and never counts. Replace this rule once Wallet Studio is properly integrated.
- **Campaigns.** Not tracked; it uses the same records as Push. No schema change in AV2.
- **Setup counter.** Only `true` counts. Unknown is neither progress nor failure.
- **View / Ansehen.** Opens the existing in-app preview (`smart-qr-detail.html`), never the public page. No public page-view analytics come from Admin V2.
- **Acceptance banner.** "Abnahme-Vorschau · nur lesend" / "Acceptance preview · read only".
  - Shown on `admin-preview.qraivy.com`, or with `?av2acceptance=1`.
  - Neutral grey, below the top bar: informational, not an action, so neither orange nor green.

## AV2-4C: one Campaigns & Push page (owner-requested 2026-12-22)

Supersedes the separate Push and Campaigns entries in §1.

- **One page, one entry.** `campaigns.html`, titled "Kampagnen & Push" / "Campaigns & Push", replaces the old Campaigns screen inside `dashboard.html` and the separate Push entry.
  - Menu → Marketing: Angebote · Treueprogramm · Wallet · Kampagnen & Push.
  - The two Marketing hub cards stay: "Push-Nachrichten" opens the page in Push mode (`#push`), "Kampagnen" in Campaign mode.
- **Navigation.** The shared Admin V2 bar with **Marketing** current. The breadcrumb reads "Marketing › Kampagnen & Push", and the old Admin sidebar is not shown.
- **Layout.**
  - Desktop (from 1024 px): a 1180 px content width, with a form column plus a 380 px side column (phone preview, recipient check, history). The side column is sticky.
  - Below 1024 px it is one column. All targets are at least 44 px.
  - The steps are numbered: 1 Page & recipients, 2 Kind of message, 3 Message.
- **Colour.** Orange is used only for the primary action ("Check recipients" → "Simulate sending") and the selected state.
  - Notices, the simulated badge and history are neutral grey.
  - No green: green stays reserved for guided setup (§3).
- **Preview behaviour (acceptance previews only).**
  - Sending is a dry run: the server counts recipients, excludes e-mail sign-ups that have unsubscribed, and returns "Nothing was sent". The screen shows "Simulated: N recipients would have been reached. Nothing was sent."
  - "Create text suggestion" returns fixed sample text, marked "Preview: fixed sample text, no AI".
  - The exact number of recipients is always shown before the send step.
- **Routing.**
  - The old `dashboard.html?section=campaigns|subscribers` addresses and sidebar links open the new page on the two preview hosts.
  - On admin-preview, the page is the isolated deals-preview copy (the same pattern as Loyalty and Wallet).
  - Production keeps its existing screens until a separate release decision.

## AV2-4C-SETUP-01: Setup states and the preview account panel (owner-approved 2026-12-22)

- **Three different messages instead of one "Create first page":**
  - "Sign-in not confirmed": the server answered without plan information, or with 401/403. Action: "Sign out and sign in again".
  - "Data not reachable": the request failed. Action: "Try again".
  - "No pages yet": only when the sign-in is confirmed and the account really has no pages.
- **Account and data panel (preview sites only).**
  - It shows the signed-in e-mail, the QRAIVY data line (read only) and a separate preview-server line (test pages, or "not enabled for the preview server").
  - It is neutral grey: information, not progress, so neither green nor orange.
  - Preview test data is never counted towards setup and never mixed with real data.
  - It sits at the top while there is nothing to set up, and at the end of Setup once pages exist.
- **No production onboarding from a preview.**
  - On admin-preview and deals-preview, every Admin V2 "Create page" link opens Setup with the notice "Creating pages is switched off in the preview".
  - On a confirmed empty account, the empty state links only to Home.
  - Production keeps the first-page step unchanged.

## AV2-4C-FINAL-01: closing items before deployment (owner-requested 2026-12-22)

- **Old onboarding closed on the previews.** On admin-preview and deals-preview, the old dashboard's `?launch=onboarding` address, the "Create New QR" sidebar link, the "Create New Smart QR" button, the empty-state button and the automatic first-visit start all open admin-preview Setup `#create-off` (same notice as AV2-4C-SETUP-01). Every other host, production included, is unchanged.
- **Campaign goal = text only.** Under the goal choice, a neutral notice (the page's existing `cp-note` style, linked to the goal choice with aria-describedby) says the goal changes only the suggested text; the message goes to everyone who signed up on the chosen page; customer groups are not selected yet. The goal tiles' short lines start with "Textidee / Text idea" so they do not read as a target group.
- **Channel recipients, not customers.** The summary total is "Kanal-Empfänger gesamt / Channel recipients in total", followed by a note that one person with e-mail and web push counts twice. The simulated result and session history say "Kanal-Empfänger / channel recipient(s)". The real send history (production records) keeps "{n} gesendet / {n} sent".
- **No stale summaries.** Every page change or message edit invalidates a running recipient check or simulated send; its result is discarded and an error-role message asks to check again (neutral copy, existing `cp-msg--err` style; no new colour).
- **Own preview addresses.** The page sends its dry run and sample-text requests only to the preview server's own `/preview/campaigns/...` addresses; production's send and generate addresses are refused on the preview server.

# LOGIN-04a — "Choose your page name" checkpoint (2026-11-26)

Branch `preview/homepage-hp2`, on top of LOGIN-03b (`7ec4cd8`). Not pushed, not deployed.

## Scope

- Bilingual page-name screen (`/onboarding/`, `/en/onboarding/`, formal German "Sie") from the approved Emergent reference `OnboardingPanel` (aec5d34), with the integrated showcase, mobile carousel, lightbox, fonts and official logo.
- Onboarding order: Registration → **Choose your page name** → Choose your template → Choose sections → Review and save draft → Studio V3.
- Page addresses stay server-generated (`POST /studio/drafts`, name + `-` + 6 random characters). The preview shows `qraivy.com/lp/<name>-••••••` and says the final address is assigned when the draft is saved. No availability check, no backend change.
- Requires a signed-in Clerk session with a verified email. Hosts without Clerk (www) show "not available".
- Name rules match the onboarding (`cleanName`) and the draft API (required, at most 80 characters).
- "Weiter" writes the existing user-scoped onboarding progress record (`sessionStorage`, `qraivy.onboarding.v1:<FNV-1a of the Clerk user id>`, `{ v: 2, step: 2, choice: "scratch", answers.name }`). Existing progress is never overwritten without an explicit choice (continue / start a new page / cancel).
- Only a completed registration continues to `/onboarding/`. Sign-in and signed-in visits to `/login/` or `/register/` are unchanged.
- Instagram / website import untouched (onboarding Step 1).
- No draft, no authenticated backend request, no billing / publishing / trial change, no template gallery change, no Studio editor change.

## Verification

### Automated (2026-11-26): 838/838 passed

- Hand-off unit tests against the real onboarding code and the backend `draftSlug`: 65/65.
- Onboarding page, Chrome: 91/91. Firefox small-height scrolling: 12/12.
  - Signed-out states use the real development instance. **Signed-in states use a mocked Clerk session** (no account, no email).
- Login / registration authentication, security, responsive (real development instance): 153/153.
- `clerkConfig` unit: 36/36. Login switch-link scrolling, Firefox: 32/32.
- Homepage: routes 43, navigation 130, pricing 32, mobile menu 56, layout 188.

### Manual, owner, real account: NOT YET CONFIRMED

- The owner approved LOGIN-04a after visual review. No real-account check of the page-name screen has been reported as performed, so none is recorded as passed:
  - signed-in page-name form, address preview, "Weiter" → saved state, existing-progress choice (DE/EN);
  - mouse-wheel scrolling at ≤ 700 px in Firefox with a real session;
  - completed invited registration landing on `/onboarding/`.

## Outstanding (LOGIN-04b and later, each needs separate approval)

1. E0 cookie verification.
2. Shared (unified) staging environment, E1–E4, so the homepage and the onboarding share one origin, tab storage and Clerk session.
3. Railway B1/B2 security checks for the onboarding's staging API.
4. Actual template-selection hand-off: connect "Weiter" (`onboardingUrlFor`) to the onboarding's template step.
5. Full end-to-end test: registration → page name → template → sections → review → Save Draft → Studio V3.
6. From LOGIN-03b, still pending: Google sign-in, invited registration, logout, image rights (15 images).

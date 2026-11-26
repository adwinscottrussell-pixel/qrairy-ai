# LOGIN-03b — Clerk authentication checkpoint (2026-11-26)

Branch `preview/homepage-hp2`, on top of LOGIN-03a (`d32b2f5`). Not pushed, not deployed.

## Scope

- Real Clerk sign-in / sign-up on the approved login design (`/login/`, `/register/`, `/en/login/`, `/en/register/`).
- Development instance `brief-swine-4133.clerk.accounts.dev` only, on `localhost` / `127.0.0.1`.
  - Every other host, including www.qraivy.com, loads no Clerk (fail closed).
  - Production keeps `login.html`.
- Methods: email + password (verification codes, password recovery) and Google. Registration is invite-only.
- No QRAIVY backend requests from the login pages.
- No automatic redirect after sign-in on test hosts: app pages still use the production key (LOGIN-04).

## Corrective fixes after the first manual test

1. **"Konto erstellen" / "Create an account" not reachable at laptop heights.**
   - Cause: Lenis captured the mouse wheel, so the login column could not scroll.
   - Fix: `data-lenis-prevent` on the login column.
2. **Password-recovery code screen.**
   - Clerk's heading (instruction and masked email address) was hidden on every step. It is now hidden on the first step only.
   - "Resend code" was styled as a full-size button. It is a small text link again.
   - Clerk's empty placeholder button showed as a blank box. It stays invisible again.
   - Clerk configuration and verification are unchanged.

## Verification

### Automated (2026-11-26)

- Unit 36/36.
- Authentication / security / responsive: 153/153 against the development instance.
- Switch-link reachability: Firefox 32/32 and Chrome 32/32 (DE/EN, 320–1920 px).
- Mocked reset-code flow (Firefox + Chrome, no real email):
  - Typed and pasted codes are submitted unchanged.
  - One reset email is requested per click.
- Homepage: routes 43, navigation 130, pricing 32, mobile menu 56, layout 188.

### Manual, owner, Firefox (2026-11-26): PASSED

- Password recovery: the emailed verification code is accepted and a new password can be set.
- Sign-in with the new password.
- The owner reported all eight manual checks passed.

### Pending verification

- Google sign-in.
- Invited registration (invitation link, names, email code).
- Logout.
- Railway B1/B2 (before any authenticated staging API request, LOGIN-04).
- Cookie check E0.
- Image rights: 15 showcase images, see `media/RIGHTS-CLEARANCE.md` (production blocker).

### Also open

- Privacy policy must list Clerk, including bot protection.
- Switching www to these pages is a separate decision.
- "Choose your page name" onboarding is LOGIN-04.

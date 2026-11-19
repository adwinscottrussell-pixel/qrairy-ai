# QRAIVY homepage (source)

React source of the www.qraivy.com marketing homepage. Not deployed directly: Vercel serves `frontend/public` only. A later step (HP4) builds this app and copies the prerendered output into `frontend/public`.

## Provenance
- Imported from `adwinscottrussell-pixel/homepage-design-reference` @ `74d5f621fad9c3cd079baaa5f1d76afc23214243` (Emergent export, owner-approved 2026-11-18), folder `frontend/`.
- HP2 clean-up, with no visual changes intended:
  - removed the Emergent script, PostHog tracking and session recording, the Emergent dev overlay, visual-edits and the health-check plugin
  - removed the unused IBM Plex Mono font
  - removed unreachable shadcn/ui components, test IDs and hooks
  - pruned unused npm dependencies
  - added `yarn.lock`

## Build
```bash
cd homepage
npx yarn@1.22.22 install --frozen-lockfile
npx yarn@1.22.22 build      # output: homepage/build (gitignored)
```

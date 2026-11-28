// J-1: the unified customer-journey staging host. Homepage, login, registration and "Choose your page name" are
// served there together with Studio V3 (under /studio), on ONE origin, so one Clerk session and the page-name
// hand-off (sessionStorage) reach the Studio. Exact hostname only; every other host keeps its existing behaviour
// (localhost: legacy targets; www: not enabled at all). Isolated staging, Clerk development instance.
export const JOURNEY_HOST = "qraivy-journey-staging.vercel.app";

export function isJourneyHost(hostname) {
  return String(hostname || "").toLowerCase() === JOURNEY_HOST;
}

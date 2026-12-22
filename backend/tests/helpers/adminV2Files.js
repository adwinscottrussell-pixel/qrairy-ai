// Admin V2 shared shell (AV2-2, tests/adminV2Shell.test.js): every path it adds.
// Purely additive: new pages under frontend/public/admin-v2/, their scripts and
// stylesheet, the docs addendum and the tests. No backend file or schema changes;
// the only existing pages that change are the Deals module (AV2-3) and the Loyalty setup wizard
// (AV2-4A, listed below).
// Older scope guards exclude exactly these paths.
const ADMINV2_FILES = [
  'frontend/public/css/admin-v2.css',
  'backend/tests/adminV2Shell.test.js',
  'backend/tests/helpers/adminV2Files.js',
  // AV2-3 (owner-approved 2026-12-21): the shared navigation stylesheet, and the Deals module under it
  // (deals.html: tests/academyPage.test.js applyAv23; deals-page.css: two layout rules, tests/dealsPage.test.js)
  'frontend/public/css/admin-v2-nav.css',
  'frontend/public/deals-page.css',
  'backend/tests/dealsPage.test.js',
  'backend/tests/adminNavShell.test.js',
  // AV2-4A (owner-approved 2026-12-21): the Loyalty page and its setup wizard under the shared navigation
  // (tests/loyaltyPage.test.js; dashboard.html: only the preview stop, helpers/loyaltyPort.js)
  'frontend/public/loyalty.html',
  'frontend/public/loyalty-page.css',
  'frontend/public/js/loyalty-page.js',
  'frontend/public/loyalty-setup.html',
  'backend/tests/loyaltyPage.test.js',
  'backend/tests/helpers/loyaltyPort.js',
  // AV2-4B (owner-approved 2026-12-21): Wallet Studio, preview isolation and shared navigation
  // (every edit: helpers/walletPort.js, checked by walletStudioPreview.test.js)
  'frontend/public/wallet-pass-studio.html',
  'backend/tests/walletStudioPreview.test.js',
  'backend/tests/helpers/walletPort.js',
  'backend/tests/walletStudioAuthHardening.test.js',
  'backend/tests/walletStudioEditingUX.test.js',
  'backend/tests/walletStudioHeroImage.test.js',
  'backend/tests/walletStudioPreviewRender.test.js',
  // AV2-4C-SAFETY-01: the preview campaign guard, its test and port helper (tests/helpers/campaignGuardPort.js;
  // existing pages change only by its one line, taken out by withoutCampaignGuard)
  ...require('./campaignGuardPort').GUARD_FILES,
  // AV2-4C-B: the Campaigns & Push page under the shared navigation (tests/campaignsPage.test.js)
  ...require('./campaignGuardPort').CAMPAIGNS_PAGE_FILES,
];
const ADMINV2_DIRS = ['frontend/public/admin-v2/', 'frontend/public/js/admin-v2/', 'docs/admin-v2/'];

// older scope guards adjusted to accept the additive Admin V2 files
const ADMINV2_TESTS = [
  'backend/tests/academyPage.test.js',
  'backend/tests/lpDeleteAuth.test.js',
  'backend/tests/lpStagingFrontend.test.js',
  'backend/tests/pushPageSubscriptions.test.js',
  'backend/tests/slugReservation.test.js',
  // the five Loyalty requests of the isolated preview (this branch only)
  'backend/tests/loyaltyStagingGate.test.js',
  // AV2-4A-SAFETY-02: the program list is read-only on the isolated preview (this branch only)
  'backend/src/controllers/loyaltyAdminController.js',
  'backend/tests/loyaltyStagingReadOnly.test.js',
  // AV2-4B: the two Wallet uploads of the isolated preview, in staging storage (this branch only)
  'backend/src/config/pageImageStorage.js',
  'backend/src/services/logoUploadService.js',
  'backend/src/services/stripUploadService.js',
  'backend/tests/walletStagingGate.test.js',
  // WALLET-E2E-01A: the readable Wallet notice of the isolated preview (this branch only;
  // index.js: exactly two lines in the staging block, proven by walletPreviewNotice.test.js)
  'backend/src/index.js',
  'backend/src/middleware/walletPreviewNotice.js',
  'backend/tests/walletPreviewNotice.test.js',
  // AV2-4C-A: Campaigns & Push isolation of the preview server (this branch only;
  // index.js: exactly one block, proven by walletPreviewNotice.test.js and campaignsStagingIsolation.test.js)
  ...require('./campaignsIsolationPort').CAMPAIGN_ISOLATION_FILES,
];

const isAdminV2File = (f) => ADMINV2_FILES.includes(f) || ADMINV2_TESTS.includes(f) || ADMINV2_DIRS.some((d) => f.startsWith(d));

const ADMINV2_EXCLUDES = ADMINV2_FILES.concat(ADMINV2_DIRS.map((d) => d.replace(/\/$/, ''))).map((f) => ':(exclude)' + f);

module.exports = { ADMINV2_FILES, ADMINV2_DIRS, ADMINV2_TESTS, isAdminV2File, ADMINV2_EXCLUDES };

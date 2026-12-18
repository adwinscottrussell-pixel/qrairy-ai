// Admin V2 shared shell (AV2-2, tests/adminV2Shell.test.js): every path it adds.
// Purely additive: new pages under frontend/public/admin-v2/, their scripts and
// stylesheet, the docs addendum and the tests. No existing page, script, backend
// file or schema changes. Older scope guards exclude exactly these paths.
const ADMINV2_FILES = [
  'frontend/public/css/admin-v2.css',
  'backend/tests/adminV2Shell.test.js',
  'backend/tests/helpers/adminV2Files.js',
];
const ADMINV2_DIRS = ['frontend/public/admin-v2/', 'frontend/public/js/admin-v2/', 'docs/admin-v2/'];

// older scope guards adjusted to accept the additive Admin V2 files
const ADMINV2_TESTS = [
  'backend/tests/academyPage.test.js',
  'backend/tests/lpDeleteAuth.test.js',
  'backend/tests/lpStagingFrontend.test.js',
  'backend/tests/pushPageSubscriptions.test.js',
  'backend/tests/slugReservation.test.js',
];

const isAdminV2File = (f) => ADMINV2_FILES.includes(f) || ADMINV2_TESTS.includes(f) || ADMINV2_DIRS.some((d) => f.startsWith(d));

const ADMINV2_EXCLUDES = ADMINV2_FILES.concat(ADMINV2_DIRS.map((d) => d.replace(/\/$/, ''))).map((f) => ':(exclude)' + f);

module.exports = { ADMINV2_FILES, ADMINV2_DIRS, ADMINV2_TESTS, isAdminV2File, ADMINV2_EXCLUDES };

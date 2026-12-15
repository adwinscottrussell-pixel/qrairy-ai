// Production rollout Wave 1a (homepage only): every path it changes. Older
// scope guards exclude exactly these paths and keep checking everything else.
// The release replaces the homepage (index.html, en/index.html and its build
// under static/), adds favicon.svg, and updates pricing.html ("coming soon")
// and sitemap.xml. The homepage sources live under homepage/ (never served).
// login.html, the backend and the database are unchanged.
const WAVE1A_FRONTEND = [
  'frontend/public/index.html',
  'frontend/public/en/index.html',
  'frontend/public/favicon.svg',
  'frontend/public/pricing.html',
  'frontend/public/sitemap.xml',
];
const WAVE1A_DIRS = ['homepage/', 'frontend/public/static/'];

const WAVE1A_TESTS = [
  'backend/tests/helpers/wave1aFiles.js',
  // older tests adjusted to the intended Wave 1a release
  'backend/tests/academyPage.test.js',
  'backend/tests/dealsPreviewSafety.test.js',
  'backend/tests/lpDeleteAuth.test.js',
  'backend/tests/lpStagingFrontend.test.js',
  'backend/tests/pushPageSubscriptions.test.js',
  'backend/tests/slugReservation.test.js',
];

const isWave1aFile = (f) => WAVE1A_FRONTEND.includes(f) || WAVE1A_TESTS.includes(f) || WAVE1A_DIRS.some((d) => f.startsWith(d));

const WAVE1A_EXCLUDES = WAVE1A_FRONTEND.concat(WAVE1A_DIRS.map((d) => d.replace(/\/$/, ''))).map((f) => ':(exclude)' + f);

module.exports = { WAVE1A_FRONTEND, WAVE1A_DIRS, WAVE1A_TESTS, WAVE1A_EXCLUDES, isWave1aFile };

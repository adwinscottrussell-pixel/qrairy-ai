// AV2-4C-SAFETY-01: the only change to existing pages is one line, the preview campaign guard loaded
// first in <head>. Older scope guards compare those pages with earlier versions after taking out
// exactly that line (once; anywhere else, or twice, is an error). tests/previewCampaignGuard.test.js
const GUARD_TAG = '<script src="/js/preview-campaign-guard.js"></script>\n';
const GUARD_PAGES = ['frontend/public/dashboard.html', 'frontend/public/smart-qr-detail.html',
  'frontend/public/admin-v2/index.html', 'frontend/public/admin-v2/marketing.html', 'frontend/public/admin-v2/setup.html'];
const GUARD_FILES = ['frontend/public/js/preview-campaign-guard.js', 'backend/tests/previewCampaignGuard.test.js', 'backend/tests/helpers/campaignGuardPort.js',
  // older test adjusted to take the guard line out (lpVoiceGreetings F)
  'backend/tests/lpVoiceGreetings.test.js', 'backend/tests/lpStagingFrontend.test.js'];

function withoutCampaignGuard(src, label) {
  src = String(src).replace(/\r\n/g, '\n');
  const n = src.split(GUARD_TAG).length - 1;
  if (n !== 1) throw new Error((label || 'page') + ': preview campaign guard found ' + n + 'x');
  return src.replace(GUARD_TAG, '');
}
module.exports = { GUARD_TAG, GUARD_PAGES, GUARD_FILES, withoutCampaignGuard };

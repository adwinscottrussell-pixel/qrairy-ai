// AV2-4C-SAFETY-01: the only change to existing pages is two lines in <head>: the preview campaign guard,
// loaded first, and right after it the inline fail-safe (v2) that stops the page on the two preview hosts
// when the guard did not load or start. Older scope guards compare those pages with earlier versions after taking out
// exactly those two lines (once, together; anything else is an error). tests/previewCampaignGuard.test.js
const GUARD_TAG = '<script src="/js/preview-campaign-guard.js"></script>\n';
const FAILSAFE_PREFIX = '<script>/* AV2-4C-SAFETY-01 fail-safe:';
const GUARD_PAGES = ['frontend/public/dashboard.html', 'frontend/public/smart-qr-detail.html',
  'frontend/public/admin-v2/index.html', 'frontend/public/admin-v2/marketing.html', 'frontend/public/admin-v2/setup.html'];
const GUARD_FILES = ['frontend/public/js/preview-campaign-guard.js', 'backend/tests/previewCampaignGuard.test.js', 'backend/tests/helpers/campaignGuardPort.js',
  // older test adjusted to take the guard line out (lpVoiceGreetings F)
  'backend/tests/lpVoiceGreetings.test.js', 'backend/tests/lpStagingFrontend.test.js'];

function withoutCampaignGuard(src, label) {
  src = String(src).replace(/\r\n/g, '\n');
  const n = src.split(GUARD_TAG).length - 1;
  if (n !== 1) throw new Error((label || 'page') + ': preview campaign guard found ' + n + 'x');
  const i = src.indexOf(GUARD_TAG) + GUARD_TAG.length, j = src.indexOf('</script>\n', i);
  if (!src.startsWith(FAILSAFE_PREFIX, i) || j === -1 || src.split(FAILSAFE_PREFIX).length !== 2) throw new Error((label || 'page') + ': fail-safe not directly after the guard');
  return src.slice(0, i - GUARD_TAG.length) + src.slice(j + '</script>\n'.length);
}
// the fail-safe line of a page, as written there
function failSafeOf(src) {
  src = String(src).replace(/\r\n/g, '\n');
  const i = src.indexOf(FAILSAFE_PREFIX); return src.slice(i, src.indexOf('</script>\n', i) + '</script>'.length);
}
module.exports = { GUARD_TAG, FAILSAFE_PREFIX, GUARD_PAGES, GUARD_FILES, withoutCampaignGuard, failSafeOf };

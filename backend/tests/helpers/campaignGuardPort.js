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

// AV2-4C: dashboard.html also opens Campaigns & Push from its old Campaigns and Subscribers links on the two preview sites:
// exactly this block, right after the AV2-4A Loyalty stop (tests/campaignsPage.test.js). Taken out together with the guard.
const CAMPAIGNS_STOP = "<script>\n/* AV2-4C: on the two preview sites the old Campaigns and Subscribers screens open Campaigns & Push, the isolated\n   preview page (dry-run sending, no AI). The campaign guard above stays in force. Every other address: nothing. */\n(function () {\n  var to = { 'admin-preview.qraivy.com': 'https://deals-preview.qraivy.com/campaigns.html', 'deals-preview.qraivy.com': '/campaigns.html' }[location.hostname];\n  if (!to) return;\n  var sec = new URLSearchParams(location.search).get('section');\n  if (sec === 'campaigns' || sec === 'subscribers') { location.replace(to); return; }\n  document.addEventListener('click', function (e) {\n    var a = e.target && e.target.closest ? e.target.closest('#sb-campaigns, #bn-campaigns, a[href*=\"section=campaigns\"], a[href*=\"section=subscribers\"], [onclick*=\"showSection(\\'campaigns\\')\"], [onclick*=\"showSection(\\'subscribers\\')\"]') : null;\n    if (!a) return;\n    e.preventDefault(); e.stopImmediatePropagation();\n    location.assign(to);\n  }, true);\n})();\n</script>\n";
const CAMPAIGNS_STOP_MARK = '/* AV2-4C: on the two preview sites';
// AV2-4C-FINAL-01: right after it, the onboarding stop (old Create buttons and ?launch=onboarding open the Setup
// explanation on the two preview sites). Taken out together with the guard (tests/campaignsPage.test.js).
const ONBOARDING_STOP = "<script>\n/* AV2-4C-FINAL-01: on the two preview sites no old Create button or ?launch=onboarding address starts the onboarding,\n   which would create a real page in production. They open the Setup explanation instead. Every other address: nothing. */\n(function () {\n  var to = { 'admin-preview.qraivy.com': '/admin-v2/setup.html#create-off', 'deals-preview.qraivy.com': 'https://admin-preview.qraivy.com/admin-v2/setup.html#create-off' }[location.hostname];\n  if (!to) return;\n  if (new URLSearchParams(location.search).get('launch') === 'onboarding') { location.replace(to); return; }\n  // the onboarding script (loaded later) cannot install itself; its automatic start and every reopen go to Setup instead\n  var off = { init: function () {}, reopen: function () { location.assign(to); } };\n  try { Object.defineProperty(window, 'qrairyOnboarding', { configurable: false, get: function () { return off; }, set: function () {} }); } catch (e) {}\n  document.addEventListener('click', function (e) {\n    var a = e.target && e.target.closest ? e.target.closest('#sb-create-sqr, #btn-create-sqr, a[href*=\"launch=onboarding\"], [onclick*=\"launchOnboarding\"]') : null;\n    if (!a) return;\n    e.preventDefault(); e.stopImmediatePropagation();\n    location.assign(to);\n  }, true);\n})();\n</script>\n";
const ONBOARDING_STOP_MARK = '/* AV2-4C-FINAL-01: on the two preview sites';
// the new Campaigns & Push page (AV2-4C-B), identical on both branches
const CAMPAIGNS_PAGE_FILES = ['frontend/public/campaigns.html', 'frontend/public/campaigns-page.css', 'frontend/public/js/campaigns-page.js', 'backend/tests/campaignsPage.test.js'];

function withoutCampaignGuard(src, label) {
  src = String(src).replace(/\r\n/g, '\n');
  const n = src.split(GUARD_TAG).length - 1;
  if (n !== 1) throw new Error((label || 'page') + ': preview campaign guard found ' + n + 'x');
  const i = src.indexOf(GUARD_TAG) + GUARD_TAG.length, j = src.indexOf('</script>\n', i);
  if (!src.startsWith(FAILSAFE_PREFIX, i) || j === -1 || src.split(FAILSAFE_PREFIX).length !== 2) throw new Error((label || 'page') + ': fail-safe not directly after the guard');
  src = src.slice(0, i - GUARD_TAG.length) + src.slice(j + '</script>\n'.length);
  const m = src.split(CAMPAIGNS_STOP_MARK).length - 1;
  if (m) {
    if (m !== 1 || src.split(CAMPAIGNS_STOP).length !== 2) throw new Error((label || 'page') + ': AV2-4C Campaigns stop changed or repeated');
    src = src.replace(CAMPAIGNS_STOP, '');
  }
  const o = src.split(ONBOARDING_STOP_MARK).length - 1;
  if (o) {
    if (o !== 1 || src.split(ONBOARDING_STOP).length !== 2) throw new Error((label || 'page') + ': AV2-4C-FINAL-01 onboarding stop changed or repeated');
    src = src.replace(ONBOARDING_STOP, '');
  }
  return src;
}
// the fail-safe line of a page, as written there
function failSafeOf(src) {
  src = String(src).replace(/\r\n/g, '\n');
  const i = src.indexOf(FAILSAFE_PREFIX); return src.slice(i, src.indexOf('</script>\n', i) + '</script>'.length);
}
module.exports = { GUARD_TAG, FAILSAFE_PREFIX, GUARD_PAGES, GUARD_FILES, CAMPAIGNS_STOP, ONBOARDING_STOP, CAMPAIGNS_PAGE_FILES, withoutCampaignGuard, failSafeOf };

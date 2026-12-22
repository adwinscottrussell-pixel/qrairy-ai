// AV2-4C-A (preview server only): Campaigns & Push isolation. Every path it adds, and the one block
// it adds to index.js. Proven by tests/campaignsStagingIsolation.test.js; older scope guards accept
// exactly these.
const CAMPAIGN_ISOLATION_FILES = [
  'backend/src/services/previewCampaigns.js',
  'backend/src/controllers/previewCampaignController.js',
  'backend/src/routes/previewCampaignRoutes.js',
  'backend/tests/campaignsStagingIsolation.test.js',
  'backend/tests/helpers/campaignsIsolationPort.js',
  // its subscriber-read allowlist names the dry run's count (services/previewCampaigns.js)
  'backend/tests/subscriberDataAuth.test.js',
  // its scope check accepts exactly the files above (pushCampaignAuth.test.js too, but that file is already
  // listed as changed by the scanner work, tests/scannerAccess.test.js)
  'backend/tests/pushLocalization.test.js',
];
const MOUNT_BLOCK = "// AV2-4C-A: on the preview server, Campaigns send and generate are answered here\n"
  + "// first (dry run / sample text). Production never loads these files.\n"
  + "if (stagingPolicy.isStaging) app.use('/', require('./routes/previewCampaignRoutes'));\n\n";
module.exports = { CAMPAIGN_ISOLATION_FILES, MOUNT_BLOCK };

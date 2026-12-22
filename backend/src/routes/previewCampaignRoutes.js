// previewCampaignRoutes.js — AV2-4C-A / AV2-4C-FINAL-01. Mounted by index.js ONLY when APP_ENV=staging.
// Own addresses that production does not have (there they are a plain 404), so a simulated send or a
// sample text can never fall through to production's send or generate handler. On the preview server
// the staging gate refuses production's POST /lp/push/:slug and POST /loyalty/campaign/generate.
const express = require('express');
const { requireAuth } = require('../middleware/auth');
const { previewSend, previewGenerate } = require('../controllers/previewCampaignController');

const router = express.Router();
router.post('/preview/campaigns/:slug/dry-run', requireAuth, previewSend);
router.post('/preview/campaigns/sample-text', requireAuth, previewGenerate);

module.exports = router;

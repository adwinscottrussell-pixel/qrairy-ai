// previewCampaignRoutes.js — AV2-4C-A. Mounted by index.js ONLY when APP_ENV=staging,
// before every production router, so these answer first and production's send and
// generate handlers are never reached on the preview server.
const express = require('express');
const { requireAuth } = require('../middleware/auth');
const { previewSend, previewGenerate } = require('../controllers/previewCampaignController');

const router = express.Router();
router.post('/lp/push/:slug', requireAuth, previewSend);
router.post('/loyalty/campaign/generate', requireAuth, previewGenerate);

module.exports = router;

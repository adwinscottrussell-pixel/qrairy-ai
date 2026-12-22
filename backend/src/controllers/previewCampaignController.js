// previewCampaignController.js — AV2-4C-A, preview server only (see services/previewCampaigns.js).
// Never required in production. Requires no delivery service and no AI client.

const prisma = require('../utils/prismaClient');
const { recipientsForPage } = require('../services/webPushPages');
const P = require('../services/previewCampaigns');

const NOTHING_SENT = { en: 'Preview: nothing was sent.', de: 'Vorschau: Es wurde nichts gesendet.' };

async function ownedPage(slug, userId) {
  if (typeof userId !== 'string' || !userId || typeof slug !== 'string' || !slug) return null;
  const page = await prisma.landingPage.findUnique({ where: { slug }, select: { userId: true, businessName: true } });
  return page && page.userId && page.userId === userId ? page : null;
}

// POST /lp/push/:slug on the preview server: a dry run.
async function previewSend(req, res) {
  try {
    const page = await ownedPage(req.params.slug, req.userId);
    if (!page) return res.status(404).json({ error: 'Page not found.' });
    const v = P.validateMessage(req.body);
    if (v.error) return res.status(400).json(v);
    const c = await P.countRecipients(prisma, recipientsForPage, req.params.slug);
    const zero = { sent: 0, failed: 0 };
    return res.json({
      ok: true, preview: true, dryRun: true, sentAnything: false,
      notice: NOTHING_SENT,
      wouldReach: { wallet: c.wallet, email: c.email, webPush: c.webPush, total: c.wallet + c.email + c.webPush },
      excluded: { emailUnsubscribed: c.emailExcluded },
      // Same shape as production's per-channel report, with nothing sent.
      wallet: Object.assign({ attempted: 0 }, zero), email: Object.assign({ attempted: 0 }, zero), webPush: Object.assign({ attempted: 0 }, zero),
      message: { title: v.title, message: v.message, linkUrl: v.linkUrl },
    });
  } catch (e) {
    console.error('[preview campaigns] send:', e && e.message);
    return res.status(500).json({ error: 'The preview could not count recipients.' });
  }
}

// POST /loyalty/campaign/generate on the preview server: fixed sample text.
function previewGenerate(req, res) {
  const s = P.sampleText(req.body);
  return res.json({ ok: true, preview: true, aiUsed: false, title: s.title, body: s.body, cta: s.cta, lang: s.lang, type: s.type });
}

module.exports = { previewSend, previewGenerate, NOTHING_SENT };

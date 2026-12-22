// previewCampaigns.js — AV2-4C-A: Campaigns & Push on the isolated preview server.
//
// Loaded ONLY when APP_ENV=staging (index.js). Production never requires this
// file. It replaces the two Campaigns actions that would reach the outside:
//   send      -> a dry run. Same ownership and validation as production's
//                POST /lp/push/:slug; counts who WOULD receive it per channel
//                and answers "nothing was sent". It reads only. It writes
//                nothing (no Pass, PushCampaign or WebPushSubscription update)
//                and never loads apnsService, emailService or webPushService.
//   generate  -> a fixed bilingual sample text, marked as preview text. No AI
//                call, no AI key needed.
// The read routes (count, history, subscriber summary and detail) are the
// production handlers, reached through the staging gate's "campaigns" group.
//
// Recipient rules (same as production send, plus one correction):
//   Wallet    devices of the page's pass (serial "sqr-<slug>")
//   e-mail    subscribers of the page with consent; production does not yet
//             exclude unsubscribed rows (CAMPAIGN-EMAIL-01). The dry run
//             counts them OUT and reports how many were excluded.
//   web push  active page opt-ins of addresses not rejected, one per address
//             (webPushPages.recipientsForPage, as production).

const TITLE_MAX = 45;
const MESSAGE_MAX = 120;
// The three campaign types of the existing Campaigns screen (dashboard.html campSelectTrig).
const TYPES = ['boost', 'engage', 'reward'];

function validateMessage(body) {
  const b = body || {};
  const title = typeof b.title === 'string' ? b.title.trim() : '';
  const message = typeof b.message === 'string' ? b.message.trim() : '';
  const linkUrl = typeof b.linkUrl === 'string' ? b.linkUrl.trim() : '';
  if (!title || !message) return { error: 'title and message are required', code: 'preview_invalid' };
  if (title.length > TITLE_MAX) return { error: 'title is longer than ' + TITLE_MAX + ' characters', code: 'preview_invalid' };
  if (message.length > MESSAGE_MAX) return { error: 'message is longer than ' + MESSAGE_MAX + ' characters', code: 'preview_invalid' };
  if (linkUrl) {
    let u; try { u = new URL(linkUrl); } catch (_) { return { error: 'link must be a full https address', code: 'preview_invalid' }; }
    if (u.protocol !== 'https:') return { error: 'link must be a full https address', code: 'preview_invalid' };
  }
  return { title, message, linkUrl: linkUrl || null };
}

async function countRecipients(prisma, recipientsForPage, slug) {
  const [walletDevices, emailRows, webSubs] = await Promise.all([
    prisma.passDevice.count({ where: { pass: { serialNumber: 'sqr-' + slug } } }),
    prisma.subscriber.findMany({ where: { slug, gdprConsent: true }, select: { email: true, status: true, unsubscribedAt: true } }),
    recipientsForPage(slug),
  ]);
  const seen = new Set();
  let email = 0, excluded = 0;
  for (const r of emailRows) {
    const addr = typeof r.email === 'string' ? r.email.trim().toLowerCase() : '';
    if (!addr) continue;
    if (r.unsubscribedAt || (r.status && r.status !== 'subscribed')) { excluded++; continue; }
    if (seen.has(addr)) continue;
    seen.add(addr); email++;
  }
  return { wallet: walletDevices, email, webPush: webSubs.length, emailExcluded: excluded };
}

const SAMPLES = {
  en: {
    boost:  { title: 'This week only: 10% off', body: 'Show this message at the counter and save 10% on your next visit.', cta: 'See offer' },
    engage: { title: 'We have missed you', body: 'It has been a while. Drop by this week, we have something new for you.', cta: 'Visit us' },
    reward: { title: 'Your reward is waiting', body: 'One more stamp and your next coffee is on us.', cta: 'My card' },
  },
  de: {
    boost:  { title: 'Nur diese Woche: 10 % Rabatt', body: 'Zeigen Sie diese Nachricht an der Kasse und sparen Sie 10 % beim nächsten Besuch.', cta: 'Zum Angebot' },
    engage: { title: 'Wir vermissen Sie', body: 'Es ist eine Weile her. Schauen Sie diese Woche vorbei, es gibt etwas Neues.', cta: 'Besuchen' },
    reward: { title: 'Ihre Prämie wartet', body: 'Noch ein Stempel, und Ihr nächster Kaffee geht auf uns.', cta: 'Meine Karte' },
  },
};

function sampleText(body) {
  const b = body || {};
  const lang = b.lang === 'de' ? 'de' : 'en';
  const type = TYPES.includes(b.type) ? b.type : 'boost';
  const s = SAMPLES[lang][type];
  return { title: s.title, body: s.body, cta: s.cta, lang, type };
}

module.exports = { TITLE_MAX, MESSAGE_MAX, TYPES, validateMessage, countRecipients, sampleText, SAMPLES };

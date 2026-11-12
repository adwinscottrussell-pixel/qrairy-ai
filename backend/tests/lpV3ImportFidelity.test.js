// ============================================================
// lpV3ImportFidelity.test.js — Landing Page Studio V3, Checkpoint 3A: a
// legacy page converted for the Studio (backend/src/lpV3/importLegacy.js)
// carries the texts its LIVE page shows. Every synthetic page in
// tests/fixtures/legacyPages is rendered through the real public handler
// (handleServeLP -> renderPremiumLP, tests/helpers/legacyRenderHarness.js)
// and compared with its conversion:
// - Hero headline and subline: the live texts (aiTitle / aiSubtitle first);
//   only the renderer's own English default texts are not copied;
// - crawled link cards: the same labels (German ones on German pages), the
//   same destinations, in the same order (placeholder cards without a real
//   destination, "#", are not links and are not carried over);
// - the German label list in importLegacy.js is the renderer's own.
// Runs in its own process (the harness seeds require.cache).
// Run: node tests/lpV3ImportFidelity.test.js
// ============================================================
const assert = require('assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { renderAll, FIXTURES } = require('./helpers/legacyRenderHarness');
const { importLegacyPage, LEGACY_DE_LABELS } = require('../src/lpV3/importLegacy');

const tests = [];
const test = (name, fn) => tests.push({ name, fn });
const un = (s) => String(s).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').trim();
let rendered;
const live = async () => (rendered = rendered || await renderAll());

// what the live page shows: the Hero <h1> and the paragraph below it, and the action cards
function liveTexts(body) {
  const m = body.match(/<h1 style="font-size:clamp\(30px,7vw,48px\)[^>]*>([\s\S]*?)<\/h1>\s*<p[^>]*>([\s\S]*?)<\/p>/);
  const cards = [...body.matchAll(/data-url="([^"]*)" data-label="([^"]*)"/g)].map((x) => ({ target: un(x[1]), label: un(x[2]) }));
  return m ? { h1: un(m[1]), sub: un(m[2]), cards } : null;
}
const DEFAULT_SUB = 'Visit us, explore what we offer, and stay connected.';

test('the German link labels in importLegacy.js are exactly the live renderer\'s (lpController.js)', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'controllers', 'lpController.js'), 'utf8');
  const m = src.match(/const _de = (\{[^}]*\});/);
  assert.ok(m, 'the renderer\'s label list is found');
  const theirs = JSON.parse(JSON.stringify(vm.runInNewContext('(' + m[1] + ')')));   // a plain object (another realm's prototype otherwise)
  assert.deepEqual(LEGACY_DE_LABELS, theirs);
});

test('every page with an owner: the converted Hero headline and subline are the live page\'s', async () => {
  const out = await live();
  let compared = 0, aiPages = 0;
  for (const c of FIXTURES.cases.filter((x) => x.handler === 'handleServeLP')) {
    const p = FIXTURES.pages.find((x) => x.slug === c.slug);
    const r = out.find((o) => o.id === c.id);
    if (!p || !p.userId || !r || r.status !== 200) continue;
    const shown = liveTexts(r.body);
    assert.ok(shown, c.id + ': live Hero found');
    const conv = importLegacyPage(p);
    assert.ok(conv.ok, c.id);
    const hero = conv.draft.pages[0].sections[0].data;
    const name = (p.businessName || '').trim();
    // the renderer's own English defaults stand for "nothing stored": the conversion uses the business name / no subline
    assert.equal(hero.headline, shown.h1 === 'Welcome to ' + name ? name : shown.h1, c.id + ' headline');
    assert.equal(hero.subheadline, shown.sub === DEFAULT_SUB ? '' : shown.sub, c.id + ' subline');
    let sec = {}; try { sec = JSON.parse(p.sections || '{}') || {}; } catch (e) { /* unreadable */ }
    if (sec.hero && sec.hero.aiTitle) aiPages++;
    compared++;
  }
  assert.ok(compared >= 15 && aiPages >= 3, 'compared ' + compared + ' pages, ' + aiPages + ' with aiTitle');
});

test('every page with an owner: the converted link cards are the live page\'s real links, with the same labels, in order', async () => {
  const out = await live();
  let withLinks = 0, german = 0;
  for (const c of FIXTURES.cases.filter((x) => x.handler === 'handleServeLP')) {
    const p = FIXTURES.pages.find((x) => x.slug === c.slug);
    const r = out.find((o) => o.id === c.id);
    if (!p || !p.userId || !r || r.status !== 200) continue;
    const real = liveTexts(r.body).cards.filter((x) => /^https:\/\//.test(x.target));
    const conv = importLegacyPage(p);
    const cards = (conv.draft.pages[0].sections.find((x) => x.id === 's_cards') || { data: { items: [] } }).data.items;
    assert.deepEqual(cards.map((i) => [i.label, i.target]), real.map((x) => [x.label, x.target]), c.id);
    cards.forEach((i, n) => assert.equal(i.id, 'i_card' + String(n + 1).padStart(2, '0'), c.id + ' row id'));
    if (cards.length) withLinks++;
    if (cards.some((i) => Object.values(LEGACY_DE_LABELS).includes(i.label))) german++;
  }
  assert.ok(withLinks >= 5 && german >= 2, withLinks + ' pages with links, ' + german + ' with German labels');
});

(async () => {
  let passed = 0, failed = 0;
  for (const { name, fn } of tests) {
    try { await fn(); passed++; console.log('PASS  ' + name); }
    catch (err) { failed++; console.log('FAIL  ' + name); console.log('      ' + String(err.stack || err.message).split('\n').slice(0, 6).join('\n      ')); }
  }
  console.log('\n' + passed + ' passed, ' + failed + ' failed (' + tests.length + ' total)');
  process.exit(failed ? 1 : 0);
})();

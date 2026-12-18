/** Self-check for the grown-ups rating card rules and the feedback link. Run: npx tsx src/shell/__checks__/feedback.check.ts */
import assert from 'node:assert/strict';

import { appPageUrl, FEEDBACK_DEFAULTS, feedbackUrl, MAX_ASKS, onVisit, PASUJKI_APP_STORE_URL, siteUrl, STORE_PAGE_URL, SNOOZE_DAYS, YOUTUBE_URL, type FeedbackState } from '../feedback-logic';

const DAY = 24 * 60 * 60 * 1000;
const t0 = Date.UTC(2026, 10, 19);

// Visits 1–5: no card. Visit 6: card, once.
let s: FeedbackState = FEEDBACK_DEFAULTS;
const seen: boolean[] = [];
for (let i = 0; i < 9; i++) {
  const r = onVisit(s, t0 + i * 1000);
  s = r.next;
  seen.push(r.ask);
}
assert.deepEqual(seen, [false, false, false, false, false, true, false, false, false]);
assert.equal(s.visits, 9);
assert.equal(s.asks, 1);

// Not now / left without answering: quiet for SNOOZE_DAYS, then one more time, then never.
assert.equal(onVisit(s, t0 + (SNOOZE_DAYS - 1) * DAY).ask, false);
let r = onVisit(s, t0 + (SNOOZE_DAYS + 1) * DAY);
assert.equal(r.ask, true);
s = r.next;
assert.equal(s.asks, MAX_ASKS);
assert.equal(onVisit(s, t0 + 3 * SNOOZE_DAYS * DAY).ask, false);

// Any answer ends it for good.
const answered: FeedbackState = { ...FEEDBACK_DEFAULTS, visits: 2, answer: 'no' };
assert.equal(onVisit(answered, t0).ask, false);

// Feedback link: UI language if the site has it, else English; liked only when answered.
assert.equal(
  feedbackUrl({ lang: 'pl', version: '1.0.7', build: '9', platform: 'ios', liked: false }),
  'https://pastelki.club/pl/feedback?app=kolorowanki&version=1.0.7&build=9&platform=ios&liked=0&utm_source=kolorowanki&utm_medium=app',
);
assert.equal(
  feedbackUrl({ lang: 'xx', version: '1.0.7', build: '', platform: 'android', liked: null }),
  'https://pastelki.club/en/feedback?app=kolorowanki&version=1.0.7&platform=android&utm_source=kolorowanki&utm_medium=app',
);
assert.match(feedbackUrl({ lang: 'ja', version: '1', build: '2', platform: 'ios', liked: true }), /^https:\/\/pastelki\.club\/ja\/feedback\?.*&liked=1&/);

// Links to the rest of Pastelki: the site in the UI language (else English) with only a plain utm_source.
assert.equal(siteUrl('de'), 'https://pastelki.club/de/?utm_source=kolorowanki');
assert.equal(siteUrl('xx'), 'https://pastelki.club/en/?utm_source=kolorowanki');
assert.equal(YOUTUBE_URL, 'https://www.youtube.com/@pastelki-maluchy');
// "Check for updates": exactly this app's store pages, no tracking parameters
assert.equal(STORE_PAGE_URL.ios, 'https://apps.apple.com/app/id6836427478');
assert.equal(STORE_PAGE_URL.android, 'https://play.google.com/store/apps/details?id=com.tobob.kolorowanki');
assert.match(PASUJKI_APP_STORE_URL, /^https:\/\/apps\.apple\.com\/app\/id6835474239$/);

// This app's pages on pastelki.club (grown-ups' "On our website"): UI language, else English.
assert.equal(appPageUrl('pl', 'privacy'), 'https://pastelki.club/pl/apps/kolorowanki/privacy');
assert.equal(appPageUrl('xx', 'terms'), 'https://pastelki.club/en/apps/kolorowanki/terms');

console.log('feedback checks ok');

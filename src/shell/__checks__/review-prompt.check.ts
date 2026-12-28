/** Self-check for the iOS system review dialog rules. Run: npx tsx src/shell/__checks__/review-prompt.check.ts */
import assert from 'node:assert/strict';

import { recordAreaEntry, recordRequest, recordUse, REVIEW_PROMPT_DEFAULTS, shouldRequestReview } from '../review-prompt-logic';

const DAY = 24 * 60 * 60 * 1000;
const t0 = new Date(2027, 0, 1, 12).getTime();
const at = (d: number) => t0 + d * DAY;
const used = (...days: number[]) => days.reduce((s, d) => recordUse(s, at(d)), REVIEW_PROMPT_DEFAULTS);
const ready = recordAreaEntry(recordAreaEntry(used(0, 1, 2)));

// several launches on one day are one day of use; the first use is kept
assert.equal(used(0, 0, 0).useDays, 1);
assert.equal(used(0, 3).firstUseAt, t0);

// 5 days since first use, 3 days of use, 2nd entry into the grown-ups' area
assert.equal(shouldRequestReview(REVIEW_PROMPT_DEFAULTS, at(100), '1.0'), false);
assert.equal(shouldRequestReview(ready, at(5) - 1, '1.0'), false);
assert.equal(shouldRequestReview(ready, at(5), '1.0'), true);
assert.equal(shouldRequestReview(recordAreaEntry(recordAreaEntry(used(0, 1))), at(9), '1.0'), false);
assert.equal(shouldRequestReview(recordAreaEntry(used(0, 1, 2)), at(9), '1.0'), false);

// then not within 120 days and not in the same version
const asked = recordRequest(ready, at(5), '1.0');
assert.equal(shouldRequestReview(asked, at(124), '1.1'), false);
assert.equal(shouldRequestReview(asked, at(125), '1.0'), false);
assert.equal(shouldRequestReview(asked, at(125), '1.1'), true);

console.log('review prompt checks ok');

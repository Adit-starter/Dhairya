import test from 'node:test';
import assert from 'node:assert/strict';
import { matchFaq } from './faqMatcher';

test('matchFaq matches English, Marathi, and Hindi questions', () => {
  const en = matchFaq('When should I sow soybean?');
  assert.equal(en.matched, true);
  assert.equal(en.entry?.id, 'faq_soybean_sow');

  const mr = matchFaq('सोयाबीनची पेरणी कधी करावी?');
  assert.equal(mr.matched, true);
  assert.equal(mr.entry?.id, 'faq_soybean_sow');

  const hi = matchFaq('पीएम-किसान का लाभ कैसे मिलेगा?');
  assert.equal(hi.matched, true);
  assert.equal(hi.entry?.id, 'faq_pm_kisan');
});

test('matchFaq returns unmatched for unknown query', () => {
  const res = matchFaq('bitcoin price tomorrow');
  assert.equal(res.matched, false);
  assert.equal(res.entry, null);
});

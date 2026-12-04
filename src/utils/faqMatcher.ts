import { FAQS } from '../data/faq';
import { FaqEntry } from '../types';

export interface FaqMatchResult {
  matched: boolean;
  entry: FaqEntry | null;
}

/**
 * Rule-based keyword & FAQ matcher over predefined multilingual Q&A.
 * Replace this function with an LLM/RAG API call in production.
 */
export function matchFaq(query: string): FaqMatchResult {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return { matched: false, entry: null };
  }

  // Exact match against any localized question text first
  const exact = FAQS.find(
    (f) =>
      f.question.mr.toLowerCase() === normalized ||
      f.question.hi.toLowerCase() === normalized ||
      f.question.en.toLowerCase() === normalized
  );
  if (exact) {
    return { matched: true, entry: exact };
  }

  // Keyword overlap scoring
  let bestEntry: FaqEntry | null = null;
  let bestHits = 0;

  for (const entry of FAQS) {
    let hits = 0;
    for (const kw of entry.keywords) {
      if (normalized.includes(kw.toLowerCase())) {
        hits += kw.length >= 5 ? 2 : 1;
      }
    }
    if (hits > bestHits) {
      bestHits = hits;
      bestEntry = entry;
    }
  }

  if (bestEntry && bestHits >= 1) {
    return { matched: true, entry: bestEntry };
  }

  return { matched: false, entry: null };
}

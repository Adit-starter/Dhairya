import type { FarmerGender } from '../types';

/**
 * Formats the personalised Marathi welcome greeting required across Dhairya:
 * - Male:   नमस्कार दादा, [Farmer Name]!
 * - Female: नमस्कार ताई, [Farmer Name]!
 * Never uses the word "शेतकरी" ("शेतकरी दादा" / "शेतकरी ताई").
 */
export function formatPersonalizedGreeting(name: string, gender?: FarmerGender): string {
  const cleanName = String(name || '').trim();
  const honorific = gender === 'female' ? 'ताई' : 'दादा';
  if (!cleanName) {
    return `नमस्कार ${honorific}!`;
  }
  return `नमस्कार ${honorific}, ${cleanName}!`;
}


// =============================================
// utils/keywordAlert.ts
// Deduplicate critical keyword popups per session
// =============================================

const seen = new Set<string>();
export function dedupCriticalKeywords(input: string, keywords: string[]): string[] {
  const hits: string[] = [];
  for (const k of keywords) {
    if (input.toUpperCase().includes(k) && !seen.has(k)) {
      seen.add(k);
      hits.push(k);
    }
  }
  return hits;
}
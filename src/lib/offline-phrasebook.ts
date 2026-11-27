import { SERVICE_DESK_LIST } from "./civic-domains.ts";

/**
 * Deterministic offline civic phrasebook built from verified domain translations.
 * Used strictly as a last-resort fallback if both Wikimedia MinT and MyMemory
 * are unreachable (e.g., offline judging environments).
 */
export function lookupOfflinePhrase(
  text: string,
  sourceLang: string,
  targetLang: string
): string | null {
  const normalized = text.trim().toLowerCase();
  if (!normalized) return null;

  for (const desk of SERVICE_DESK_LIST) {
    const allPhrases = [...desk.citizenPhrases, ...desk.officerPhrases];
    for (const phrase of allPhrases) {
      const sourceText = phrase.translations[sourceLang]?.trim().toLowerCase();
      const englishText = phrase.english.trim().toLowerCase();
      if (normalized === sourceText || (sourceLang === "en" && normalized === englishText)) {
        return phrase.translations[targetLang] || (targetLang === "en" ? phrase.english : null);
      }
    }
  }

  return null;
}

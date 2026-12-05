/**
 * Normalization utilities for Kannada speech recognition transcripts.
 * Handles script-specific normalization for accurate comparison.
 */

/**
 * Normalizes a Kannada transcript for comparison.
 * - Trims whitespace
 * - Collapses multiple spaces
 * - Removes zero-width joiners/non-joiners (ZWJ/ZWNJ)
 * - Removes Kannada punctuation marks
 * - Normalizes anusvara/visarga variants
 */
export function normalizeKannada(value: string): string {
  return value
    .trim()
    // Remove ZWJ (U+200D) and ZWNJ (U+200C)
    .replace(/[\u200D\u200C]/g, "")
    // Remove Kannada punctuation: ಂ ಃ । ॥ , . ! ? :
    .replace(/[\u0C82\u0C83\u0C64\u0C65\u002C\u002E\u0021\u003F\u003A]/g, "")
    // Normalize whitespace
    .replace(/\s+/g, " ")
    // Normalize anusvara (ಂ) to anusvara (ಂ) - keep canonical
    // Note: We keep the anusvara as-is for canonical comparison
    // but provide a variant matcher in evaluate
    .toLowerCase();
}

/**
 * Normalizes a transliteration string for comparison.
 * - Lowercases
 * - Trims and collapses whitespace
 * - Removes diacritics (NFD + remove combining marks)
 */
export function normalizeTransliteration(value: string): string {
  return value
    .trim()
    .replace(/\s+/g, " ")
    .normalize("NFD")
    .replace(/\p{M}+/gu, "")
    .toLowerCase();
}

/**
 * Creates a set of normalized variants for a canonical answer.
 * Includes the canonical form and common transliteration variants.
 */
export function createAnswerVariants(
  canonical: string,
  transliteration: string,
  acceptedAnswers: string[] = []
): Set<string> {
  const variants = new Set<string>();

  // Add normalized Kannada canonical
  variants.add(normalizeKannada(canonical));

  // Add normalized transliteration
  variants.add(normalizeTransliteration(transliteration));

  // Add accepted answers (both Kannada and transliteration forms)
  for (const ans of acceptedAnswers) {
    variants.add(normalizeKannada(ans));
    variants.add(normalizeTransliteration(ans));
  }

  // Add common transliteration variants for the canonical transliteration
  addTransliterationVariants(variants, transliteration);

  return variants;
}

/**
 * Adds common transliteration variants for Kannada words.
 * Handles: macron/non-macron, double vowels, h/dh/th variations, etc.
 */
function addTransliterationVariants(set: Set<string>, transliteration: string): void {
  const base = normalizeTransliteration(transliteration);
  set.add(base);

  // Variant: remove macrons (ā, ī, ū, ṛ, ḷ, ē, ō)
  const noMacrons = base
    .replace(/ā/g, "a")
    .replace(/ī/g, "i")
    .replace(/ū/g, "u")
    .replace(/ṛ/g, "r")
    .replace(/ḷ/g, "l")
    .replace(/ē/g, "e")
    .replace(/ō/g, "o");
  set.add(noMacrons);

  // Variant: double vowels (aa, ii, uu)
  const doubleVowels = base
    .replace(/ā/g, "aa")
    .replace(/ī/g, "ii")
    .replace(/ū/g, "uu");
  set.add(doubleVowels);

  // Variant: h/dh for aspirated consonants
  const dhVariants = base
    .replace(/kh/g, "k")
    .replace(/gh/g, "g")
    .replace(/ch/g, "c")
    .replace(/jh/g, "j")
    .replace(/ṭh/g, "ṭ")
    .replace(/ḍh/g, "ḍ")
    .replace(/th/g, "t")
    .replace(/dh/g, "d")
    .replace(/ph/g, "p")
    .replace(/bh/g, "b");
  set.add(dhVariants);

  // Variant: retroflex vs dental (t/ṭ, d/ḍ, n/ṇ)
  const retroflexVariants = base
    .replace(/ṭ/g, "t")
    .replace(/ḍ/g, "d")
    .replace(/ṇ/g, "n");
  set.add(retroflexVariants);

  // Variant: ṁ/ṃ for anusvara
  const anusvaraVariants = base
    .replace(/ṃ/g, "m")
    .replace(/ṁ/g, "m")
    .replace(/ṅ/g, "n");
  set.add(anusvaraVariants);

  // Variant: ḥ for visarga
  const visargaVariants = base.replace(/ḥ/g, "h");
  set.add(visargaVariants);
}
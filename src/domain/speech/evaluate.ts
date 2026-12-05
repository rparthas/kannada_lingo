import { createAnswerVariants, normalizeKannada, normalizeTransliteration } from "./normalize";

export type SpeechEvaluationStatus = "match" | "near" | "mismatch" | "unusable";

export interface WordDiff {
  missing?: string[];
  extra?: string[];
  order?: boolean;
}

export interface SpeechEvaluationResult {
  status: SpeechEvaluationStatus;
  transcript: string;
  confidence: number;
  wordDiff?: WordDiff;
}

export interface EvaluationInput {
  canonical: string;
  transliteration: string;
  acceptedAnswers?: string[];
}

/**
 * Evaluates a speech transcript against the expected answer.
 *
 * @param transcript - The recognized speech transcript (Kannada or transliteration)
 * @param input - The expected answer with canonical form, transliteration, and accepted alternatives
 * @param confidence - Optional confidence score from the recognizer (0-1)
 * @returns Evaluation result with status, word diff, and confidence
 */
export function evaluateSpeech(
  transcript: string,
  input: EvaluationInput,
  confidence: number = 1.0
): SpeechEvaluationResult {
  const { canonical, transliteration, acceptedAnswers = [] } = input;

  // Low confidence or empty transcript -> unusable
  if (confidence < 0.3 || !transcript.trim()) {
    return {
      status: "unusable",
      transcript,
      confidence,
    };
  }

  // Create normalized variants for comparison
  const variants = createAnswerVariants(canonical, transliteration, acceptedAnswers);
  const normalizedTranscript = normalizeKannada(transcript);
  const normalizedTransliteration = normalizeTransliteration(transcript);

  // Check for exact match (Kannada or transliteration)
  if (
    variants.has(normalizedTranscript) ||
    variants.has(normalizedTransliteration)
  ) {
    return {
      status: "match",
      transcript,
      confidence,
    };
  }

  // Tokenize for word-level comparison
  const canonicalTokens = tokenizeKannada(canonical);
  const transcriptTokens = tokenizeKannada(transcript);

  // If token counts are very different, it's a mismatch
  if (Math.abs(canonicalTokens.length - transcriptTokens.length) > 2) {
    return {
      status: "mismatch",
      transcript,
      confidence,
      wordDiff: computeWordDiff(canonicalTokens, transcriptTokens),
    };
  }

  // Check for near match (single word missing/extra or minor order variation)
  const wordDiff = computeWordDiff(canonicalTokens, transcriptTokens);

  const isNear =
    (wordDiff.missing && wordDiff.missing.length === 1 && !wordDiff.extra?.length) ||
    (wordDiff.extra && wordDiff.extra.length === 1 && !wordDiff.missing?.length) ||
    (wordDiff.order && canonicalTokens.length <= 3);

  if (isNear) {
    return {
      status: "near",
      transcript,
      confidence,
      wordDiff,
    };
  }

  return {
    status: "mismatch",
    transcript,
    confidence,
    wordDiff,
  };
}

/**
 * Tokenizes a Kannada string into words.
 * Splits on whitespace and removes punctuation.
 */
function tokenizeKannada(text: string): string[] {
  return normalizeKannada(text)
    .split(/\s+/)
    .filter((t) => t.length > 0);
}

/**
 * Computes word-level diff between expected and actual tokens.
 */
function computeWordDiff(expected: string[], actual: string[]): WordDiff {
  const missing: string[] = [];
  const extra: string[] = [];
  const expectedSet = new Set(expected);
  const actualSet = new Set(actual);

  // Find missing words
  for (const token of expected) {
    if (!actualSet.has(token)) {
      missing.push(token);
    }
  }

  // Find extra words
  for (const token of actual) {
    if (!expectedSet.has(token)) {
      extra.push(token);
    }
  }

  // Check for order variation (only for short phrases)
  let order = false;
  if (expected.length <= 3 && actual.length <= 3) {
    // Check if same words but different order
    const expectedSorted = [...expected].sort();
    const actualSorted = [...actual].sort();
    order = JSON.stringify(expectedSorted) === JSON.stringify(actualSorted) &&
      JSON.stringify(expected) !== JSON.stringify(actual);
  }

  return {
    missing: missing.length > 0 ? missing : undefined,
    extra: extra.length > 0 ? extra : undefined,
    order: order || undefined,
  };
}
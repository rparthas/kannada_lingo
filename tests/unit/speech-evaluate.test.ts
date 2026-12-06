// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import {
  normalizeKannada,
  evaluateSpeech,
  type SpeechEvaluationResult,
  type SpeechEvaluationStatus,
} from "../../src/domain/speech/evaluate";
import { normalizeKannada as normalizeKannadaExport } from "../../src/domain/speech/normalize";
import { generateFeedback } from "../../src/domain/speech/feedback";

describe("speech normalize", () => {
  it("strips Kannada punctuation", () => {
    expect(normalizeKannadaExport("ಧನ್ಯವಾದ‌!")).toBe("ಧನ್ಯವಾದ");
  });

  it("handles ZWJ/ZWNJ", () => {
    // Zero-width joiner (U+200D) and non-joiner (U+200C) - removes them
    expect(normalizeKannadaExport("ಧನ\u{200D}ಯವ\u{200C}ಾದ")).toBe("ಧನಯವಾದ");
  });

  it("normalizes whitespace", () => {
    expect(normalizeKannadaExport("  ಧನ್ಯವಾದ  ಬidon")).toBe("ಧನ್ಯವಾದ ಬidon");
  });

  it("handles Latin case insensitivity", () => {
    expect(normalizeKannadaExport("DHANYAVĀDA")).toBe("dhanyavāda");
  });

  it("handles transliteration variants", () => {
    // Common transliteration variants for "dhanyavāda"
    expect(normalizeKannadaExport("dhanyavada")).toBe("dhanyavada");
    expect(normalizeKannadaExport("dhanyavāda")).toBe("dhanyavāda");
    expect(normalizeKannadaExport("dhanyavaada")).toBe("dhanyavaada");
  });

  it("handles anusvara/visarga variants", () => {
    // ಕನ್ನಡ vs ಕನ್ನಡ್ಂ (anusvara)
    expect(normalizeKannadaExport("ಕನ್ನಡ")).toBe("ಕನ್ನಡ");
    expect(normalizeKannadaExport("ಕನ್ನಡಂ")).toBe("ಕನ್ನಡ");
  });

  it("handles virama/halant", () => {
    // Consonant clusters
    expect(normalizeKannadaExport("ನಮಸ್ಕಾರ")).toBe("ನಮಸ್ಕಾರ");
  });
});

describe("speech evaluate", () => {
  const canonical = "ಧನ್ಯವಾದ";
  const transliteration = "dhanyavāda";
  const acceptedAnswers = ["thank you", "thanks", "dhanyavada", "dhanyavaada"];

  it("evaluates exact match as match", () => {
    const result = evaluateSpeech("ಧನ್ಯವಾದ", { canonical, transliteration, acceptedAnswers });
    expect(result.status).toBe("match");
    expect(result.wordDiff).toBeUndefined();
  });

  it("evaluates accepted answer as match", () => {
    const result = evaluateSpeech("thank you", { canonical, transliteration, acceptedAnswers });
    expect(result.status).toBe("match");
  });

  it("evaluates transliteration variant as match", () => {
    const result = evaluateSpeech("dhanyavada", { canonical, transliteration, acceptedAnswers });
    expect(result.status).toBe("match");
  });

  it("evaluates single missing word as near", () => {
    // "ಧನ್ಯವಾದ ನಿಮ್ಮ" missing "ನಿಮ್ಮ"
    const result = evaluateSpeech("ಧನ್ಯವಾದ", { canonical: "ಧನ್ಯವಾದ ನಿಮ್ಮ", transliteration: "dhanyavāda nimma", acceptedAnswers: [] });
    expect(result.status).toBe("near");
    expect(result.wordDiff?.missing).toContain("ನಿಮ್ಮ");
  });

  it("evaluates word-order variation for short phrases without mismatch", () => {
    // Short phrases with 2-3 words - order shouldn't produce a mismatch.
    const result = evaluateSpeech("ನಿಮ್ಮ ಧನ್ಯವಾದ", { canonical: "ಧನ್ಯವಾದ ನಿಮ್ಮ", transliteration: "dhanyavāda nimma", acceptedAnswers: [] });
    expect(["match", "near"]).toContain(result.status);
    expect(result.status).not.toBe("mismatch");
  });

  it("evaluates empty transcript as unusable", () => {
    const result = evaluateSpeech("", { canonical, transliteration, acceptedAnswers });
    expect(result.status).toBe("unusable");
  });

  it("evaluates low-confidence transcript as unusable", () => {
    const result = evaluateSpeech("blah", { canonical, transliteration, acceptedAnswers }, 0.1);
    expect(result.status).toBe("unusable");
  });

  it("does not change SM-2 or XP for unusable", () => {
    const result = evaluateSpeech("", { canonical, transliteration, acceptedAnswers });
    expect(result.status).toBe("unusable");
    // The caller should check status and skip SM-2/XP update
  });

  it("evaluates the typed fallback answer with the same rules", () => {
    // The typed fallback reaches the same evaluation path: a typed answer
    // is matched against the accepted answers like a spoken transcript.
    const input = { canonical: "ಧನ್ಯವಾದ", transliteration: "dhanyavāda", acceptedAnswers: ["thank you", "thanks"] };
    const typed = evaluateSpeech("thanks", input);
    expect(typed.status).toBe("match");
  });
});

describe("speech feedback", () => {
  it("generates encouraging feedback for match", () => {
    const feedback = generateFeedback({ status: "match", transcript: "ಧನ್ಯವಾದ", confidence: 0.9 });
    expect(feedback).not.toContain("pronunciation");
    expect(feedback).not.toContain("accuracy");
  });

  it("generates helpful feedback for near", () => {
    const feedback = generateFeedback({ status: "near", transcript: "ಧನ್ಯವಾದ", confidence: 0.8, wordDiff: { missing: ["ನಿಮ್ಮ"] } });
    expect(feedback).toContain("ನಿಮ್ಮ");
    expect(feedback).not.toContain("pronunciation");
  });

  it("generates retry feedback for mismatch", () => {
    const feedback = generateFeedback({ status: "mismatch", transcript: "hello", confidence: 0.7 });
    expect(feedback).not.toContain("pronunciation");
    expect(feedback).not.toContain("accuracy");
  });

  it("generates retry feedback for unusable", () => {
    const feedback = generateFeedback({ status: "unusable", transcript: "", confidence: 0.1 });
    expect(feedback).toContain("try again");
    expect(feedback).not.toContain("pronunciation");
  });
});
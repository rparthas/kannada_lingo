import type { SpeechEvaluationResult } from "./evaluate";

/**
 * Generates learner-friendly feedback for speech evaluation results.
 * Never claims pronunciation accuracy - only recognition understanding.
 */
export function generateFeedback(result: SpeechEvaluationResult): string {
  const { status, transcript, confidence, wordDiff } = result;

  switch (status) {
    case "match":
      return matchFeedback(transcript, confidence);

    case "near":
      return nearFeedback(transcript, wordDiff);

    case "mismatch":
      return mismatchFeedback(transcript);

    case "unusable":
      return unusableFeedback(confidence);

    default:
      return "Try speaking again.";
  }
}

function matchFeedback(_transcript: string, confidence: number): string {
  if (confidence >= 0.85) {
    return "Great — that was understood clearly.";
  }
  return "Good — understood.";
}

function nearFeedback(_transcript: string, wordDiff?: SpeechEvaluationResult["wordDiff"]): string {
  if (wordDiff?.missing?.length) {
    const missing = wordDiff.missing.join(", ");
    return `Almost — missing “${missing}”. Try again?`;
  }
  if (wordDiff?.extra?.length) {
    const extra = wordDiff.extra.join(", ");
    return `Close — extra word “${extra}”. Try again?`;
  }
  if (wordDiff?.order) {
    return "Right words, different order. Try again?";
  }
  return "Close — try once more.";
}

function mismatchFeedback(transcript: string): string {
  if (transcript.trim()) {
    return `Not recognized — heard “${transcript}”. Try speaking more clearly.`;
  }
  return "Not recognized. Try speaking again.";
}

function unusableFeedback(confidence: number): string {
  if (confidence < 0.3) {
    return "Couldn't catch that — try again in a quieter place?";
  }
  return "Nothing detected. Tap the mic and speak again.";
}
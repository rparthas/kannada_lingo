import type { SpeechEvaluationResult } from "../speech/evaluate";

export interface SpeakingAttemptRecordInput {
  learningItemId: string;
  sessionId: string;
  takeId?: string | null;
  selfRating: number;
  revealedText: string;
  transcript?: string | null;
  confidence?: number | null;
  status?: string | null;
  evaluationJson?: string | null;
}

export interface SpeakingAttemptRecordInputOptions {
  learningItemId: string;
  sessionId: string;
  takeId?: string | null;
  selfRating: number;
  revealedText: string;
  evaluation?: SpeechEvaluationResult;
}

/**
 * Builds the recordSpeakingAttempt input for a speaking attempt.
 * When an evaluation is provided, the attempt persists the transcript,
 * confidence, status and the serialized evaluation JSON.
 */
export function speakingAttemptRecordInput(
  options: SpeakingAttemptRecordInputOptions,
): SpeakingAttemptRecordInput {
  return {
    learningItemId: options.learningItemId,
    sessionId: options.sessionId,
    takeId: options.takeId ?? null,
    selfRating: options.selfRating,
    revealedText: options.revealedText,
    transcript: options.evaluation?.transcript ?? null,
    confidence: options.evaluation?.confidence ?? null,
    status: options.evaluation?.status ?? null,
    evaluationJson: options.evaluation ? JSON.stringify(options.evaluation) : null,
  };
}

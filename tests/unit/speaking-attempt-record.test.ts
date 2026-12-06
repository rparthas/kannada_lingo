import { describe, expect, it } from "vitest";
import { speakingAttemptRecordInput } from "../../src/domain/speaking/attemptRecord";
import type { SpeechEvaluationResult } from "../../src/domain/speech/evaluate";

describe("speakingAttemptRecordInput", () => {
  it("persists transcript, confidence, status and evaluation JSON when an evaluation exists", () => {
    const evaluation: SpeechEvaluationResult = {
      status: "match",
      transcript: "ಧನ್ಯವಾದ",
      confidence: 0.9,
    };
    const input = speakingAttemptRecordInput({
      learningItemId: "item-1",
      sessionId: "session-1",
      takeId: null,
      selfRating: 4,
      revealedText: "ಧನ್ಯವಾದ",
      evaluation,
    });
    expect(input).toEqual({
      learningItemId: "item-1",
      sessionId: "session-1",
      takeId: null,
      selfRating: 4,
      revealedText: "ಧನ್ಯವಾದ",
      transcript: "ಧನ್ಯವಾದ",
      confidence: 0.9,
      status: "match",
      evaluationJson: JSON.stringify(evaluation),
    });
  });

  it("nulls the evaluation fields when no evaluation is provided", () => {
    const input = speakingAttemptRecordInput({
      learningItemId: "item-1",
      sessionId: "session-1",
      selfRating: 1,
      revealedText: "",
    });
    expect(input.transcript).toBeNull();
    expect(input.confidence).toBeNull();
    expect(input.status).toBeNull();
    expect(input.evaluationJson).toBeNull();
  });
});

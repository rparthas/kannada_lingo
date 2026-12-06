import { describe, expect, it } from "vitest";
import {
  acceptTake,
  advanceToNextPhrase,
  beginPhraseRecording,
  beginRetryRecording,
  completePhrase,
  createSpeakingSession,
  requestRetry,
  takeSaved,
  type SpeakingSessionState,
} from "../../src/domain/speaking/session";
import { gradeFromSpeakingOutcome, selfRatingToReviewGrade } from "../../src/domain/speaking/grade";
import { gradeFromAttempt, type ReviewGrade } from "../../src/domain/revision/sm2";

describe("SpeakingSession phase transitions", () => {
  it("creates a session in the intro phase at the first phrase", () => {
    const state = createSpeakingSession("session-1", 5);
    expect(state.phase).toBe("intro");
    expect(state.phraseIndex).toBe(0);
    expect(state.totalPhrases).toBe(5);
  });

  it("transitions intro -> recording when the phrase begins", () => {
    let state = createSpeakingSession("session-1", 5);
    state = beginPhraseRecording(state);
    expect(state.phase).toBe("recording");
  });

  it("transitions recording -> replay when the take is saved", () => {
    let state = createSpeakingSession("session-1", 5);
    state = beginPhraseRecording(state);
    state = takeSaved(state);
    expect(state.phase).toBe("replay");
  });

  it("transitions replay -> retry when the learner re-records", () => {
    let state = createSpeakingSession("session-1", 5);
    state = beginPhraseRecording(state);
    state = takeSaved(state);
    state = requestRetry(state);
    expect(state.phase).toBe("retry");
  });

  it("transitions retry -> recording when re-recording starts", () => {
    let state = createSpeakingSession("session-1", 5);
    state = beginPhraseRecording(state);
    state = takeSaved(state);
    state = requestRetry(state);
    state = beginRetryRecording(state);
    expect(state.phase).toBe("recording");
  });

  it("transitions replay -> rate when the learner accepts the take", () => {
    let state = createSpeakingSession("session-1", 5);
    state = beginPhraseRecording(state);
    state = takeSaved(state);
    state = acceptTake(state);
    expect(state.phase).toBe("rate");
  });

  it("transitions rate -> complete after the take is rated and persisted", () => {
    let state = createSpeakingSession("session-1", 5);
    state = beginPhraseRecording(state);
    state = takeSaved(state);
    state = acceptTake(state);
    state = completePhrase(state);
    expect(state.phase).toBe("complete");
  });

  it("advances to the next phrase in intro after completing the current one", () => {
    let state = createSpeakingSession("session-1", 5);
    state = beginPhraseRecording(state);
    state = takeSaved(state);
    state = acceptTake(state);
    state = completePhrase(state);
    state = advanceToNextPhrase(state);
    expect(state.phase).toBe("intro");
    expect(state.phraseIndex).toBe(1);
  });

  it("does not allow accepting a take before one is saved", () => {
    const state = createSpeakingSession("session-1", 5); // intro
    expect(acceptTake(state).phase).toBe("intro");
  });

  it("does not restart recording from an unexpected phase", () => {
    let state = createSpeakingSession("session-1", 5); // intro
    state = beginPhraseRecording(state); // recording
    // Recording already in progress — no double-begin.
    expect(beginPhraseRecording(state).phase).toBe("recording");
  });
});

describe("Speaking grade mapping", () => {
  it("maps a self rating onto the shared review grade scale", () => {
    expect(selfRatingToReviewGrade(1)).toBe(1);
    expect(selfRatingToReviewGrade(3)).toBe(3);
    expect(selfRatingToReviewGrade(4)).toBe(4);
    expect(selfRatingToReviewGrade(5)).toBe(5);
  });

  it("uses the learner self rating when present", () => {
    expect(gradeFromSpeakingOutcome({ selfRating: 3 })).toBe(3);
  });

  it("falls back to the recognition outcome when no self rating exists", () => {
    expect(gradeFromSpeakingOutcome({ evaluationStatus: "unusable" })).toBe(1);
    expect(gradeFromSpeakingOutcome({ evaluationStatus: "near" })).toBe(3);
    expect(gradeFromSpeakingOutcome({ evaluationStatus: "match" })).toBe(4);
  });
});

describe("SpeakingSession take association", () => {
  it("transitions intro -> replay when the first audio-first take is saved", () => {
    let state = createSpeakingSession("session-1", 5);
    state = takeSaved(state, "/docs/take-1.m4a");
    expect(state.phase).toBe("replay");
    expect(state.takeId).toBe("/docs/take-1.m4a");
  });

  it("records the take id when a take is saved with a file path", () => {
    let state = createSpeakingSession("session-1", 5);
    state = beginPhraseRecording(state);
    state = takeSaved(state, "/docs/take-1.m4a");
    expect(state.phase).toBe("replay");
    expect(state.takeId).toBe("/docs/take-1.m4a");
  });

  it("keeps the current take id when takeSaved is called without one", () => {
    let state = createSpeakingSession("session-1", 5);
    state = beginPhraseRecording(state);
    state = takeSaved(state, "/docs/take-1.m4a");
    state = requestRetry(state);
    state = beginRetryRecording(state);
    state = takeSaved(state);
    expect(state.phase).toBe("replay");
    expect(state.takeId).toBe("/docs/take-1.m4a");
  });

  it("returns to replay with the new take id when a re-take is saved during retry", () => {
    let state = createSpeakingSession("session-1", 5);
    state = beginPhraseRecording(state);
    state = takeSaved(state, "/docs/take-1.m4a");
    state = requestRetry(state);
    // Phase "retry": the panel is shown again for a re-record.
    state = takeSaved(state, "/docs/take-2.m4a");
    expect(state.phase).toBe("replay");
    expect(state.takeId).toBe("/docs/take-2.m4a");
  });
});

import type { SpeakingSessionState } from "./types";

export function createSpeakingSession(sessionId: string, totalPhrases: number): SpeakingSessionState {
  return {
    sessionId,
    phraseIndex: 0,
    totalPhrases,
    phase: "intro",
    takeId: null,
  };
}

/** intro -> recording : begin capturing the current phrase. */
export function beginPhraseRecording(state: SpeakingSessionState): SpeakingSessionState {
  if (state.phase !== "intro") return state;
  return { ...state, phase: "recording" };
}

/** recording -> replay : stop succeeded and the take is ready to play. */
export function takeSaved(state: SpeakingSessionState): SpeakingSessionState {
  if (state.phase !== "recording") return state;
  return { ...state, phase: "replay" };
}

/** replay -> retry : learner chose to re-record the same phrase. */
export function requestRetry(state: SpeakingSessionState): SpeakingSessionState {
  if (state.phase !== "replay") return state;
  // The first take is preserved (attempt rows are never overwritten).
  return { ...state, phase: "retry" };
}

/** retry -> recording : re-recording for the current phrase started. */
export function beginRetryRecording(state: SpeakingSessionState): SpeakingSessionState {
  if (state.phase !== "retry") return state;
  return { ...state, phase: "recording" };
}

/** replay -> rate : learner accepted the take and will self-rate it. */
export function acceptTake(state: SpeakingSessionState): SpeakingSessionState {
  if (state.phase !== "replay") return state;
  return { ...state, phase: "rate" };
}

/** rate -> complete : the take was rated and the attempt scheduled. */
export function completePhrase(state: SpeakingSessionState): SpeakingSessionState {
  if (state.phase !== "rate") return state;
  return { ...state, phase: "complete" };
}

/** complete -> intro : advance to the next phrase in the session. */
export function advanceToNextPhrase(state: SpeakingSessionState): SpeakingSessionState {
  if (state.phase !== "complete") return state;
  return { ...state, phase: "intro", phraseIndex: state.phraseIndex + 1 };
}

export type SpeakingPhase =
  | "intro"
  | "recording"
  | "replay"
  | "retry"
  | "rate"
  | "complete";

export interface SpeakingSessionState {
  sessionId: string;
  /** Zero-based index of the phrase being practiced. */
  phraseIndex: number;
  totalPhrases: number;
  phase: SpeakingPhase;
  /** Identifier of the take currently associated with the phrase. */
  takeId: string | null;
}

/** Self-reported speaking rating: Again=1, Hard=3, Good=4, Easy=5. */
export type SpeakingSelfRating = 1 | 3 | 4 | 5;

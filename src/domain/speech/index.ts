export {
  normalizeKannada,
  normalizeTransliteration,
  createAnswerVariants,
} from "./normalize";

export {
  evaluateSpeech,
  type SpeechEvaluationResult,
  type SpeechEvaluationStatus,
  type WordDiff,
  type EvaluationInput,
} from "./evaluate";

export { generateFeedback } from "./feedback";
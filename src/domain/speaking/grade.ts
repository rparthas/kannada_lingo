import type { ReviewGrade } from "../revision/sm2";
import type { SpeechEvaluationStatus } from "../speech/evaluate";
import type { SpeakingSelfRating } from "./types";

export function selfRatingToReviewGrade(selfRating: SpeakingSelfRating): ReviewGrade {
  return selfRating;
}

export function gradeFromSpeakingOutcome(input: {
  selfRating?: SpeakingSelfRating;
  evaluationStatus?: SpeechEvaluationStatus;
}): ReviewGrade {
  if (input.selfRating) {
    return selfRatingToReviewGrade(input.selfRating);
  }
  switch (input.evaluationStatus) {
    case "match":
      return 4;
    case "near":
      return 3;
    case "mismatch":
      return 1;
    case "unusable":
      return 1;
    default:
      return 3;
  }
}

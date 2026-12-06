import type {
  SpeechRecognitionAvailability,
  SpeechRecognitionResult,
  SpeechRecognizer,
} from "./types";
import { typedFallback } from "./fallback";

/**
 * Default speech recognizer used on desktop and in unit tests.
 * No on-device Kannada recognizer is wired up yet, so recognition reports
 * unavailability and callers fall back to typed answers.
 */
export class StubSpeechService implements SpeechRecognizer {
  readonly kind = "stub" as const;

  async isAvailable(): Promise<SpeechRecognitionAvailability> {
    return { available: false, reason: "on_device_unavailable" };
  }

  async recognize(): Promise<SpeechRecognitionResult> {
    // Typed fallback — never throw; the UI offers typing instead.
    return typedFallback("on_device_unavailable");
  }
}

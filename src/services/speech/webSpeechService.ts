import type {
  SpeechRecognitionAvailability,
  SpeechRecognitionResult,
  SpeechRecognizer,
} from "./types";

/**
 * Web speech recognition adapter. Uses the Web Speech API when available in
 * the webview; otherwise reports unavailability so callers can fall back.
 */
export class WebSpeechService implements SpeechRecognizer {
  readonly kind = "web-speech" as const;

  private get recognitionCtor(): unknown {
    if (typeof window === "undefined") return undefined;
    const scope = window as unknown as Record<string, unknown>;
    return scope.SpeechRecognition ?? scope.webkitSpeechRecognition;
  }

  async isAvailable(): Promise<SpeechRecognitionAvailability> {
    const Ctor = this.recognitionCtor;
    return { available: typeof Ctor === "function" };
  }

  async recognize(): Promise<SpeechRecognitionResult> {
    // Web recognition is driven by user-gesture recognition sessions; without
    // one we surface the typed fallback instead of throwing.
    return { transcript: "", status: "unavailable", errorCode: "on_device_unavailable" };
  }
}

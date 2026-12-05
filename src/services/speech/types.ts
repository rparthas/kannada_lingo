export type SpeechRecognizerKind = "stub" | "web-speech" | "native-speech";

export type SpeechRecognitionStatus = "recognized" | "unavailable";

export type SpeechRecognitionErrorCode =
  | "permission_denied"
  | "audio_engine_busy"
  | "on_device_unavailable"
  | "no_speech_detected"
  | "language_unavailable";

export type SpeechRecognitionUnavailableReason =
  | "permission_denied"
  | "on_device_unavailable"
  | "unknown";

export interface SpeechRecognitionResult {
  transcript: string;
  confidence?: number;
  status: SpeechRecognitionStatus;
  errorCode?: SpeechRecognitionErrorCode;
}

export interface SpeechRecognitionAvailability {
  available: boolean;
  reason?: SpeechRecognitionUnavailableReason;
}

export interface RecognizeSpeechOptions {
  language?: string;
}

export interface SpeechRecognizer {
  readonly kind: SpeechRecognizerKind;
  isAvailable(): Promise<SpeechRecognitionAvailability>;
  recognize(phrase: string, options?: RecognizeSpeechOptions): Promise<SpeechRecognitionResult>;
}

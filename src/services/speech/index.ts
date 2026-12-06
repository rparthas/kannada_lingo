import { invoke, isTauri } from "@tauri-apps/api/core";
import { NativeIosSpeechService } from "./nativeSpeechService";
import { StubSpeechService } from "./stubSpeechService";
import { WebSpeechService } from "./webSpeechService";
import { resolveSpeechServiceKind, type SpeechServiceKind } from "./platform";
import type { SpeechRecognizer } from "./types";

let singleton: SpeechRecognizer | null = null;

/** Boots the platform-appropriate speech recognizer (Tauri apps only). */
export async function configureSpeechService(): Promise<void> {
  if (!isTauri() || singleton) return;
  const platform = await invoke<string>("get_app_platform");
  const kind: SpeechServiceKind = resolveSpeechServiceKind({ isTauri: true, platform });
  singleton = kind === "native-speech" ? new NativeIosSpeechService() : new WebSpeechService();
}

/** Returns the active speech recognizer, defaulting to the stub. */
export function getSpeechService(): SpeechRecognizer {
  if (!singleton) {
    singleton = new StubSpeechService();
  }
  return singleton;
}

/** @internal Tests only — reset the speech service singleton. */
export function resetSpeechServiceForTests(): void {
  singleton = null;
}

export { NativeIosSpeechService, StubSpeechService, WebSpeechService };
export { requiresOnDeviceRecognition } from "./nativeSpeechPolicy";
export {
  normalizeSpeechRecognitionResult,
  resultFromNativeError,
  typedFallback,
  typedFallbackForReason,
} from "./fallback";
export type {
  RecognizeSpeechOptions,
  SpeechRecognitionAvailability,
  SpeechRecognitionErrorCode,
  SpeechRecognitionResult,
  SpeechRecognizer,
  SpeechRecognizerKind,
} from "./types";

import { invoke } from "@tauri-apps/api/core";
import type {
  RecognizeSpeechOptions,
  SpeechRecognitionAvailability,
  SpeechRecognitionResult,
  SpeechRecognitionUnavailableReason,
  SpeechRecognizer,
} from "./types";

async function invokeNative<T>(command: string, args: Record<string, unknown> = {}): Promise<T> {
  return invoke<T>(`plugin:native-speech|${command}`, args);
}

/**
 * On-device speech recognition adapter backed by the native iOS plugin.
 * Recognition runs on device only; transcripts never leave the phone.
 */
export class NativeIosSpeechService implements SpeechRecognizer {
  readonly kind = "native-speech" as const;

  async isAvailable(): Promise<SpeechRecognitionAvailability> {
    const result = await invokeNative<{ available: boolean; reason?: string }>(
      "is_available",
    );
    if (result.available) {
      return { available: true };
    }
    const reason = result.reason as SpeechRecognitionUnavailableReason | undefined;
    return { available: false, reason: reason ?? "on_device_unavailable" };
  }

  async recognize(
    phrase: string,
    options?: RecognizeSpeechOptions,
  ): Promise<SpeechRecognitionResult> {
    const result = await invokeNative<SpeechRecognitionResult>("recognize", {
      phrase,
      language: options?.language,
    });
    return result;
  }
}

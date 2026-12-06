import { invoke } from "@tauri-apps/api/core";
import type {
  RecognizeSpeechOptions,
  SpeechRecognitionAvailability,
  SpeechRecognitionResult,
  SpeechRecognizer,
  SpeechRecognitionUnavailableReason,
} from "./types";
import {
  normalizeSpeechRecognitionResult,
  resultFromNativeError,
  typedFallbackForReason,
} from "./fallback";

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
    try {
      const result = await invokeNative<{ available: boolean; reason?: string }>(
        "is_available",
      );
      if (result?.available) {
        return { available: true };
      }
      const reason = result?.reason as SpeechRecognitionUnavailableReason | undefined;
      return { available: false, reason: reason ?? "on_device_unavailable" };
    } catch {
      // The native layer is unreachable; degrade to the typed fallback.
      return { available: false, reason: "unknown" };
    }
  }

  async recognize(
    phrase: string,
    options?: RecognizeSpeechOptions,
  ): Promise<SpeechRecognitionResult> {
    try {
      const result = await invokeNative<SpeechRecognitionResult>("recognize", {
        phrase,
        language: options?.language,
      });
      return normalizeSpeechRecognitionResult(result);
    } catch (error) {
      // The native layer rejected the request. Find the failure mode from
      // availability so permission/model problems surface as typed fallbacks.
      try {
        const availability = await this.isAvailable();
        if (!availability.available) {
          return typedFallbackForReason(availability.reason);
        }
      } catch {
        // Availability probing failed too; map the error message instead.
      }
      return resultFromNativeError(error);
    }
  }
}

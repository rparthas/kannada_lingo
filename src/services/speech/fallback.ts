import type {
  SpeechRecognitionErrorCode,
  SpeechRecognitionResult,
  SpeechRecognitionUnavailableReason,
} from "./types";

/**
 * Builds the typed fallback result for a recognition failure.
 * The typed fallback never throws; callers offer typing instead.
 */
export function typedFallback(errorCode: SpeechRecognitionErrorCode): SpeechRecognitionResult {
  return { transcript: "", status: "unavailable", errorCode };
}

/**
 * Builds the typed fallback for an availability reason.
 * `permission_denied` keeps its own code; anything else degrades to
 * `on_device_unavailable` so the UI offers typing.
 */
export function typedFallbackForReason(
  reason?: SpeechRecognitionUnavailableReason,
): SpeechRecognitionResult {
  return typedFallback(reason === "permission_denied" ? "permission_denied" : "on_device_unavailable");
}

/**
 * Coerces a native recognition result into the service result shape.
 * Results that report `unavailable` become typed fallbacks.
 */
export function normalizeSpeechRecognitionResult(
  result: SpeechRecognitionResult,
): SpeechRecognitionResult {
  if (result.status === "recognized") return result;
  return typedFallback(result.errorCode ?? "on_device_unavailable");
}

/**
 * Maps a native layer rejection to a typed fallback by inspecting the error.
 * Unknown failures degrade to `on_device_unavailable`.
 */
export function resultFromNativeError(error: unknown): SpeechRecognitionResult {
  const text = errorText(error).toLowerCase();
  if (text.includes("permission")) {
    return typedFallback("permission_denied");
  }
  if (text.includes("busy") || text.includes("already")) {
    return typedFallback("audio_engine_busy");
  }
  if (text.includes("no speech") || text.includes("nothing detected")) {
    return typedFallback("no_speech_detected");
  }
  if (text.includes("language")) {
    return typedFallback("language_unavailable");
  }
  return typedFallback("on_device_unavailable");
}

function errorText(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === "string") return error;
  if (error !== null && typeof error === "object") {
    const message = (error as { message?: unknown }).message;
    if (typeof message === "string") return message;
  }
  try {
    return JSON.stringify(error);
  } catch {
    return String(error);
  }
}

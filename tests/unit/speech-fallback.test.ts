import { describe, expect, it } from "vitest";
import {
  normalizeSpeechRecognitionResult,
  resultFromNativeError,
  typedFallback,
  typedFallbackForReason,
} from "../../src/services/speech/fallback";

describe("typedFallback", () => {
  it("builds a typed fallback for permission_denied", () => {
    expect(typedFallback("permission_denied")).toEqual({
      transcript: "",
      status: "unavailable",
      errorCode: "permission_denied",
    });
  });
});

describe("typedFallbackForReason", () => {
  it("keeps permission_denied", () => {
    expect(typedFallbackForReason("permission_denied")).toEqual({
      transcript: "",
      status: "unavailable",
      errorCode: "permission_denied",
    });
  });

  it("degrades on_device_unavailable and unknown to on_device_unavailable", () => {
    expect(typedFallbackForReason("on_device_unavailable")).toEqual({
      transcript: "",
      status: "unavailable",
      errorCode: "on_device_unavailable",
    });
    expect(typedFallbackForReason("unknown")).toEqual({
      transcript: "",
      status: "unavailable",
      errorCode: "on_device_unavailable",
    });
    expect(typedFallbackForReason()).toEqual({
      transcript: "",
      status: "unavailable",
      errorCode: "on_device_unavailable",
    });
  });
});

describe("normalizeSpeechRecognitionResult", () => {
  it("passes recognized results through unchanged", () => {
    const result = {
      transcript: "ನಮಸ್ತೊಂದಿಗಿರಿ",
      confidence: 0.9,
      status: "recognized" as const,
    };
    expect(normalizeSpeechRecognitionResult(result)).toEqual(result);
  });

  it("converts an unavailable native result into a typed fallback", () => {
    expect(
      normalizeSpeechRecognitionResult({
        transcript: "",
        status: "unavailable",
        errorCode: "permission_denied",
      }),
    ).toEqual({
      transcript: "",
      status: "unavailable",
      errorCode: "permission_denied",
    });
  });

  it("defaults an unavailable result without an error code", () => {
    expect(
      normalizeSpeechRecognitionResult({ transcript: "", status: "unavailable" }),
    ).toEqual({
      transcript: "",
      status: "unavailable",
      errorCode: "on_device_unavailable",
    });
  });
});

describe("resultFromNativeError", () => {
  it("maps permission errors", () => {
    expect(resultFromNativeError(new Error("Speech recognition permission denied"))).toEqual({
      transcript: "",
      status: "unavailable",
      errorCode: "permission_denied",
    });
    expect(resultFromNativeError("Microphone permission denied")).toEqual({
      transcript: "",
      status: "unavailable",
      errorCode: "permission_denied",
    });
  });

  it("maps busy errors", () => {
    expect(resultFromNativeError(new Error("Speech engine is busy"))).toEqual({
      transcript: "",
      status: "unavailable",
      errorCode: "audio_engine_busy",
    });
  });

  it("maps no-speech errors", () => {
    expect(resultFromNativeError(new Error("No speech detected"))).toEqual({
      transcript: "",
      status: "unavailable",
      errorCode: "no_speech_detected",
    });
  });

  it("maps language errors", () => {
    expect(
      resultFromNativeError(new Error("Language not supported for kn-IN")),
    ).toEqual({
      transcript: "",
      status: "unavailable",
      errorCode: "language_unavailable",
    });
  });

  it("degrades unknown errors to on_device_unavailable", () => {
    expect(resultFromNativeError(new Error("Something unexpected"))).toEqual({
      transcript: "",
      status: "unavailable",
      errorCode: "on_device_unavailable",
    });
  });
});

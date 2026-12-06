// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";

const invokeMock = vi.hoisted(() => vi.fn());

vi.mock("@tauri-apps/api/core", () => ({
  invoke: (...args: unknown[]) => invokeMock(...args),
  isTauri: () => false,
}));

import {
  getSpeechService,
  resetSpeechServiceForTests,
  requiresOnDeviceRecognition,
} from "../../src/services/speech";
import { resolveSpeechServiceKind, type SpeechServiceKind } from "../../src/services/speech/platform";
import { NativeIosSpeechService } from "../../src/services/speech/nativeSpeechService";
import { StubSpeechService } from "../../src/services/speech/stubSpeechService";

describe("service index exports", () => {
  it("re-exports the on-device policy flag", () => {
    expect(requiresOnDeviceRecognition).toBe(true);
  });
});

describe("resolveSpeechServiceKind", () => {
  const cases: Array<{
    isTauri: boolean;
    platform: string;
    expected: SpeechServiceKind;
  }> = [
    { isTauri: false, platform: "web", expected: "stub" },
    { isTauri: true, platform: "ios", expected: "native-speech" },
    { isTauri: true, platform: "macos", expected: "web-speech" },
    { isTauri: true, platform: "windows", expected: "web-speech" },
  ];

  it.each(cases)(
    "picks $expected when isTauri=$isTauri and platform=$platform",
    ({ isTauri, platform, expected }) => {
      expect(resolveSpeechServiceKind({ isTauri, platform })).toBe(expected);
    },
  );
});

describe("SpeechService default resolver (desktop)", () => {
  beforeEach(() => {
    resetSpeechServiceForTests();
  });

  it("returns a stub recognizer without throwing at import time", () => {
    expect(() => getSpeechService()).not.toThrow();
    expect(getSpeechService().kind).toBe("stub");
  });
});

describe("StubSpeechService", () => {
  const service = new StubSpeechService();

  it("reports unavailable when no on-device recognizer is wired", async () => {
    await expect(service.isAvailable()).resolves.toEqual({
      available: false,
      reason: "on_device_unavailable",
    });
  });

  it("returns a typed fallback result instead of throwing", async () => {
    await expect(service.recognize("ನಮಸ್ತೊಂದಿಗಿರಿ")).resolves.toEqual({
      transcript: "",
      status: "unavailable",
      errorCode: "on_device_unavailable",
    });
  });
});

describe("NativeIosSpeechService", () => {
  const service = new NativeIosSpeechService();

  beforeEach(() => {
    invokeMock.mockReset();
    invokeMock.mockResolvedValue({ available: true });
  });

  it("asks the native plugin whether on-device recognition is available", async () => {
    await expect(service.isAvailable()).resolves.toEqual({ available: true });

    expect(invokeMock).toHaveBeenCalledWith("plugin:native-speech|is_available", {});
  });

  it("maps an unavailable native recognizer to a typed fallback", async () => {
    invokeMock.mockResolvedValue({ available: false, reason: "on_device_unavailable" });

    await expect(service.isAvailable()).resolves.toEqual({
      available: false,
      reason: "on_device_unavailable",
    });
  });

  it("returns the native recognition result for a phrase", async () => {
    invokeMock.mockResolvedValue({
      transcript: "ನಮಸ್ತೊಂದಿಗಿರಿ",
      confidence: 0.87,
      status: "recognized",
    });

    await expect(
      service.recognize("ನಮಸ್ತೊಂದಿಗಿರಿ", { language: "kn-IN" }),
    ).resolves.toEqual({
      transcript: "ನಮಸ್ತೊಂದಿಗಿರಿ",
      confidence: 0.87,
      status: "recognized",
    });

    expect(invokeMock).toHaveBeenCalledWith("plugin:native-speech|recognize", {
      phrase: "ನಮಸ್ತೊಂದಿಗಿರಿ",
      language: "kn-IN",
    });
  });
});

describe("NativeIosSpeechService failure modes map to typed fallbacks", () => {
  const service = new NativeIosSpeechService();

  beforeEach(() => {
    invokeMock.mockReset();
  });

  it("reports unknown availability when the native plugin call fails", async () => {
    invokeMock.mockRejectedValue(new Error("plugin unavailable"));

    await expect(service.isAvailable()).resolves.toEqual({
      available: false,
      reason: "unknown",
    });
  });

  it("maps a permission_denied availability reason", async () => {
    invokeMock.mockResolvedValue({ available: false, reason: "permission_denied" });

    await expect(service.isAvailable()).resolves.toEqual({
      available: false,
      reason: "permission_denied",
    });
  });

  it("returns a typed permission_denied fallback when recognition fails after permission denial", async () => {
    invokeMock.mockImplementation(async (cmd: string) => {
      if (cmd === "plugin:native-speech|is_available") {
        return { available: false, reason: "permission_denied" };
      }
      throw new Error("Speech recognition permission denied");
    });

    await expect(service.recognize("ನಮಸ್ತೊಂದಿಗಿರಿ")).resolves.toEqual({
      transcript: "",
      status: "unavailable",
      errorCode: "permission_denied",
    });
  });

  it("returns a typed on_device_unavailable fallback when the kn-IN model is unavailable", async () => {
    invokeMock.mockImplementation(async (cmd: string) => {
      if (cmd === "plugin:native-speech|is_available") {
        return { available: false, reason: "on_device_unavailable" };
      }
      throw new Error("on-device recognizer unavailable");
    });

    await expect(service.recognize("ನಮಸ್ತೊಂದಿಗಿರಿ")).resolves.toEqual({
      transcript: "",
      status: "unavailable",
      errorCode: "on_device_unavailable",
    });
  });

  it("maps a thrown busy error to a typed audio_engine_busy fallback", async () => {
    invokeMock.mockImplementation(async (cmd: string) => {
      if (cmd === "plugin:native-speech|is_available") return { available: true };
      throw new Error("Speech engine is busy");
    });

    await expect(service.recognize("ನಮಸ್ತೊಂದಿಗಿರಿ")).resolves.toEqual({
      transcript: "",
      status: "unavailable",
      errorCode: "audio_engine_busy",
    });
  });

  it("maps a thrown no-speech error to a typed no_speech_detected fallback", async () => {
    invokeMock.mockImplementation(async (cmd: string) => {
      if (cmd === "plugin:native-speech|is_available") return { available: true };
      throw new Error("No speech detected");
    });

    await expect(service.recognize("ನಮಸ್ತೊಂದಿಗಿರಿ")).resolves.toEqual({
      transcript: "",
      status: "unavailable",
      errorCode: "no_speech_detected",
    });
  });

  it("maps a thrown language error to a typed language_unavailable fallback", async () => {
    invokeMock.mockImplementation(async (cmd: string) => {
      if (cmd === "plugin:native-speech|is_available") return { available: true };
      throw new Error("Language not supported for kn-IN");
    });

    await expect(service.recognize("ನಮಸ್ತೊಂದಿಗಿರಿ")).resolves.toEqual({
      transcript: "",
      status: "unavailable",
      errorCode: "language_unavailable",
    });
  });

  it("normalizes a native result that reports an unavailable status", async () => {
    invokeMock.mockImplementation(async (cmd: string) => {
      if (cmd === "plugin:native-speech|is_available") return { available: true };
      return { transcript: "", status: "unavailable", errorCode: "on_device_unavailable" };
    });

    await expect(service.recognize("ನಮಸ್ತೊಂದಿಗಿರಿ")).resolves.toEqual({
      transcript: "",
      status: "unavailable",
      errorCode: "on_device_unavailable",
    });
  });
});

describe("airplane mode neutrality", () => {
  const service = new NativeIosSpeechService();

  beforeEach(() => {
    invokeMock.mockReset();
    Object.defineProperty(window.navigator, "onLine", {
      value: false,
      configurable: true,
    });
  });

  it("keeps the on-device availability path when offline", async () => {
    invokeMock.mockResolvedValue({ available: true });

    await expect(service.isAvailable()).resolves.toEqual({ available: true });
  });

  it("still recognizes a phrase when offline", async () => {
    invokeMock.mockResolvedValue({
      transcript: "ನಮಸ್ತೊಂದಿಗಿರಿ",
      confidence: 0.9,
      status: "recognized",
    });

    const result = await service.recognize("ನಮಸ್ತೊಂದಿಗಿರಿ", { language: "kn-IN" });
    expect(result.status).toBe("recognized");
    expect(result.transcript).toBe("ನಮಸ್ತೊಂದಿಗಿರಿ");
  });
});

describe("permission grant recovery", () => {
  const service = new NativeIosSpeechService();

  beforeEach(() => {
    invokeMock.mockReset();
  });

  it("recovers after permission is granted without recreating the service", async () => {
    invokeMock.mockResolvedValueOnce({ available: false, reason: "permission_denied" });

    await expect(service.isAvailable()).resolves.toEqual({
      available: false,
      reason: "permission_denied",
    });

    invokeMock.mockResolvedValue({ available: true });
    await expect(service.isAvailable()).resolves.toEqual({ available: true });
  });
});

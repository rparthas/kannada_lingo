// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";

const invokeMock = vi.hoisted(() => vi.fn());

vi.mock("@tauri-apps/api/core", () => ({
  invoke: (...args: unknown[]) => invokeMock(...args),
  isTauri: () => false,
}));

import { getSpeechService, resetSpeechServiceForTests } from "../../src/services/speech";
import { resolveSpeechServiceKind, type SpeechServiceKind } from "../../src/services/speech/platform";
import { NativeIosSpeechService } from "../../src/services/speech/nativeSpeechService";
import { StubSpeechService } from "../../src/services/speech/stubSpeechService";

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

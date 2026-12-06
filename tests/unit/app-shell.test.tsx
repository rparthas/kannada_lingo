// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, waitFor, screen } from "@testing-library/react";

const configureSpeechServiceMock = vi.hoisted(() => vi.fn());

vi.mock("../../src/services/speech", () => ({
  configureSpeechService: configureSpeechServiceMock,
}));

const tauriApiMock = vi.hoisted(() => {
  const base: Record<string, unknown> = {
    initApp: vi.fn().mockResolvedValue(undefined),
    getLearnerProfile: vi.fn().mockResolvedValue({ onboardingComplete: true }),
    getHomeSummary: vi.fn().mockResolvedValue(undefined),
  };
  return new Proxy(base, {
    get(target, prop) {
      if (prop in target) return target[prop as string];
      return vi.fn().mockResolvedValue(undefined);
    },
  });
});

vi.mock("../../src/services/api/tauri", () => ({
  tauriApi: tauriApiMock,
}));

import { AppShell } from "../../src/app/AppShell";

afterEach(cleanup);

describe("AppShell boot", () => {
  it("configures the speech service alongside the audio service", async () => {
    render(<AppShell />);

    await waitFor(() => expect(configureSpeechServiceMock).toHaveBeenCalled());
    expect(screen.getByText("Today")).toBeTruthy();
  });
});

// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

const tauriApiMock = vi.hoisted(() => ({
  getReviewQueue: vi.fn(),
  getItemScheduleState: vi.fn(),
  recordExerciseAttempt: vi.fn().mockResolvedValue(undefined),
  recordSpeakingAttempt: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("../../src/services/api/tauri", () => ({
  tauriApi: tauriApiMock,
}));

const audio = vi.hoisted(() => ({
  startRecording: vi.fn(),
  stopRecording: vi.fn(),
  playLearnerRecording: vi.fn(),
  deleteRecording: vi.fn(),
  listRecordings: vi.fn(),
  getInterruptedRecording: vi.fn(),
  onInterruption: vi.fn(() => () => {}),
}));

vi.mock("../../src/services/audio", () => ({
  getAudioService: () => audio,
}));

import { SpeakingPracticeScreen } from "../../src/features/speaking/SpeakingPracticeScreen";

beforeEach(() => {
  window.localStorage.clear();
  tauriApiMock.getReviewQueue.mockResolvedValue([
    {
      learningItemId: "item-1",
      kannadaText: "ಧನ್ಯವಾದ",
      transliteration: "dhanyavāda",
      englishMeaning: "Thank you",
      nextReviewAt: "2026-01-01T00:00:00Z",
      acceptedAnswers: [],
    },
  ]);
  tauriApiMock.getItemScheduleState.mockResolvedValue({
    easeFactor: 2.5,
    intervalDays: 0,
    repetitions: 0,
    masteryStatus: "new",
  });
  tauriApiMock.recordExerciseAttempt.mockResolvedValue(undefined);
  tauriApiMock.recordSpeakingAttempt.mockResolvedValue(undefined);
  audio.startRecording.mockReset().mockResolvedValue(undefined);
  audio.stopRecording.mockReset().mockResolvedValue({
    filePath: "/docs/take-1.m4a",
    durationMs: 1200,
  });
  audio.playLearnerRecording.mockReset().mockResolvedValue(undefined);
  audio.deleteRecording.mockReset().mockResolvedValue(undefined);
  audio.listRecordings.mockReset().mockResolvedValue([]);
  audio.getInterruptedRecording.mockReset().mockResolvedValue(null);
  audio.onInterruption.mockReset().mockReturnValue(() => {});
});

afterEach(cleanup);

async function findButton(name: string) {
  return await screen.findByRole("button", { name }, undefined, { timeout: 4000 });
}

async function recordTakeAndRate() {
  fireEvent.click(await findButton("Record"));
  await findButton("Stop");
  fireEvent.click(screen.getByRole("button", { name: "Stop" }));
  await findButton("I understood it — rate how it felt");
  fireEvent.click(screen.getByRole("button", { name: "I understood it — rate how it felt" }));
  fireEvent.click(await findButton("Good"));
  await waitFor(() => expect(tauriApiMock.recordSpeakingAttempt).toHaveBeenCalled());
}

describe("SpeakingPracticeScreen take association", () => {
  it("keeps all phrase text hidden until a recording has been saved", async () => {
    render(
      <MemoryRouter>
        <SpeakingPracticeScreen />
      </MemoryRouter>,
    );

    await findButton("Record");

    expect(screen.queryByText(/ಧನ್ಯವಾದ/)).toBeNull();
    expect(screen.queryByText(/dhanyavāda/)).toBeNull();
    expect(screen.queryByText(/Thank you/)).toBeNull();
  });

  it("records the speaking attempt with the recorded take id and phrase", async () => {
    render(
      <MemoryRouter>
        <SpeakingPracticeScreen />
      </MemoryRouter>,
    );

    await recordTakeAndRate();

    expect(audio.stopRecording).toHaveBeenCalled();
    expect(tauriApiMock.recordSpeakingAttempt).toHaveBeenCalledTimes(1);
    const input = tauriApiMock.recordSpeakingAttempt.mock.calls[0][0];
    expect(input.learningItemId).toBe("item-1");
    expect(input.takeId).toBe("/docs/take-1.m4a");
    expect(input.revealedText).toBe("ಧನ್ಯವಾದ");
    expect(input.selfRating).toBe(4);
    expect(tauriApiMock.recordExerciseAttempt).toHaveBeenCalledWith(
      expect.objectContaining({
        easeFactor: expect.any(Number),
        intervalDays: 1,
        repetitions: 1,
        masteryStatus: "reviewing",
      }),
    );
  });
});

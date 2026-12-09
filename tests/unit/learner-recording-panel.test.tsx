// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";

const audio = vi.hoisted(() => ({
  startRecording: vi.fn(),
  stopRecording: vi.fn(),
  playLearnerRecording: vi.fn(),
  deleteRecording: vi.fn(),
  listRecordings: vi.fn(),
  getInterruptedRecording: vi.fn(),
  onInterruption: vi.fn(),
}));

vi.mock("../../src/services/audio", () => ({
  getAudioService: () => audio,
}));

import { LearnerRecordingPanel } from "../../src/components/audio/LearnerRecordingPanel";

beforeEach(() => {
  window.localStorage.clear();
  audio.startRecording.mockReset().mockResolvedValue(undefined);
  audio.stopRecording
    .mockReset()
    .mockResolvedValue({ filePath: "/docs/take-1.m4a", durationMs: 1200 });
  audio.playLearnerRecording.mockReset().mockResolvedValue(undefined);
  audio.deleteRecording.mockReset().mockResolvedValue(undefined);
  audio.listRecordings.mockReset().mockResolvedValue([]);
  audio.getInterruptedRecording.mockReset().mockResolvedValue(null);
  audio.onInterruption.mockReset().mockReturnValue(() => {});
});

afterEach(cleanup);

async function recordOnce() {
  fireEvent.click(screen.getByRole("button", { name: "Record" }));
  await screen.findByRole("button", { name: "Stop" });
  fireEvent.click(screen.getByRole("button", { name: "Stop" }));
  // Wait for recording to complete and "Play my recording" to appear
  await screen.findByRole("button", { name: "Play my recording" });
  return screen.getByRole("button", { name: "Play my recording" });
}

describe("LearnerRecordingPanel", () => {
  it("supports record → play → retry without losing the last take", async () => {
    render(<LearnerRecordingPanel />);

    const play = await recordOnce();
    expect(audio.startRecording).toHaveBeenCalledTimes(1);
    expect(audio.stopRecording).toHaveBeenCalledTimes(1);

    fireEvent.click(play);
    await waitFor(() =>
      expect(audio.playLearnerRecording).toHaveBeenCalledWith("/docs/take-1.m4a"),
    );

    fireEvent.click(screen.getByRole("button", { name: "Record again" }));
    await screen.findByRole("button", { name: "Stop" });
    expect(audio.startRecording).toHaveBeenCalledTimes(2);
    expect(audio.deleteRecording).not.toHaveBeenCalled();

    // The previous take stays replayable, but not while the mic is hot.
    expect(
      (screen.getByRole("button", { name: "Play my recording" }) as HTMLButtonElement)
        .disabled,
    ).toBe(true);
  });

  it("preserves the last take when navigating away and back", async () => {
    const { unmount } = render(<LearnerRecordingPanel />);

    const play = await recordOnce();
    expect((play as HTMLButtonElement).disabled).toBe(false);
    unmount();

    render(<LearnerRecordingPanel />);
    const restored = await screen.findByRole("button", { name: "Play my recording" });
    expect((restored as HTMLButtonElement).disabled).toBe(false);
    fireEvent.click(restored);
    await waitFor(() =>
      expect(audio.playLearnerRecording).toHaveBeenCalledWith("/docs/take-1.m4a"),
    );
  });

  it("does not restore a take saved for a different phrase", async () => {
    const { unmount } = render(<LearnerRecordingPanel recordingKey="phrase-rendu" />);

    await recordOnce();
    unmount();

    render(<LearnerRecordingPanel recordingKey="phrase-bere-vaate" />);
    await screen.findByRole("button", { name: "Record" });
    expect(screen.queryByRole("button", { name: "Play my recording" })).toBeNull();
  });

  it("deletes the current take exactly once", async () => {
    render(<LearnerRecordingPanel />);

    await recordOnce();
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));

    await waitFor(() =>
      expect(audio.deleteRecording).toHaveBeenCalledWith("/docs/take-1.m4a"),
    );
    expect(audio.deleteRecording).toHaveBeenCalledTimes(1);
    expect(await screen.findByText("Recording deleted.")).toBeTruthy();
  });

  it("surfaces an interrupted take as playable once the native layer reports it", async () => {
    audio.getInterruptedRecording.mockResolvedValue({
      filePath: "/docs/interrupted.m4a",
      durationMs: 900,
    });
    render(<LearnerRecordingPanel />);

    const play = await screen.findByRole("button", { name: "Play my recording" });
    expect((play as HTMLButtonElement).disabled).toBe(false);
    fireEvent.click(play);
    await waitFor(() =>
      expect(audio.playLearnerRecording).toHaveBeenCalledWith("/docs/interrupted.m4a"),
    );
  });

  it("shows the native permission guidance and keeps the panel usable", async () => {
    audio.startRecording.mockRejectedValue(
      new Error(
        "Microphone access is off. Open Settings → Kannada Quest and turn on Microphone, then try again.",
      ),
    );
    render(<LearnerRecordingPanel />);

    fireEvent.click(screen.getByRole("button", { name: "Record" }));

    expect(
      await screen.findByText(/Open Settings → Kannada Quest/),
    ).toBeTruthy();
    expect(screen.getByRole("button", { name: "Record" })).toBeTruthy();
  });

  it("reports a failed stop and returns to the idle state", async () => {
    audio.stopRecording.mockRejectedValue(new Error("Could not save recording."));
    render(<LearnerRecordingPanel />);

    fireEvent.click(screen.getByRole("button", { name: "Record" }));
    await screen.findByRole("button", { name: "Stop" });
    fireEvent.click(screen.getByRole("button", { name: "Stop" }));

    expect(await screen.findByText("Could not save recording.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Record" })).toBeTruthy();
  });

  it("re-records without losing the current phrase after a mic denial and grant", async () => {
    audio.startRecording.mockRejectedValueOnce(
      new Error(
        "Microphone access is off. Open Settings → Kannada Quest and turn on Microphone, then try again.",
      ),
    );
    render(<LearnerRecordingPanel />);

    fireEvent.click(screen.getByRole("button", { name: "Record" }));
    expect(await screen.findByText(/Open Settings → Kannada Quest/)).toBeTruthy();

    // Learner grants the microphone in Settings and retries.
    audio.startRecording.mockResolvedValue(undefined);
    fireEvent.click(screen.getByRole("button", { name: "Record" }));
    await screen.findByRole("button", { name: "Stop" });
    fireEvent.click(screen.getByRole("button", { name: "Stop" }));
    await screen.findByRole("button", { name: "Play my recording" });
  });
});

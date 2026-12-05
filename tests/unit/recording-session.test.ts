import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RecordingSession } from "../../src/services/recording/session";
import type { RecordingResult } from "../../src/services/audio/types";

describe("RecordingSession", () => {
  let session: RecordingSession;
  let stateChanges: any[] = [];
  let mockStartRecording: vi.Mock;
  let mockStopRecording: vi.Mock;
  let mockDeleteRecording: vi.Mock;

  beforeEach(() => {
    stateChanges = [];
    mockStartRecording = vi.fn().mockResolvedValue(undefined);
    mockStopRecording = vi.fn().mockResolvedValue({ filePath: "/docs/take.m4a", durationMs: 1200 });
    mockDeleteRecording = vi.fn().mockResolvedValue(undefined);

    session = new RecordingSession({
      onStateChange: (state) => stateChanges.push(state),
    });
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  it("starts in idle state", () => {
    expect(session.getState().status).toBe("idle");
    expect(session.canRecord()).toBe(true);
  });

  it("transitions to recording on startRecording", async () => {
    await session.startRecording(mockStartRecording);
    expect(session.getState().status).toBe("recording");
    expect(stateChanges.find((s) => s.status === "recording")).toBeTruthy();
  });

  it("transitions to completed on stopRecording", async () => {
    await session.startRecording(mockStartRecording);
    const result = await session.stopRecording(mockStopRecording);
    expect(session.getState().status).toBe("completed");
    expect(result.filePath).toBe("/docs/take.m4a");
    expect(result.durationMs).toBe(1200);
  });

  it("prevents stop when not recording", async () => {
    await session.startRecording(mockStartRecording);
    await session.stopRecording(mockStopRecording);
    // Second stop should throw because no longer recording
    await expect(session.stopRecording(mockStopRecording)).rejects.toThrow("No recording in progress");
  });

  it("discards zero-duration recordings", async () => {
    mockStopRecording.mockResolvedValueOnce({ filePath: "/docs/take.m4a", durationMs: 0 });
    await session.startRecording(mockStartRecording);
    await expect(session.stopRecording(mockStopRecording)).rejects.toThrow("Recording too short");
    expect(session.getState().status).toBe("idle");
  });

  it("cleans up previous take on startNewRecording", async () => {
    await session.startRecording(mockStartRecording);
    await session.stopRecording(mockStopRecording);
    expect(session.getState().status).toBe("completed");

    await session.startNewRecording(mockStartRecording, mockDeleteRecording);
    expect(mockDeleteRecording).toHaveBeenCalledWith("/docs/take.m4a");
    expect(session.getState().status).toBe("recording");
  });

  it("handles interruption by preserving recording", async () => {
    await session.startRecording(mockStartRecording);
    session.handleInterruption("call");
    // State should still be recording until stopRecording is called
    expect(session.getState().status).toBe("recording");
  });

  it("cleans up orphaned learner takes older than the retention window", async () => {
    const stalePath = "/docs/learner_1000_stale.m4a";
    const recentPath = `/docs/learner_${Date.now()}_recent.m4a`;
    const listFn = vi.fn().mockResolvedValue([stalePath, recentPath]);
    const deleteFn = vi.fn().mockResolvedValue(undefined);

    const cleaned = await RecordingSession.cleanupOrphanedTakes(listFn, deleteFn, 7 * 24 * 60 * 60 * 1000);

    expect(cleaned).toBe(1);
    expect(deleteFn).toHaveBeenCalledWith(stalePath);
    expect(deleteFn).not.toHaveBeenCalledWith(recentPath);
  });

  it("keeps takes within the retention window", async () => {
    const recentPath = `/docs/learner_${Date.now()}_recent.m4a`;
    const listFn = vi.fn().mockResolvedValue([recentPath]);
    const deleteFn = vi.fn().mockResolvedValue(undefined);

    const cleaned = await RecordingSession.cleanupOrphanedTakes(listFn, deleteFn, 7 * 24 * 60 * 60 * 1000);

    expect(cleaned).toBe(0);
    expect(deleteFn).not.toHaveBeenCalled();
  });
});
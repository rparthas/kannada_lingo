import type { RecordingResult } from "../audio/types";

/**
 * Recording session state machine.
 * Ensures reliable recording lifecycle management with proper cleanup.
 */
export type RecordingState =
  | { status: "idle" }
  | { status: "recording"; startTime: number; filePath: string }
  | { status: "paused"; filePath: string; durationMs: number }
  | { status: "completed"; filePath: string; durationMs: number }
  | { status: "error"; message: string };

export interface RecordingSessionCallbacks {
  onStateChange?: (state: RecordingState) => void;
  onInterruption?: (reason: "call" | "siri" | "headphoneUnplug" | "background") => void;
  onError?: (error: Error) => void;
}

export class RecordingSession {
  private state: RecordingState = { status: "idle" };
  private callbacks: RecordingSessionCallbacks = {};
  private stopRequested = false;
  private doubleTapTimeout: ReturnType<typeof setTimeout> | null = null;
  private readonly DOUBLE_TAP_WINDOW_MS = 300;

  constructor(callbacks: RecordingSessionCallbacks = {}) {
    this.callbacks = callbacks;
  }

  getState(): RecordingState {
    return this.state;
  }

  isRecording(): boolean {
    return this.state.status === "recording";
  }

  canRecord(): boolean {
    return this.state.status === "idle" || this.state.status === "completed";
  }

  async startRecording(startFn: () => Promise<void>): Promise<void> {
    if (!this.canRecord()) {
      throw new Error("Recording already in progress or invalid state");
    }

    // Generate unique file path to avoid overwriting
    const filePath = this.generateFilePath();

    this.transition({ status: "recording", startTime: Date.now(), filePath });

    try {
      await startFn();
    } catch (error) {
      this.transition({ status: "error", message: error instanceof Error ? error.message : "Recording failed" });
      throw error;
    }
  }

  async stopRecording(stopFn: () => Promise<RecordingResult>): Promise<RecordingResult> {
    if (this.state.status !== "recording") {
      throw new Error("No recording in progress");
    }

    // Double-tap protection: ignore rapid second stop
    if (this.doubleTapTimeout) {
      clearTimeout(this.doubleTapTimeout);
      this.doubleTapTimeout = null;
      throw new Error("Double-tap ignored");
    }

    this.doubleTapTimeout = setTimeout(() => {
      this.doubleTapTimeout = null;
    }, this.DOUBLE_TAP_WINDOW_MS);

    try {
      const result = await stopFn();

      // Discard zero-duration recordings
      if (result.durationMs <= 0) {
        this.transition({ status: "idle" });
        throw new Error("Recording too short, discarded");
      }

      this.transition({
        status: "completed",
        filePath: result.filePath,
        durationMs: result.durationMs,
      });

      return result;
    } catch (error) {
      if (this.state.status === "recording") {
        this.transition({ status: "idle" });
      }
      throw error;
    }
  }

  /**
   * Called when an interruption occurs (call, Siri, background, headphone unplug).
   * Preserves the current recording if audio was already captured.
   */
  handleInterruption(reason: "call" | "siri" | "headphoneUnplug" | "background"): void {
    if (this.state.status === "recording") {
      // Recording interrupted - preserve what we have
      this.callbacks.onInterruption?.(reason);
      // The native layer will stop recording and return the partial file
      // We'll get the result via stopRecording
    } else if (this.state.status === "completed") {
      // Playback interrupted - pause playback
      this.callbacks.onInterruption?.(reason);
    }
  }

  /**
   * Called when returning from interruption (app foreground, headphone replug).
   * Resumes state as appropriate.
   */
  handleInterruptionEnd(): void {
    // State is preserved by the session machine
    // UI can check getState() to restore controls
  }

  /**
   * Cleans up the current take (deletes file, resets state).
   * Used when user explicitly discards or starts a new recording.
   */
  async cleanup(deleteFn: (filePath: string) => Promise<void>): Promise<void> {
    console.log("[RecordingSession] cleanup called, current state:", this.state.status);
    if (this.state.status === "completed" && this.state.filePath) {
      await deleteFn(this.state.filePath);
    }
    this.transition({ status: "idle" });
  }

  /**
   * Starts a new recording, cleaning up the previous take if any.
   * Ensures second recording never overwrites first file.
   */
  async startNewRecording(
    startFn: () => Promise<RecordingResult>,
    deleteFn: (filePath: string) => Promise<void>
  ): Promise<void> {
    if (this.state.status === "completed") {
      await this.cleanup(deleteFn);
    }
    await this.startRecording(startFn);
  }

  private transition(newState: RecordingState): void {
    this.state = newState;
    console.log("[RecordingSession] transition to:", newState.status);
    this.callbacks.onStateChange?.(newState);
  }

  private generateFilePath(): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 8);
    return `learner_${timestamp}_${random}.m4a`;
  }

  /**
   * Orphaned take cleanup - removes files older than retention period.
   * Called periodically (e.g., on app launch).
   */
  static async cleanupOrphanedTakes(
    listFn: () => Promise<string[]>,
    deleteFn: (filePath: string) => Promise<void>,
    maxAgeMs: number = 7 * 24 * 60 * 60 * 1000 // 7 days
  ): Promise<number> {
    const files = await listFn();
    const now = Date.now();
    let cleaned = 0;

    for (const filePath of files) {
      try {
        // Extract timestamp from filename: learner_<timestamp>_<random>.m4a
        const match = filePath.match(/learner_(\d+)_/);
        if (match) {
          const fileTime = parseInt(match[1], 10);
          if (now - fileTime > maxAgeMs) {
            await deleteFn(filePath);
            cleaned++;
          }
        }
      } catch {
        // Ignore errors for individual files
      }
    }

    return cleaned;
  }
}
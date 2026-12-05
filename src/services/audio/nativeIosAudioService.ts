import { invoke } from "@tauri-apps/api/core";
import type {
  AudioAssetRef,
  AudioService,
  PlaybackSpeed,
  RecordingResult,
} from "./types";

async function resolveAbsolutePath(relativePath: string): Promise<string> {
  return invoke<string>("resolve_resource_path", { relativePath });
}

function invokeNative<T>(command: string, args: Record<string, unknown> = {}): Promise<T> {
  return invoke<T>(`plugin:native-audio|${command}`, args);
}

export class NativeIosAudioService implements AudioService {
  private interruptionCallback?: (reason: "call" | "siri" | "headphoneUnplug" | "background") => void;

  async play(asset: AudioAssetRef, speed: PlaybackSpeed = "normal"): Promise<void> {
    if (!asset.relativePath) return;
    const filePath = await resolveAbsolutePath(asset.relativePath);
    const effectiveSpeed =
      speed === "slow" && asset.speakingSpeed === "normal" ? "slow" : "normal";
    await invokeNative("play_phrase", {
      request: { filePath, speed: effectiveSpeed },
    });
  }

  async pause(): Promise<void> {
    await invokeNative("pause_playback");
  }

  async startRecording(): Promise<void> {
    await invokeNative("start_recording");
  }

  async stopRecording(): Promise<RecordingResult> {
    const result = await invokeNative<{ filePath: string; durationMs: number }>(
      "stop_recording",
    );
    return { filePath: result.filePath, durationMs: result.durationMs };
  }

  async playLearnerRecording(filePath: string): Promise<void> {
    await invokeNative("play_learner_recording", {
      request: { filePath },
    });
  }

  async deleteRecording(filePath: string): Promise<void> {
    await invokeNative("delete_recording", { filePath });
  }

  async listRecordings(): Promise<string[]> {
    return invokeNative<string[]>("list_recordings");
  }

  async getInterruptedRecording(): Promise<{ filePath: string; durationMs: number } | null> {
    try {
      return await invokeNative("get_interrupted_recording");
    } catch {
      return null;
    }
  }

  onInterruption(callback: (reason: "call" | "siri" | "headphoneUnplug" | "background") => void): () => void {
    this.interruptionCallback = callback;
    // Register with native plugin
    invokeNative("register_interruption_handler").catch(() => {
      // Native handler not available, callback will not fire
    });
    return () => {
      this.interruptionCallback = undefined;
    };
  }

  /** Called by native layer when interruption occurs */
  _notifyInterruption(reason: "call" | "siri" | "headphoneUnplug" | "background"): void {
    this.interruptionCallback?.(reason);
  }
}
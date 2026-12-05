import { useEffect, useRef, useState } from "react";
import { getAudioService, resetAudioServiceForTests } from "../../services/audio";
import { RecordingSession, type RecordingState } from "../../services/recording/session";

interface Props {
  onRecorded?: (filePath: string) => void;
  /** For testing: inject a mock audio service */
  testAudioService?: ReturnType<typeof getAudioService>;
}

export function LearnerRecordingPanel({ onRecorded, testAudioService }: Props) {
  const audioService = testAudioService ?? getAudioService();
  const sessionRef = useRef<RecordingSession | null>(null);
  const [state, setState] = useState<RecordingState>({ status: "idle" });
  const [message, setMessage] = useState<string | null>(null);
  const [lastPath, setLastPath] = useState<string | null>(null);
  const cleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    console.log("[LearnerRecordingPanel] useEffect creating session");
    const session = new RecordingSession({
      onStateChange: (newState) => {
        console.log("[LearnerRecordingPanel] onStateChange:", newState.status);
        setState(newState);
        if (newState.status === "completed") {
          setLastPath(newState.filePath);
          setMessage("Saved your take locally (not uploaded).");
          onRecorded?.(newState.filePath);
        } else if (newState.status === "error") {
          setMessage(newState.message);
        }
      },
      onInterruption: (reason) => {
        handleInterruption(reason);
      },
    });
    sessionRef.current = session;

    // Register for interruption notifications from native layer
    if (!testAudioService && "onInterruption" in audioService && typeof audioService.onInterruption === "function") {
      cleanupRef.current = (audioService as any).onInterruption?.((reason: string) => {
        session.handleInterruption(reason as any);
      });
    }

    // Check for interrupted recording on mount
    checkInterruptedRecording();

    return () => {
      console.log("[LearnerRecordingPanel] useEffect cleanup");
      cleanupRef.current?.();
      sessionRef.current = null;
    };
  }, [audioService, onRecorded, testAudioService]);

  async function checkInterruptedRecording() {
    console.log("[LearnerRecordingPanel] checkInterruptedRecording");
    try {
      // @ts-expect-error - native method
      const result = await audioService.getInterruptedRecording?.();
      console.log("[LearnerRecordingPanel] getInterruptedRecording result:", result);
      if (result?.filePath) {
        setLastPath(result.filePath);
        setMessage("Recording interrupted — your take was saved.");
      }
    } catch {
      // No interrupted recording
    }
  }

  function handleInterruption(reason: "call" | "siri" | "headphoneUnplug" | "background") {
    const messages: Record<string, string> = {
      call: "Recording paused — incoming call detected.",
      siri: "Recording paused — Siri activated.",
      headphoneUnplug: "Playback paused — headphones unplugged.",
      background: "Recording paused — app moved to background.",
    };
    setMessage(messages[reason]);
  }

  async function start() {
    console.log("[LearnerRecordingPanel] start() called", new Error().stack);
    setMessage(null);
    try {
      const session = sessionRef.current;
      if (!session) {
        console.log("[LearnerRecordingPanel] no session");
        return;
      }

      // Clean up previous take if starting new
      await session.startNewRecording(
        () => audioService.startRecording(),
        (filePath) => audioService.deleteRecording(filePath)
      );
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Could not start recording.");
    }
  }

  async function stop() {
    console.log("[LearnerRecordingPanel] stop() called");
    const session = sessionRef.current;
    if (!session) return;

    try {
      const result = await session.stopRecording(() => audioService.stopRecording());
      setLastPath(result.filePath);
      onRecorded?.(result.filePath);
      setMessage("Saved your take locally (not uploaded).");
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Could not save recording.";
      // Ignore double-tap error
      if (msg !== "Double-tap ignored") {
        setMessage(msg);
      }
    }
  }

  async function playTake() {
    const path = state.status === "completed" ? state.filePath : lastPath;
    if (!path) return;
    setMessage(null);
    try {
      await audioService.playLearnerRecording(path);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Could not play your recording.");
    }
  }

  async function deleteTake() {
    const path = state.status === "completed" ? state.filePath : lastPath;
    if (!path) return;
    try {
      await audioService.deleteRecording(path);
      if (sessionRef.current) {
        await sessionRef.current.cleanup(audioService.deleteRecording);
      }
      setLastPath(null);
      setMessage("Recording deleted.");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Could not delete recording.");
    }
  }

  const isRecording = state.status === "recording";
  const hasTake = state.status === "completed" || !!lastPath;

  return (
    <div className="rounded-2xl border border-dashed border-stone-300 bg-stone-50 p-4 space-y-3">
      <p className="text-sm font-medium text-stone-800">Your pronunciation</p>
      <p className="text-xs text-stone-500">
        Microphone is used only while you record. Your recordings never leave this device.
        On iPhone, playback pauses when the screen locks or headphones are unplugged.
      </p>
      <div className="flex flex-wrap gap-2">
        {!isRecording ? (
          <>
            <button
              key="record-btn"
              type="button"
              className="rounded-xl bg-stone-900 px-4 py-2 text-sm font-semibold text-white"
              onClick={() => void start()}
            >
              {hasTake ? "Record again" : "Record"}
            </button>
            {hasTake && (
              <>
                <button
                  key="play-btn"
                  type="button"
                  className="rounded-xl border border-stone-200 px-4 py-2 text-sm disabled:opacity-50"
                  disabled={isRecording}
                  onClick={() => void playTake()}
                >
                  Play my recording
                </button>
                <button
                  key="delete-btn"
                  type="button"
                  className="rounded-xl border border-red-200 text-red-700 px-4 py-2 text-sm"
                  onClick={() => void deleteTake()}
                >
                  Delete
                </button>
              </>
            )}
          </>
        ) : (
          <button
            key="stop-btn"
            type="button"
            className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white"
            onClick={() => void stop()}
          >
            Stop
          </button>
        )}
      </div>
      {isRecording ? (
        <p className="text-sm text-red-700 animate-pulse">Recording…</p>
      ) : null}
      <p className="text-sm text-stone-600" aria-live="polite">
        {message}
      </p>
    </div>
  );
}

/** @internal Test helper — reset audio service singleton */
export function __resetAudioServiceForTests() {
  resetAudioServiceForTests();
}
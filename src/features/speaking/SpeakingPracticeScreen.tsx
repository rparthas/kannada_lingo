import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { LearnerRecordingPanel } from "../../components/audio/LearnerRecordingPanel";
import {
  advanceToNextPhrase,
  completePhrase,
  createSpeakingSession,
  requestRetry,
  speakingAttemptRecordInput,
  takeSaved,
  type SpeakingSessionState,
} from "../../domain/speaking";
import {
  selfRatingToReviewGrade,
  type SpeakingSelfRating,
} from "../../domain/speaking";
import { scheduleReview, type ReviewGrade } from "../../domain/revision/sm2";
import type { SpeechEvaluationResult } from "../../domain/speech/evaluate";
import { xpForExercise } from "../../domain/progress/xp";
import { tauriApi, type ReviewQueueItem } from "../../services/api/tauri";

const GRADES: { label: string; value: number }[] = [
  { label: "Again", value: 1 },
  { label: "Hard", value: 3 },
  { label: "Good", value: 4 },
  { label: "Easy", value: 5 },
];

export function SpeakingPracticeScreen() {
  const [session, setSession] = useState<SpeakingSessionState>(() =>
    createSpeakingSession(`speaking-${Date.now()}`, 5),
  );
  const [phase, setPhase] = useState<string>(session.phase);
  const [queue, setQueue] = useState<ReviewQueueItem[]>([]);
  const [active, setActive] = useState<ReviewQueueItem | null>(null);

  useEffect(() => {
    void tauriApi.getReviewQueue().then((items) => {
      setQueue(items);
      setActive(items[0] ?? null);
    });
  }, []);

  const persistAttempt = useCallback(
    async (grade: number, revealedText: string, evaluation?: SpeechEvaluationResult) => {
      if (!active) return;
      const prior = await tauriApi.getItemScheduleState(active.learningItemId);
      const schedule = scheduleReview(
        {
          easeFactor: prior.easeFactor,
          intervalDays: prior.intervalDays,
          repetitions: prior.repetitions,
        },
        grade as ReviewGrade,
      );
      const xp = xpForExercise(active.exerciseType ?? "english_to_kannada", true);
      await tauriApi.recordExerciseAttempt({
        exerciseId: active.exerciseId ?? "speaking-practice",
        learningItemId: active.learningItemId,
        isCorrect: grade >= 3,
        responseJson: { mode: "speaking", selfRating: grade, revealedText },
        selfAssessed: true,
        xpAmount: xp,
        easeFactor: schedule.easeFactor,
        intervalDays: schedule.nextIntervalDays,
        repetitions: schedule.repetitions,
        masteryStatus: schedule.masteryStatus,
      });
      await tauriApi.recordSpeakingAttempt(
        speakingAttemptRecordInput({
          learningItemId: active.learningItemId,
          sessionId: session.sessionId,
          takeId: session.takeId,
          selfRating: grade,
          revealedText,
          evaluation,
        }),
      );
    },
    [active, session],
  );

  const handleTakeSaved = useCallback(() => {
    setSession((current) => {
      const next = takeSaved(current);
      setPhase(next.phase);
      return next;
    });
  }, []);

  const handleRetry = useCallback(() => {
    setSession((current) => {
      const next = requestRetry(current);
      setPhase(next.phase);
      return next;
    });
  }, []);

  const handleRate = useCallback(
    async (selfRating: SpeakingSelfRating) => {
      const grade = selfRatingToReviewGrade(selfRating);
      const revealedText = active?.kannadaText ?? "";
      const after = completePhrase(session);
      setSession(after);
      setPhase(after.phase);
      await persistAttempt(grade, revealedText);
      const advanced = advanceToNextPhrase(after);
      setSession(advanced);
      setPhase(advanced.phase);
      const index = queue.findIndex((item) => item.learningItemId === active?.learningItemId);
      setActive(queue[index + 1] ?? null);
    },
    [active, persistAttempt, queue, session],
  );

  if (!active) {
    return (
      <div className="mx-auto max-w-3xl px-4 pb-28 pt-4">
        <h1 className="text-2xl font-bold text-stone-900">Speaking</h1>
        <p className="mt-8 rounded-2xl bg-white p-6 text-stone-600 ring-1 ring-stone-200">
          Nothing due right now. Complete a lesson to start scheduling speaking practice.
        </p>
      </div>
    );
  }

  const revealed = phase === "replay" || phase === "rate" || phase === "complete";

  return (
    <div className="mx-auto max-w-3xl px-4 pb-28 pt-4">
      <h1 className="text-2xl font-bold text-stone-900">Speaking</h1>
      <p className="mt-1 text-stone-600">
        Phrase {session.phraseIndex + 1} of {session.totalPhrases} · {active.englishMeaning}
      </p>

      {(phase === "intro" || phase === "retry" || phase === "recording") && (
        <section className="mt-6 rounded-2xl bg-white p-5 ring-1 ring-stone-200">
          {/* Audio-first phase: no script/transliteration until the take is reviewed (#12). */}
          <LearnerRecordingPanel onRecorded={handleTakeSaved} />
        </section>
      )}

      {phase === "replay" && (
        <section className="mt-6 space-y-4 rounded-2xl bg-white p-5 ring-1 ring-stone-200">
          <button
            type="button"
            className="w-full rounded-xl bg-stone-900 py-3 font-semibold text-white"
            onClick={handleRetry}
          >
            Retry recording
          </button>
          <button
            type="button"
            className="w-full rounded-xl bg-amber-500 py-3 font-semibold text-white"
            onClick={() => void handleRate(selfRatingToReviewGrade(4) as SpeakingSelfRating)}
          >
            I understood it — rate how it felt
          </button>
        </section>
      )}

      {phase === "rate" && (
        <section className="mt-6 space-y-4 rounded-2xl bg-white p-5 ring-1 ring-stone-200">
          <p className="text-sm text-stone-600">How did that feel?</p>
          <div className="flex flex-wrap gap-2">
            {GRADES.map((g) => (
              <button
                key={g.value}
                type="button"
                className="flex-1 rounded-xl border border-stone-300 py-2 text-sm font-medium"
                onClick={() => void handleRate(g.value as SpeakingSelfRating)}
              >
                {g.label}
              </button>
            ))}
          </div>
        </section>
      )}

      {phase === "complete" && (
        <section className="mt-6 space-y-4 rounded-2xl bg-white p-5 ring-1 ring-stone-200">
          <button
            type="button"
            className="w-full rounded-xl bg-stone-900 py-3 font-semibold text-white"
            onClick={() => setSession(advanceToNextPhrase(session))}
          >
            Next phrase
          </button>
        </section>
      )}

      {revealed && (
        <p className="mt-4 text-sm text-stone-500">
          {active.kannadaText} · {active.transliteration} · {active.englishMeaning}
        </p>
      )}

      <Link
        to={`/phrase/${active.learningItemId}`}
        className="mt-4 inline-block text-sm text-amber-800 underline"
      >
        Phrase details
      </Link>
    </div>
  );
}

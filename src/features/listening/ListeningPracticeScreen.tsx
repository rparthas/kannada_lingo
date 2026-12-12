import { useState } from "react";
import type { Dialogue } from "../../domain/content/validate";
import { getAudioService } from "../../services/audio";
import type { PlaybackSpeed } from "../../services/audio";

interface Props {
  dialogue: Dialogue;
}

export function ListeningPracticeScreen({ dialogue }: Props) {
  const [answer, setAnswer] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [speed, setSpeed] = useState<PlaybackSpeed>("normal");

  async function playTurn(index: number) {
    const turn = dialogue.turns[index];
    await getAudioService().play(
      {
        learningItemId: `${dialogue.id}-turn-${index + 1}`,
        relativePath: turn.audio[speed],
        source: "human",
        speakingSpeed: speed,
      },
      speed,
    );
  }

  return (
    <main className="mx-auto max-w-3xl space-y-5 px-4 pb-28 pt-4">
      <h1 className="text-2xl font-bold text-stone-900">{dialogue.title}</h1>
      <p className="text-stone-600">Listen to the exchange. What does the first speaker say?</p>

      <div className="flex gap-2" aria-label="Playback speed">
        {(["normal", "slow"] as const).map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={speed === option}
            className={`rounded-xl border px-4 py-2 capitalize ${speed === option ? "bg-stone-900 text-white" : "bg-white"}`}
            onClick={() => setSpeed(option)}
          >
            {option}
          </button>
        ))}
      </div>

      <section className="space-y-3 rounded-2xl bg-white p-5 ring-1 ring-stone-200" aria-label="Dialogue audio">
        {dialogue.turns.map((_, index) => (
          <button
            key={`${dialogue.id}-${index}`}
            type="button"
            className="w-full rounded-xl border border-stone-200 px-4 py-3 text-left"
            onClick={() => void playTurn(index)}
            aria-label={`Play turn ${index + 1}${speed === "slow" ? " slowly" : ""}`}
          >
            Play turn {index + 1}{speed === "slow" ? " slowly" : ""}
          </button>
        ))}
      </section>

      <fieldset className="space-y-2 rounded-2xl bg-white p-5 ring-1 ring-stone-200" disabled={submitted}>
        <legend className="px-1 font-semibold">Choose the meaning</legend>
        {dialogue.turns.map((turn) => (
          <label key={turn.english_meaning} className="flex min-h-12 items-center gap-3 rounded-xl border border-stone-200 px-3">
            <input
              type="radio"
              name="listening-answer"
              value={turn.english_meaning}
              checked={answer === turn.english_meaning}
              onChange={() => setAnswer(turn.english_meaning)}
            />
            <span>{turn.english_meaning}</span>
          </label>
        ))}
        <button
          type="button"
          className="w-full rounded-xl bg-amber-500 py-3 font-semibold text-white disabled:opacity-50"
          disabled={!answer || submitted}
          onClick={() => setSubmitted(true)}
        >
          Submit answer
        </button>
      </fieldset>

      {submitted ? (
        <section className="space-y-2 rounded-2xl bg-amber-50 p-5" aria-label="Transcript">
          <h2 className="font-semibold">Transcript</h2>
          {dialogue.turns.map((turn, index) => (
            <p key={`${dialogue.id}-transcript-${index}`}>{turn.transcript}</p>
          ))}
        </section>
      ) : null}
    </main>
  );
}

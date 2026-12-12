// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { Dialogue } from "../../src/domain/content/validate";
import { ListeningPracticeScreen } from "../../src/features/listening/ListeningPracticeScreen";

const dialogue: Dialogue = {
  id: "dialogue-test",
  title: "At the market",
  turns: [
    {
      speaker: "speaker_a",
      kannada_text: "ನಮಸ್ಕಾರ",
      transliteration: "Namaskāra",
      english_meaning: "Hello",
      transcript: "First hidden transcript",
      audio: { normal: "content/audio/a.wav", slow: "content/audio/a-slow.wav" },
    },
    {
      speaker: "speaker_b",
      kannada_text: "ಧನ್ಯವಾದ",
      transliteration: "Dhanyavāda",
      english_meaning: "Thank you",
      transcript: "Second hidden transcript",
      audio: { normal: "content/audio/b.wav", slow: "content/audio/b-slow.wav" },
    },
  ],
};

const playback = vi.hoisted(() => ({ play: vi.fn(), pause: vi.fn() }));
vi.mock("../../src/services/audio", () => ({
  getAudioService: () => playback,
}));

afterEach(() => {
  cleanup();
  playback.play.mockReset();
});

describe("ListeningPracticeScreen", () => {
  it("keeps transcript hidden until an answer is submitted", () => {
    render(<ListeningPracticeScreen dialogue={dialogue} />);

    expect(screen.queryByText("First hidden transcript")).toBeNull();
    expect(screen.queryByText("Second hidden transcript")).toBeNull();

    fireEvent.click(screen.getByRole("radio", { name: "Hello" }));
    fireEvent.click(screen.getByRole("button", { name: "Submit answer" }));

    expect(screen.getByText("First hidden transcript")).not.toBeNull();
    expect(screen.getByText("Second hidden transcript")).not.toBeNull();
  });

  it("plays a turn at the selected speed without revealing its transcript", () => {
    render(<ListeningPracticeScreen dialogue={dialogue} />);

    fireEvent.click(screen.getByRole("button", { name: "slow" }));
    fireEvent.click(screen.getByRole("button", { name: "Play turn 1 slowly" }));

    expect(playback.play).toHaveBeenCalledWith(
      {
        learningItemId: "dialogue-test-turn-1",
        relativePath: "content/audio/a-slow.wav",
        source: "human",
        speakingSpeed: "slow",
      },
      "slow",
    );
    expect(screen.queryByText("First hidden transcript")).toBeNull();
  });
});

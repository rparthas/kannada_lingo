import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  validateDialogues,
  type Dialogue,
} from "../../src/domain/content/validate";

const dir = path.resolve(import.meta.dirname, "../../content/curriculum/dialogues");

function loadDialogues(): Dialogue[] {
  return readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .map((f) => JSON.parse(readFileSync(path.join(dir, f), "utf8")));
}

describe("validateDialogues", () => {
  it("accepts the bundled greet-exchange dialogue", () => {
    const issues = validateDialogues(loadDialogues());
    expect(issues).toEqual([]);
  });

  it("flags a dialogue with fewer than two turns", () => {
    const issues = validateDialogues([
      {
        id: "dialogue-one-turn",
        title: "One turn",
        turns: [
          {
            speaker: "speaker_a",
            kannada_text: "ನಮಸ್ಕಾರ",
            transliteration: "Namaskāra",
            english_meaning: "Hello",
            audio: { normal: "content/audio/a.wav", slow: "content/audio/a-slow.wav" },
            transcript: "Namaskāra",
          },
        ],
      },
    ]);
    expect(issues.some((i) => i.code === "invalid_turns")).toBe(true);
  });

  it("flags a turn missing english_meaning", () => {
    const issues = validateDialogues([
      {
        id: "dialogue-bad-turn",
        title: "Bad turn",
        turns: [
          {
            speaker: "speaker_a",
            kannada_text: "ನಮಸ್ಕಾರ",
            transliteration: "Namaskāra",
            audio: { normal: "content/audio/a.wav", slow: "content/audio/a-slow.wav" },
            transcript: "Namaskāra",
          },
          {
            speaker: "speaker_b",
            kannada_text: "ಧನ್ಯವಾದ",
            transliteration: "Dhanyavāda",
            english_meaning: "Thank you",
            audio: { normal: "content/audio/b.wav", slow: "content/audio/b-slow.wav" },
            transcript: "Dhanyavāda",
          },
        ],
      },
    ]);
    expect(issues.some((i) => i.code === "missing_english" && i.path === "dialogue-bad-turn")).toBe(
      true,
    );
  });

  it("flags duplicate dialogue ids", () => {
    const base = {
      id: "dialogue-dup",
      title: "Dup",
      turns: [
        {
          speaker: "speaker_a",
          kannada_text: "a",
          transliteration: "a",
          english_meaning: "A",
          audio: { normal: "content/audio/a.wav", slow: "content/audio/a-slow.wav" },
          transcript: "a",
        },
        {
          speaker: "speaker_b",
          kannada_text: "b",
          transliteration: "b",
          english_meaning: "B",
          audio: { normal: "content/audio/b.wav", slow: "content/audio/b-slow.wav" },
          transcript: "b",
        },
      ],
    };
    const issues = validateDialogues([base, { ...base }]);
    expect(issues.some((i) => i.code === "duplicate_id" && i.path === "dialogue-dup")).toBe(
      true,
    );
  });
});

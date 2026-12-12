#!/usr/bin/env node
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// Mirror rules in src/domain/content/validate.ts (kept lean for CI without Vitest)
function validateBundle(bundle) {
  const issues = [];
  const items = bundle.learning_items ?? [];
  const audio = bundle.audio_assets ?? [];
  const approved = items.filter((i) => (i.validation_status ?? "approved") === "approved");
  const humanNormal = new Set(
    audio
      .filter(
        (a) =>
          (a.source === "human" || a.source === "tts") &&
          (a.speaking_speed ?? "normal") === "normal",
      )
      .map((a) => a.learning_item_id),
  );
  for (const item of approved) {
    if (!humanNormal.has(item.id)) {
      issues.push(`missing_human_audio: ${item.id}`);
    }
  }
  const ids = items.map((i) => i.id);
  if (new Set(ids).size !== ids.length) issues.push("duplicate learning item ids");
  return issues;
}

// Mirror src/domain/content/validate.ts (validateDialogues), kept lean.
function validateDialoguesFiles() {
  const dir = path.join(root, "content/curriculum/dialogues");
  if (!existsSync(dir)) return [];
  const files = readdirSync(dir).filter((f) => f.endsWith(".json")).sort();
  const found = files.map((f) => JSON.parse(readFileSync(path.join(dir, f), "utf8")));
  const problems = [];
  const seen = new Set();
  for (const dialogue of found) {
    if (seen.has(dialogue.id)) {
      problems.push(`duplicate dialogue id: ${dialogue.id}`);
    }
    seen.add(dialogue.id);
    if (!Array.isArray(dialogue.turns) || dialogue.turns.length < 2) {
      problems.push(`dialogue ${dialogue.id} must have at least 2 turns`);
      continue;
    }
    for (const turn of dialogue.turns) {
      if (!["speaker_a", "speaker_b"].includes(turn.speaker)) {
        problems.push(`turn in ${dialogue.id} has unknown speaker ${String(turn.speaker)}`);
      }
      for (const field of ["kannada_text", "transliteration", "english_meaning", "transcript"]) {
        if (typeof turn[field] !== "string" || !turn[field].trim()) {
          problems.push(`turn in ${dialogue.id} is missing ${field}`);
        }
      }
      if (!turn.audio || typeof turn.audio !== "object") {
        problems.push(`turn in ${dialogue.id} has no audio`);
      } else {
        for (const speed of ["normal", "slow"]) {
          if (typeof turn.audio[speed] !== "string" || !turn.audio[speed].trim()) {
            problems.push(`turn in ${dialogue.id} is missing audio.${speed}`);
          }
        }
      }
    }
  }
  return problems;
}

const file = path.join(root, "content/curriculum/beginner-path.json");
const bundle = JSON.parse(readFileSync(file, "utf8"));
const issues = validateBundle(bundle);
const dialogueIssues = validateDialoguesFiles();

if (issues.length || dialogueIssues.length) {
  console.error("Content validation failed:");
  for (const line of issues) console.error(`  - ${line}`);
  for (const line of dialogueIssues) console.error(`  - ${line}`);
  process.exit(1);
}
console.log(`Content OK (version ${bundle.content_version})`);

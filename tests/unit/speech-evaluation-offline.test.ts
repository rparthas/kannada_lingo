import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

function listFilesRecursive(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      out.push(...listFilesRecursive(full));
    } else {
      out.push(full);
    }
  }
  return out;
}

describe("spoken answer evaluation is offline only (issue #37)", () => {
  it("never references a network upload path in the evaluation sources", () => {
    const files = [
      ...listFilesRecursive("src/domain/speech"),
      ...listFilesRecursive("src/features/speaking"),
      "src-tauri/src/commands/speaking.rs",
    ];
    expect(files.length).toBeGreaterThan(0);
    for (const file of files) {
      const source = readFileSync(file, "utf8");
      expect(source, file).not.toMatch(/\bfetch\s*\(/);
      expect(source, file).not.toMatch(/XMLHttpRequest/);
      expect(source, file).not.toMatch(/\baxios\b/);
      expect(source, file).not.toMatch(/sendBeacon/);
      expect(source, file).not.toMatch(/https?:\/\//);
      expect(source, file).not.toMatch(/\breqwest\b/);
    }
  });
});

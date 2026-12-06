import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { requiresOnDeviceRecognition } from "../../src/services/speech/nativeSpeechPolicy";

function listFilesRecursive(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      out.push(...listFilesRecursive(full));
    } else if (full.endsWith(".ts")) {
      out.push(full);
    }
  }
  return out;
}

describe("on-device recognition policy (#26)", () => {
  it("requiresOnDeviceRecognition is true", () => {
    expect(requiresOnDeviceRecognition).toBe(true);
  });

  it("keeps the speech service off the network (no fetch/XHR/axios/sendBeacon)", () => {
    const files = listFilesRecursive("src/services/speech");
    expect(files.length).toBeGreaterThan(0);
    for (const file of files) {
      const source = readFileSync(file, "utf8");
      expect(source, file).not.toMatch(/\bfetch\s*\(/);
      expect(source, file).not.toMatch(/XMLHttpRequest/);
      expect(source, file).not.toMatch(/\baxios\b/);
      expect(source, file).not.toMatch(/sendBeacon/);
    }
  });

  it("configures the speech permission in Info.ios.plist", () => {
    const plist = readFileSync("src-tauri/Info.ios.plist", "utf8");
    expect(plist).toContain("NSSpeechRecognitionUsageDescription");
  });

  it("grants the native-speech plugin in the app capabilities", () => {
    const caps = JSON.parse(readFileSync("src-tauri/capabilities/default.json", "utf8"));
    expect(caps.permissions).toContain("native-speech:default");
  });
});

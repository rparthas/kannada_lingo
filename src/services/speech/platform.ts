export type SpeechServiceKind = "stub" | "web-speech" | "native-speech";

export function resolveSpeechServiceKind(input: {
  isTauri: boolean;
  platform: string;
}): SpeechServiceKind {
  if (!input.isTauri) return "stub";
  if (input.platform === "ios") return "native-speech";
  return "web-speech";
}

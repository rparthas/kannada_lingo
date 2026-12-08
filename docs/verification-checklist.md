# Verification checklist

Concise, deduplicated device verification items for all open GitHub issues.

## Standard checks (run in this repo)

- [ ] `npm test` — full JS test suite (vitest)
- [ ] `npx tsc --noEmit` — TypeScript strict type check
- [ ] `npm run build` — production build
- [ ] `cd src-tauri && cargo check` — Rust compile check
- [ ] `cd src-tauri && cargo test --lib` — Rust unit tests

## Deduplicated device verification items

Only items that require a device (physical iPhone or iOS Simulator with the
app installed) to verify are listed. "Open issues" lists the open issues
whose acceptance criteria contain the item. Check items off as they are
verified on a device.

- [ ] Verified in the iOS preview.
  - Open issues: #156
- [ ] At least N approved human recordings (target TBD, suggest 30+) pass validation and ship in bundle.
  - Open issues: #141, #139, #137
- [ ] Phrase detail and exercises prefer human asset when `review_status: approved`.
  - Open issues: #141, #139, #137
- [ ] Fallback to existing TTS asset when human file missing (no broken playback).
  - Open issues: #141, #139, #137
- [ ] Save/unsave persists across restart and appears in the list.
  - Open issues: #99, #97, #95, #93, #91, #89, #87
- [ ] Backup export/restore preserves saves; restore reports and drops orphans instead of failing.
  - Open issues: #99, #97, #95, #93, #91, #89, #87
- [ ] Transcript is not visible before an answer; reveal happens only after submission.
  - Open issues: #78, #77, #76, #75, #74, #73, #72, #71
- [ ] Normal and slow playback both work offline; replay does not reveal text.
  - Open issues: #78, #77, #76, #75, #74, #73, #72, #71
- [ ] Dialogues load on a fresh install from bundled content (no network).
  - Open issues: #78, #77, #76, #75, #74, #73, #72, #71
- [ ] Accessibility: controls are labelled and usable one-handed on iPhone.
  - Open issues: #78, #77, #76, #75, #74, #73, #72, #71
- [ ] Each scenario completes offline with bundled audio and no AI configured.
  - Open issues: #70, #69, #68, #67, #66, #65, #64, #63
- [ ] Transcript is hidden until the learner asks for it.
  - Open issues: #70, #69, #68, #67, #66, #65, #64, #63
- [ ] Wrong/unusable answers trigger hints and never dead-end the scenario.
  - Open issues: #70, #69, #68, #67, #66, #65, #64, #63
- [ ] Completion produces a summary with unaided-turn count and phrases to revisit.
  - Open issues: #70, #69, #68, #67, #66, #65, #64, #63
- [ ] On a physical iPhone with on-device Kannada support, saying a supported phrase returns a Kannada transcript plus optional confidence.
  - Open issues: #28, #27, #26, #25, #24, #23, #22, #21, #20
- [ ] Turning on airplane mode does not change recognition behaviour (on-device path).
  - Open issues: #28, #27, #26, #25, #24, #23, #22, #21, #20
- [ ] On a device/OS where on-device `kn-IN` is unavailable, `isAvailable()` returns `on_device_unavailable` and the UI offers typing.
  - Open issues: #28, #27, #26, #25, #24, #23
- [ ] Denying speech permission yields `permission_denied`; granting later recovers without app restart where iOS allows.
  - Open issues: #28, #27, #26, #25, #24, #23
- [ ] A learner can complete a 5-phrase speaking session end-to-end on a physical iPhone.
  - Open issues: #17, #16, #15, #14, #13, #12, #11
- [ ] Script, transliteration and meaning are hidden until after the recording step.
  - Open issues: #17, #16, #15, #14, #13, #12, #11
- [ ] Record → stop → replay → retry works; a second take does not delete the first attempt row.
  - Open issues: #17, #16, #15, #14, #13, #12, #11
- [ ] Leaving the screen and returning within the session preserves the current take and phase.
  - Open issues: #17, #16, #15, #14, #13, #12, #11
- [ ] Session works with airplane mode on and no AI/network configured.
  - Open issues: #17, #16, #15, #14, #13, #12, #11
- [ ] Denying then granting the microphone does not lose the current phrase (see recording-reliability).
  - Open issues: #17, #16, #15, #14, #13, #12, #11

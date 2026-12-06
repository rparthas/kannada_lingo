# Verification checklist — Spoken answer evaluation slice (#30–#37)

Run these checks after any change to the speech evaluation slice.

## Standard checks (all must pass)

- [ ] `npm test` — full JS test suite (vitest)
- [ ] `npx tsc --noEmit` — TypeScript strict type check
- [ ] `npm run build` — production build
- [ ] `cd src-tauri && cargo test --lib` — Rust unit tests
- [ ] `cd src-tauri && cargo check` — Rust compile check

## Shared acceptance criteria (apply to #30, #31, #32, #33, #34, #36, #37)

- [ ] `normalize` unit tests cover Kannada punctuation, ZWJ/ZWNJ, whitespace, Latin case, and every documented transliteration variant.
  - Verify in `tests/unit/speech-evaluate.test.ts` (describe "speech normalize").
- [ ] Accepted answers and canonical variants all evaluate as `match`.
  - Verify in `tests/unit/speech-evaluate.test.ts` (describe "speech evaluate").
- [ ] A single missing word evaluates as `near` with that word in `wordDiff.missing`.
  - Verify in `tests/unit/speech-evaluate.test.ts`.
- [ ] Word-order variation for short phrases does not produce `mismatch`.
  - Verify in `tests/unit/speech-evaluate.test.ts` (word-order test asserts status is not `mismatch`).
- [ ] Empty or low-confidence transcripts evaluate as `unusable` and do not change SM-2 or XP.
  - Verify in `tests/unit/speech-evaluate.test.ts` and `tests/unit/speaking-session.test.ts`.
- [ ] Typed fallback reaches the same evaluation and persistence path.
  - Verify in `tests/unit/speech-evaluate.test.ts` (typed fallback test) and `tests/unit/speaking-attempt-record.test.ts`.
- [ ] Attempts persist transcript, confidence, status and JSON; a Rust test reads them back.
  - Verify: `src-tauri/src/commands/speaking.rs` tests `speaking_attempt_round_trips_transcript_confidence_status_and_json` and `..._nullable_evaluation_fields`; migration `005_speaking_evaluation.sql` registers the new columns.
- [ ] Feedback copy never claims pronunciation accuracy.
  - Verify in `tests/unit/speech-evaluate.test.ts` (describe "speech feedback") and by grepping feedback strings for "accuracy"/"pronunciation".
- [ ] Works offline; no transcript or recording is transmitted.
  - Verify: `tests/unit/speech-evaluation-offline.test.ts` scans `src/domain/speech`, `src/features/speaking`, and `src-tauri/src/commands/speaking.rs` for network APIs.

## Issue #30 — All accepted answers evaluate as match

- [ ] `normalize` unit tests cover Kannada punctuation, ZWJ/ZWNJ, whitespace, Latin case, and every documented transliteration variant.
- [ ] Accepted answers and canonical variants all evaluate as `match`.
- [ ] A single missing word evaluates as `near` with that word in `wordDiff.missing`.
- [ ] Word-order variation for short phrases does not produce `mismatch`.
- [ ] Empty or low-confidence transcripts evaluate as `unusable` and do not change SM-2 or XP.
- [ ] Typed fallback reaches the same evaluation and persistence path.
- [ ] Attempts persist transcript, confidence, status and JSON; a Rust test reads them back.
- [ ] Feedback copy never claims pronunciation accuracy.
- [ ] Works offline; no transcript or recording is transmitted.

## Issue #31 — Missing word evaluates as near with wordDiff.missing

- [ ] `evaluateSpeech` with one missing word returns `status: "near"`.
- [ ] `wordDiff.missing` contains exactly that word.
- [ ] Existing coverage: `tests/unit/speech-evaluate.test.ts` → "evaluates single missing word as near".

## Issue #32 — Word-order variation does not produce mismatch

- [ ] Short phrases (2–3 tokens) with reordered words do not return `mismatch`.
- [ ] Existing coverage: `tests/unit/speech-evaluate.test.ts` → "evaluates word-order variation for short phrases without mismatch".

## Issue #33 — Empty/low-confidence transcripts are unusable

- [ ] Empty transcript → `status: "unusable"`.
- [ ] Confidence below 0.3 → `status: "unusable"`.
- [ ] These attempts do not advance SM-2 or award XP (caller must check `status`).

## Issue #34 — Typed fallback reaches the same evaluation path

- [ ] `speakingAttemptRecordInput` copies transcript, confidence, status and evaluationJson from the evaluation.
- [ ] Without an evaluation, those fields are null.
- [ ] Typed answers are evaluated by the same `evaluateSpeech` path (see the typed fallback test in `tests/unit/speech-evaluate.test.ts`).

## Issue #35 — Persist attempt data with Rust read-back test

- [ ] Migration `005_speaking_evaluation.sql` adds `status` and `evaluation_json`.
- [ ] `record_speaking_attempt` input accepts `status` and `evaluationJson`.
- [ ] `list_speaking_attempts` returns them.
- [ ] Rust tests read an attempt back with transcript, confidence, status and evaluation JSON.

## Issue #36 — No pronunciation accuracy claims in feedback

- [ ] `generateFeedback` copy for match/near/mismatch/unusable never says "accuracy" or "pronunciation".
- [ ] Verified in `tests/unit/speech-evaluate.test.ts` (describe "speech feedback").

## Issue #37 — Offline only, no transcript transmission

- [ ] No fetch/XHR/axios/sendBeacon/http/reqwest in the evaluation sources (enforced by `tests/unit/speech-evaluation-offline.test.ts`).

---

# Open issues (numbered ≥ 10) — acceptance criteria to verify

The following checks come from the still-open GitHub issues (#11–#141).
Each issue's acceptance criteria are listed as checkboxes.

### #11: Speaking practice mode - Complete 5-phrase session on physical iPhone
- [ ] A learner can complete a 5-phrase speaking session end-to-end on a physical iPhone.
- [ ] Script, transliteration and meaning are hidden until after the recording step.
- [ ] Record → stop → replay → retry works; a second take does not delete the first attempt row.
- [ ] Each rated take persists to speaking_attempts with learning_item_id, self_rating, revealed_text and timestamp.
- [ ] SM-2 state for the phrase changes using the existing scheduler; no new scheduling algorithm.
- [ ] Leaving the screen and returning within the session preserves the current take and phase.
- [ ] Session works with airplane mode on and no AI/network configured.
- [ ] Unit tests cover phase transitions and grade mapping; a Rust test covers attempt insert + schedule read-back.
- [ ] Denying then granting the microphone does not lose the current phrase (see recording-reliability).
### #12: Speaking practice mode - Hide script/transliteration until after recording
- [ ] A learner can complete a 5-phrase speaking session end-to-end on a physical iPhone.
- [ ] Script, transliteration and meaning are hidden until after the recording step.
- [ ] Record → stop → replay → retry works; a second take does not delete the first attempt row.
- [ ] Each rated take persists to speaking_attempts with learning_item_id, self_rating, revealed_text and timestamp.
- [ ] SM-2 state for the phrase changes using the existing scheduler; no new scheduling algorithm.
- [ ] Leaving the screen and returning within the session preserves the current take and phase.
- [ ] Session works with airplane mode on and no AI/network configured.
- [ ] Unit tests cover phase transitions and grade mapping; a Rust test covers attempt insert + schedule read-back.
- [ ] Denying then granting the microphone does not lose the current phrase (see recording-reliability).
### #13: Speaking practice mode - Record-stop-replay-retry preserves first attempt
- [ ] A learner can complete a 5-phrase speaking session end-to-end on a physical iPhone.
- [ ] Script, transliteration and meaning are hidden until after the recording step.
- [ ] Record → stop → replay → retry works; a second take does not delete the first attempt row.
- [ ] Each rated take persists to speaking_attempts with learning_item_id, self_rating, revealed_text and timestamp.
- [ ] SM-2 state for the phrase changes using the existing scheduler; no new scheduling algorithm.
- [ ] Leaving the screen and returning within the session preserves the current take and phase.
- [ ] Session works with airplane mode on and no AI/network configured.
- [ ] Unit tests cover phase transitions and grade mapping; a Rust test covers attempt insert + schedule read-back.
- [ ] Denying then granting the microphone does not lose the current phrase (see recording-reliability).
### #14: Speaking practice mode - Persist takes with learning_item_id, self_rating, revealed_text
- [ ] A learner can complete a 5-phrase speaking session end-to-end on a physical iPhone.
- [ ] Script, transliteration and meaning are hidden until after the recording step.
- [ ] Record → stop → replay → retry works; a second take does not delete the first attempt row.
- [ ] Each rated take persists to speaking_attempts with learning_item_id, self_rating, revealed_text and timestamp.
- [ ] SM-2 state for the phrase changes using the existing scheduler; no new scheduling algorithm.
- [ ] Leaving the screen and returning within the session preserves the current take and phase.
- [ ] Session works with airplane mode on and no AI/network configured.
- [ ] Unit tests cover phase transitions and grade mapping; a Rust test covers attempt insert + schedule read-back.
- [ ] Denying then granting the microphone does not lose the current phrase (see recording-reliability).
### #15: Speaking practice mode - SM-2 scheduling update on speaking attempts
- [ ] A learner can complete a 5-phrase speaking session end-to-end on a physical iPhone.
- [ ] Script, transliteration and meaning are hidden until after the recording step.
- [ ] Record → stop → replay → retry works; a second take does not delete the first attempt row.
- [ ] Each rated take persists to speaking_attempts with learning_item_id, self_rating, revealed_text and timestamp.
- [ ] SM-2 state for the phrase changes using the existing scheduler; no new scheduling algorithm.
- [ ] Leaving the screen and returning within the session preserves the current take and phase.
- [ ] Session works with airplane mode on and no AI/network configured.
- [ ] Unit tests cover phase transitions and grade mapping; a Rust test covers attempt insert + schedule read-back.
- [ ] Denying then granting the microphone does not lose the current phrase (see recording-reliability).
### #16: Speaking practice mode - Session state preserved on screen return
- [ ] A learner can complete a 5-phrase speaking session end-to-end on a physical iPhone.
- [ ] Script, transliteration and meaning are hidden until after the recording step.
- [ ] Record → stop → replay → retry works; a second take does not delete the first attempt row.
- [ ] Each rated take persists to speaking_attempts with learning_item_id, self_rating, revealed_text and timestamp.
- [ ] SM-2 state for the phrase changes using the existing scheduler; no new scheduling algorithm.
- [ ] Leaving the screen and returning within the session preserves the current take and phase.
- [ ] Session works with airplane mode on and no AI/network configured.
- [ ] Unit tests cover phase transitions and grade mapping; a Rust test covers attempt insert + schedule read-back.
- [ ] Denying then granting the microphone does not lose the current phrase (see recording-reliability).
### #17: Speaking practice mode - Airplane mode support without AI/network
- [ ] A learner can complete a 5-phrase speaking session end-to-end on a physical iPhone.
- [ ] Script, transliteration and meaning are hidden until after the recording step.
- [ ] Record → stop → replay → retry works; a second take does not delete the first attempt row.
- [ ] Each rated take persists to speaking_attempts with learning_item_id, self_rating, revealed_text and timestamp.
- [ ] SM-2 state for the phrase changes using the existing scheduler; no new scheduling algorithm.
- [ ] Leaving the screen and returning within the session preserves the current take and phase.
- [ ] Session works with airplane mode on and no AI/network configured.
- [ ] Unit tests cover phase transitions and grade mapping; a Rust test covers attempt insert + schedule read-back.
- [ ] Denying then granting the microphone does not lose the current phrase (see recording-reliability).
### #20: Speech recognition adapter - Pluggable adapter for unit testing
- [ ] Adapter can be swapped by platform in unit tests; desktop returns a stub without throwing at import time.
- [ ] On a physical iPhone with on-device Kannada support, saying a supported phrase returns a Kannada transcript plus optional confidence.
- [ ] Turning on airplane mode does not change recognition behaviour (on-device path).
- [ ] On a device/OS where on-device kn-IN is unavailable, isAvailable() returns on_device_unavailable and the UI offers typing.
- [ ] Denying speech permission yields permission_denied; granting later recovers without app restart where iOS allows.
- [ ] Repeated start/stop cycles do not leak the audio engine or crash.
- [ ] Code review confirms requiresOnDeviceRecognition = true and no network upload path.
- [ ] Info.plist strings and app capabilities include the speech permission.
- [ ] Typed fallback is available in every failure mode.
### #21: Speech recognition adapter - On-device kn-IN recognition on physical iPhone
- [ ] Adapter can be swapped by platform in unit tests; desktop returns a stub without throwing at import time.
- [ ] On a physical iPhone with on-device Kannada support, saying a supported phrase returns a Kannada transcript plus optional confidence.
- [ ] Turning on airplane mode does not change recognition behaviour (on-device path).
- [ ] On a device/OS where on-device kn-IN is unavailable, isAvailable() returns on_device_unavailable and the UI offers typing.
- [ ] Denying speech permission yields permission_denied; granting later recovers without app restart where iOS allows.
- [ ] Repeated start/stop cycles do not leak the audio engine or crash.
- [ ] Code review confirms requiresOnDeviceRecognition = true and no network upload path.
- [ ] Info.plist strings and app capabilities include the speech permission.
- [ ] Typed fallback is available in every failure mode.
### #22: Speech recognition adapter - Airplane mode detection in recognition
- [ ] Adapter can be swapped by platform in unit tests; desktop returns a stub without throwing at import time.
- [ ] On a physical iPhone with on-device Kannada support, saying a supported phrase returns a Kannada transcript plus optional confidence.
- [ ] Turning on airplane mode does not change recognition behaviour (on-device path).
- [ ] On a device/OS where on-device kn-IN is unavailable, isAvailable() returns on_device_unavailable and the UI offers typing.
- [ ] Denying speech permission yields permission_denied; granting later recovers without app restart where iOS allows.
- [ ] Repeated start/stop cycles do not leak the audio engine or crash.
- [ ] Code review confirms requiresOnDeviceRecognition = true and no network upload path.
- [ ] Info.plist strings and app capabilities include the speech permission.
- [ ] Typed fallback is available in every failure mode.
### #23: Speech recognition adapter - Fallback UI for unavailable kn-IN model
- [ ] Adapter can be swapped by platform in unit tests; desktop returns a stub without throwing at import time.
- [ ] On a physical iPhone with on-device Kannada support, saying a supported phrase returns a Kannada transcript plus optional confidence.
- [ ] Turning on airplane mode does not change recognition behaviour (on-device path).
- [ ] On a device/OS where on-device `kn-IN` is unavailable, `isAvailable()` returns `on_device_unavailable` and the UI offers typing.
- [ ] Denying speech permission yields `permission_denied`; granting later recovers without app restart where iOS allows.
- [ ] Repeated start/stop cycles do not leak the audio engine or crash.
- [ ] Code review confirms `requiresOnDeviceRecognition = true` and no network upload path.
- [ ] Info.plist strings and app capabilities include the speech permission.
- [ ] Typed fallback is available in every failure mode.
### #24: Speech recognition adapter - Permission denial recovery without app restart
- [ ] Adapter can be swapped by platform in unit tests; desktop returns a stub without throwing at import time.
- [ ] On a physical iPhone with on-device Kannada support, saying a supported phrase returns a Kannada transcript plus optional confidence.
- [ ] Turning on airplane mode does not change recognition behaviour (on-device path).
- [ ] On a device/OS where on-device `kn-IN` is unavailable, `isAvailable()` returns `on_device_unavailable` and the UI offers typing.
- [ ] Denying speech permission yields `permission_denied`; granting later recovers without app restart where iOS allows.
- [ ] Repeated start/stop cycles do not leak the audio engine or crash.
- [ ] Code review confirms `requiresOnDeviceRecognition = true` and no network upload path.
- [ ] Info.plist strings and app capabilities include the speech permission.
- [ ] Typed fallback is available in every failure mode.
### #25: Speech recognition adapter - No audio engine leaks on stop cycles
- [ ] Adapter can be swapped by platform in unit tests; desktop returns a stub without throwing at import time.
- [ ] On a physical iPhone with on-device Kannada support, saying a supported phrase returns a Kannada transcript plus optional confidence.
- [ ] Turning on airplane mode does not change recognition behaviour (on-device path).
- [ ] On a device/OS where on-device `kn-IN` is unavailable, `isAvailable()` returns `on_device_unavailable` and the UI offers typing.
- [ ] Denying speech permission yields `permission_denied`; granting later recovers without app restart where iOS allows.
- [ ] Repeated start/stop cycles do not leak the audio engine or crash.
- [ ] Code review confirms `requiresOnDeviceRecognition = true` and no network upload path.
- [ ] Info.plist strings and app capabilities include the speech permission.
- [ ] Typed fallback is available in every failure mode.
### #26: Speech recognition adapter - Code review for requiresOnDeviceRecognition=true
- [ ] Adapter can be swapped by platform in unit tests; desktop returns a stub without throwing at import time.
- [ ] On a physical iPhone with on-device Kannada support, saying a supported phrase returns a Kannada transcript plus optional confidence.
- [ ] Turning on airplane mode does not change recognition behaviour (on-device path).
- [ ] On a device/OS where on-device `kn-IN` is unavailable, `isAvailable()` returns `on_device_unavailable` and the UI offers typing.
- [ ] Denying speech permission yields `permission_denied`; granting later recovers without app restart where iOS allows.
- [ ] Repeated start/stop cycles do not leak the audio engine or crash.
- [ ] Code review confirms `requiresOnDeviceRecognition = true` and no network upload path.
- [ ] Info.plist strings and app capabilities include the speech permission.
- [ ] Typed fallback is available in every failure mode.
### #27: Speech recognition adapter - Info.plist speech permission configuration
- [ ] Adapter can be swapped by platform in unit tests; desktop returns a stub without throwing at import time.
- [ ] On a physical iPhone with on-device Kannada support, saying a supported phrase returns a Kannada transcript plus optional confidence.
- [ ] Turning on airplane mode does not change recognition behaviour (on-device path).
- [ ] On a device/OS where on-device `kn-IN` is unavailable, `isAvailable()` returns `on_device_unavailable` and the UI offers typing.
- [ ] Denying speech permission yields `permission_denied`; granting later recovers without app restart where iOS allows.
- [ ] Repeated start/stop cycles do not leak the audio engine or crash.
- [ ] Code review confirms `requiresOnDeviceRecognition = true` and no network upload path.
- [ ] Info.plist strings and app capabilities include the speech permission.
- [ ] Typed fallback is available in every failure mode.
### #28: Speech recognition adapter - Typed fallback in all failure modes
- [ ] Adapter can be swapped by platform in unit tests; desktop returns a stub without throwing at import time.
- [ ] On a physical iPhone with on-device Kannada support, saying a supported phrase returns a Kannada transcript plus optional confidence.
- [ ] Turning on airplane mode does not change recognition behaviour (on-device path).
- [ ] On a device/OS where on-device `kn-IN` is unavailable, `isAvailable()` returns `on_device_unavailable` and the UI offers typing.
- [ ] Denying speech permission yields `permission_denied`; granting later recovers without app restart where iOS allows.
- [ ] Repeated start/stop cycles do not leak the audio engine or crash.
- [ ] Code review confirms `requiresOnDeviceRecognition = true` and no network upload path.
- [ ] Info.plist strings and app capabilities include the speech permission.
- [ ] Typed fallback is available in every failure mode.
### #30: Spoken answer evaluation - All accepted answers evaluate as match
- [ ] `normalize` unit tests cover Kannada punctuation, ZWJ/ZWNJ, whitespace, Latin case, and every documented transliteration variant.
- [ ] Accepted answers and canonical variants all evaluate as `match`.
- [ ] A single missing word evaluates as `near` with that word in `wordDiff.missing`.
- [ ] Word-order variation for short phrases does not produce `mismatch`.
- [ ] Empty or low-confidence transcripts evaluate as `unusable` and do **not** change SM-2 or XP.
- [ ] Typed fallback reaches the same evaluation and persistence path.
- [ ] Attempts persist transcript, confidence, status and JSON; a Rust test reads them back.
- [ ] Feedback copy never claims pronunciation accuracy.
- [ ] Works offline; no transcript or recording is transmitted.
### #31: Spoken answer evaluation - Missing word evaluates as near with wordDiff.missing
- [ ] `normalize` unit tests cover Kannada punctuation, ZWJ/ZWNJ, whitespace, Latin case, and every documented transliteration variant.
- [ ] Accepted answers and canonical variants all evaluate as `match`.
- [ ] A single missing word evaluates as `near` with that word in `wordDiff.missing`.
- [ ] Word-order variation for short phrases does not produce `mismatch`.
- [ ] Empty or low-confidence transcripts evaluate as `unusable` and do **not** change SM-2 or XP.
- [ ] Typed fallback reaches the same evaluation and persistence path.
- [ ] Attempts persist transcript, confidence, status and JSON; a Rust test reads them back.
- [ ] Feedback copy never claims pronunciation accuracy.
- [ ] Works offline; no transcript or recording is transmitted.
### #32: Spoken answer evaluation - Word-order variation does not produce mismatch
- [ ] `normalize` unit tests cover Kannada punctuation, ZWJ/ZWNJ, whitespace, Latin case, and every documented transliteration variant.
- [ ] Accepted answers and canonical variants all evaluate as `match`.
- [ ] A single missing word evaluates as `near` with that word in `wordDiff.missing`.
- [ ] Word-order variation for short phrases does not produce `mismatch`.
- [ ] Empty or low-confidence transcripts evaluate as `unusable` and do **not** change SM-2 or XP.
- [ ] Typed fallback reaches the same evaluation and persistence path.
- [ ] Attempts persist transcript, confidence, status and JSON; a Rust test reads them back.
- [ ] Feedback copy never claims pronunciation accuracy.
- [ ] Works offline; no transcript or recording is transmitted.
### #33: Spoken answer evaluation - Empty/low-confidence transcripts are unusable
- [ ] `normalize` unit tests cover Kannada punctuation, ZWJ/ZWNJ, whitespace, Latin case, and every documented transliteration variant.
- [ ] Accepted answers and canonical variants all evaluate as `match`.
- [ ] A single missing word evaluates as `near` with that word in `wordDiff.missing`.
- [ ] Word-order variation for short phrases does not produce `mismatch`.
- [ ] Empty or low-confidence transcripts evaluate as `unusable` and do **not** change SM-2 or XP.
- [ ] Typed fallback reaches the same evaluation and persistence path.
- [ ] Attempts persist transcript, confidence, status and JSON; a Rust test reads them back.
- [ ] Feedback copy never claims pronunciation accuracy.
- [ ] Works offline; no transcript or recording is transmitted.
### #34: Spoken answer evaluation - Typed fallback same evaluation path
- [ ] `normalize` unit tests cover Kannada punctuation, ZWJ/ZWNJ, whitespace, Latin case, and every documented transliteration variant.
- [ ] Accepted answers and canonical variants all evaluate as `match`.
- [ ] A single missing word evaluates as `near` with that word in `wordDiff.missing`.
- [ ] Word-order variation for short phrases does not produce `mismatch`.
- [ ] Empty or low-confidence transcripts evaluate as `unusable` and do **not** change SM-2 or XP.
- [ ] Typed fallback reaches the same evaluation and persistence path.
- [ ] Attempts persist transcript, confidence, status and JSON; a Rust test reads them back.
- [ ] Feedback copy never claims pronunciation accuracy.
- [ ] Works offline; no transcript or recording is transmitted.
### #35: Spoken answer evaluation - Persist attempt data with Rust read-back test
- [ ] `normalize` unit tests cover Kannada punctuation, ZWJ/ZWNJ, whitespace, Latin case, and every documented transliteration variant.
- [ ] Accepted answers and canonical variants all evaluate as `match`.
- [ ] A single missing word evaluates as `near` with that word in `wordDiff.missing`.
- [ ] Word-order variation for short phrases does not produce `mismatch`.
- [ ] Empty or low-confidence transcripts evaluate as `unusable` and do **not** change SM-2 or XP.
- [ ] Typed fallback reaches the same evaluation and persistence path.
- [ ] Attempts persist transcript, confidence, status and JSON; a Rust test reads them back.
- [ ] Feedback copy never claims pronunciation accuracy.
- [ ] Works offline; no transcript or recording is transmitted.
### #36: Spoken answer evaluation - No pronunciation accuracy claims in feedback
- [ ] `normalize` unit tests cover Kannada punctuation, ZWJ/ZWNJ, whitespace, Latin case, and every documented transliteration variant.
- [ ] Accepted answers and canonical variants all evaluate as `match`.
- [ ] A single missing word evaluates as `near` with that word in `wordDiff.missing`.
- [ ] Word-order variation for short phrases does not produce `mismatch`.
- [ ] Empty or low-confidence transcripts evaluate as `unusable` and do **not** change SM-2 or XP.
- [ ] Typed fallback reaches the same evaluation and persistence path.
- [ ] Attempts persist transcript, confidence, status and JSON; a Rust test reads them back.
- [ ] Feedback copy never claims pronunciation accuracy.
- [ ] Works offline; no transcript or recording is transmitted.
### #37: Spoken answer evaluation - Offline only, no transcript transmission
- [ ] `normalize` unit tests cover Kannada punctuation, ZWJ/ZWNJ, whitespace, Latin case, and every documented transliteration variant.
- [ ] Accepted answers and canonical variants all evaluate as `match`.
- [ ] A single missing word evaluates as `near` with that word in `wordDiff.missing`.
- [ ] Word-order variation for short phrases does not produce `mismatch`.
- [ ] Empty or low-confidence transcripts evaluate as `unusable` and do **not** change SM-2 or XP.
- [ ] Typed fallback reaches the same evaluation and persistence path.
- [ ] Attempts persist transcript, confidence, status and JSON; a Rust test reads them back.
- [ ] Feedback copy never claims pronunciation accuracy.
- [ ] Works offline; no transcript or recording is transmitted.
### #38: Conversation engine - Scene validation passes content:validate with audio
- [ ] Reducer tests cover accepted answer, accepted phrase id, near miss → hint, second miss → reveal, unusable → same step, branch selection, and completion.
- [ ] Same state + response always yields the same next step (deterministic; no time/random input).
- [ ] Spoken and typed responses both drive the engine through the Release 1 evaluator.
- [ ] A completed session and every turn persist; summary reads back after app restart.
- [ ] Content validation rejects unknown phrase/branch references and missing audio.
- [ ] Five scenarios load and complete offline (content brief).
- [ ] `conversation_scenarios` content updates do not delete learner sessions.
- [ ] No AI or network dependency in this path.
### #39: Conversation engine - Offline completion without AI
- [ ] Reducer tests cover accepted answer, accepted phrase id, near miss → hint, second miss → reveal, unusable → same step, branch selection, and completion.
- [ ] Same state + response always yields the same next step (deterministic; no time/random input).
- [ ] Spoken and typed responses both drive the engine through the Release 1 evaluator.
- [ ] A completed session and every turn persist; summary reads back after app restart.
- [ ] Content validation rejects unknown phrase/branch references and missing audio.
- [ ] Five scenarios load and complete offline (content brief).
- [ ] `conversation_scenarios` content updates do not delete learner sessions.
- [ ] No AI or network dependency in this path.
### #40: Conversation engine - Three accepted responses per decision point with Kannada phrase
- [ ] Reducer tests cover accepted answer, accepted phrase id, near miss → hint, second miss → reveal, unusable → same step, branch selection, and completion.
- [ ] Same state + response always yields the same next step (deterministic; no time/random input).
- [ ] Spoken and typed responses both drive the engine through the Release 1 evaluator.
- [ ] A completed session and every turn persist; summary reads back after app restart.
- [ ] Content validation rejects unknown phrase/branch references and missing audio.
- [ ] Five scenarios load and complete offline (content brief).
- [ ] `conversation_scenarios` content updates do not delete learner sessions.
- [ ] No AI or network dependency in this path.
### #41: Conversation engine - Partner turns have all required content (Kannada, transliteration, audio)
- [ ] Reducer tests cover accepted answer, accepted phrase id, near miss → hint, second miss → reveal, unusable → same step, branch selection, and completion.
- [ ] Same state + response always yields the same next step (deterministic; no time/random input).
- [ ] Spoken and typed responses both drive the engine through the Release 1 evaluator.
- [ ] A completed session and every turn persist; summary reads back after app restart.
- [ ] Content validation rejects unknown phrase/branch references and missing audio.
- [ ] Five scenarios load and complete offline (content brief).
- [ ] `conversation_scenarios` content updates do not delete learner sessions.
- [ ] No AI or network dependency in this path.
### #42: Conversation engine - Transcript hidden until asked
- [ ] Reducer tests cover accepted answer, accepted phrase id, near miss → hint, second miss → reveal, unusable → same step, branch selection, and completion.
- [ ] Same state + response always yields the same next step (deterministic; no time/random input).
- [ ] Spoken and typed responses both drive the engine through the Release 1 evaluator.
- [ ] A completed session and every turn persist; summary reads back after app restart.
- [ ] Content validation rejects unknown phrase/branch references and missing audio.
- [ ] Five scenarios load and complete offline (content brief).
- [ ] `conversation_scenarios` content updates do not delete learner sessions.
- [ ] No AI or network dependency in this path.
### #43: Conversation engine - Wrong answers trigger hints, no dead-end
- [ ] Reducer tests cover accepted answer, accepted phrase id, near miss → hint, second miss → reveal, unusable → same step, branch selection, and completion.
- [ ] Same state + response always yields the same next step (deterministic; no time/random input).
- [ ] Spoken and typed responses both drive the engine through the Release 1 evaluator.
- [ ] A completed session and every turn persist; summary reads back after app restart.
- [ ] Content validation rejects unknown phrase/branch references and missing audio.
- [ ] Five scenarios load and complete offline (content brief).
- [ ] `conversation_scenarios` content updates do not delete learner sessions.
- [ ] No AI or network dependency in this path.
### #44: Conversation engine - Completion summary with unaided-turn count
- [ ] Reducer tests cover accepted answer, accepted phrase id, near miss → hint, second miss → reveal, unusable → same step, branch selection, and completion.
- [ ] Same state + response always yields the same next step (deterministic; no time/random input).
- [ ] Spoken and typed responses both drive the engine through the Release 1 evaluator.
- [ ] A completed session and every turn persist; summary reads back after app restart.
- [ ] Content validation rejects unknown phrase/branch references and missing audio.
- [ ] Five scenarios load and complete offline (content brief).
- [ ] `conversation_scenarios` content updates do not delete learner sessions.
- [ ] No AI or network dependency in this path.
### #45: Conversation engine - content_version bump and backup/restore pass
- [ ] Reducer tests cover accepted answer, accepted phrase id, near miss → hint, second miss → reveal, unusable → same step, branch selection, and completion.
- [ ] Same state + response always yields the same next step (deterministic; no time/random input).
- [ ] Spoken and typed responses both drive the engine through the Release 1 evaluator.
- [ ] A completed session and every turn persist; summary reads back after app restart.
- [ ] Content validation rejects unknown phrase/branch references and missing audio.
- [ ] Five scenarios load and complete offline (content brief).
- [ ] `conversation_scenarios` content updates do not delete learner sessions.
- [ ] No AI or network dependency in this path.
### #46: Conversation engine - Reducer tests for all state transitions
- [ ] Reducer tests cover accepted answer, accepted phrase id, near miss → hint, second miss → reveal, unusable → same step, branch selection, and completion.
- [ ] Same state + response always yields the same next step (deterministic; no time/random input).
- [ ] Spoken and typed responses both drive the engine through the Release 1 evaluator.
- [ ] A completed session and every turn persist; summary reads back after app restart.
- [ ] Content validation rejects unknown phrase/branch references and missing audio.
- [ ] Five scenarios load and complete offline (content brief).
- [ ] `conversation_scenarios` content updates do not delete learner sessions.
- [ ] No AI or network dependency in this path.
### #47: Conversation engine - Deterministic same state + response yields same next step
- [ ] Reducer tests cover accepted answer, accepted phrase id, near miss → hint, second miss → reveal, unusable → same step, branch selection, and completion.
- [ ] Same state + response always yields the same next step (deterministic; no time/random input).
- [ ] Spoken and typed responses both drive the engine through the Release 1 evaluator.
- [ ] A completed session and every turn persist; summary reads back after app restart.
- [ ] Content validation rejects unknown phrase/branch references and missing audio.
- [ ] Five scenarios load and complete offline (content brief).
- [ ] `conversation_scenarios` content updates do not delete learner sessions.
- [ ] No AI or network dependency in this path.
### #48: Conversation engine - Spoken and typed responses drive engine
- [ ] Reducer tests cover accepted answer, accepted phrase id, near miss → hint, second miss → reveal, unusable → same step, branch selection, and completion.
- [ ] Same state + response always yields the same next step (deterministic; no time/random input).
- [ ] Spoken and typed responses both drive the engine through the Release 1 evaluator.
- [ ] A completed session and every turn persist; summary reads back after app restart.
- [ ] Content validation rejects unknown phrase/branch references and missing audio.
- [ ] Five scenarios load and complete offline (content brief).
- [ ] `conversation_scenarios` content updates do not delete learner sessions.
- [ ] No AI or network dependency in this path.
### #49: Conversation engine - Session persistence after app restart
- [ ] Reducer tests cover accepted answer, accepted phrase id, near miss → hint, second miss → reveal, unusable → same step, branch selection, and completion.
- [ ] Same state + response always yields the same next step (deterministic; no time/random input).
- [ ] Spoken and typed responses both drive the engine through the Release 1 evaluator.
- [ ] A completed session and every turn persist; summary reads back after app restart.
- [ ] Content validation rejects unknown phrase/branch references and missing audio.
- [ ] Five scenarios load and complete offline (content brief).
- [ ] `conversation_scenarios` content updates do not delete learner sessions.
- [ ] No AI or network dependency in this path.
### #50: Conversation engine - Validation rejects unknown references
- [ ] Reducer tests cover accepted answer, accepted phrase id, near miss → hint, second miss → reveal, unusable → same step, branch selection, and completion.
- [ ] Same state + response always yields the same next step (deterministic; no time/random input).
- [ ] Spoken and typed responses both drive the engine through the Release 1 evaluator.
- [ ] A completed session and every turn persist; summary reads back after app restart.
- [ ] Content validation rejects unknown phrase/branch references and missing audio.
- [ ] Five scenarios load and complete offline (content brief).
- [ ] `conversation_scenarios` content updates do not delete learner sessions.
- [ ] No AI or network dependency in this path.
### #51: Conversation engine - Five scenarios load offline
- [ ] Reducer tests cover accepted answer, accepted phrase id, near miss → hint, second miss → reveal, unusable → same step, branch selection, and completion.
- [ ] Same state + response always yields the same next step (deterministic; no time/random input).
- [ ] Spoken and typed responses both drive the engine through the Release 1 evaluator.
- [ ] A completed session and every turn persist; summary reads back after app restart.
- [ ] Content validation rejects unknown phrase/branch references and missing audio.
- [ ] Five scenarios load and complete offline (content brief).
- [ ] `conversation_scenarios` content updates do not delete learner sessions.
- [ ] No AI or network dependency in this path.
### #52: Conversation engine - Content updates preserve learner sessions
- [ ] Reducer tests cover accepted answer, accepted phrase id, near miss → hint, second miss → reveal, unusable → same step, branch selection, and completion.
- [ ] Same state + response always yields the same next step (deterministic; no time/random input).
- [ ] Spoken and typed responses both drive the engine through the Release 1 evaluator.
- [ ] A completed session and every turn persist; summary reads back after app restart.
- [ ] Content validation rejects unknown phrase/branch references and missing audio.
- [ ] Five scenarios load and complete offline (content brief).
- [ ] `conversation_scenarios` content updates do not delete learner sessions.
- [ ] No AI or network dependency in this path.
### #53: Conversation engine - No AI or network dependency
- [ ] AI is off by default; with AI off, every conversation runs deterministically and offline.
- [ ] No secret or proxy token exists in the client bundle (review `dist/` and Tauri config).
- [ ] A session maintains context for at least 10 turns with level-appropriate replies (mocked provider contract test).
- [ ] Feedback is English, references the learner's actual utterance, and separates "suggestion" from "rule".
- [ ] AI turns persist with source `ai`; `learning_items` and curriculum files are unchanged.
- [ ] Only recognized text is sent; a code-path test/review confirms audio and file paths never enter the request.
- [ ] Network failure/timeout falls back to the deterministic next step within the session with a visible banner.
- [ ] Validation rejects malformed/non-Kannada responses and retries/falls back.
- [ ] Mode (guided/normal/challenge) changes hint visibility as specified.
### #54: AI conversation coach - AI off by default with deterministic offline behavior
- [ ] AI is off by default; with AI off, every conversation runs deterministically and offline.
- [ ] No secret or proxy token exists in the client bundle (review `dist/` and Tauri config).
- [ ] A session maintains context for at least 10 turns with level-appropriate replies (mocked provider contract test).
- [ ] Feedback is English, references the learner's actual utterance, and separates "suggestion" from "rule".
- [ ] AI turns persist with source `ai`; `learning_items` and curriculum files are unchanged.
- [ ] Only recognized text is sent; a code-path test/review confirms audio and file paths never enter the request.
- [ ] Network failure/timeout falls back to the deterministic next step within the session with a visible banner.
- [ ] Validation rejects malformed/non-Kannada responses and retries/falls back.
- [ ] Mode (guided/normal/challenge) changes hint visibility as specified.
### #55: AI conversation coach - No secrets in client bundle
- [ ] AI is off by default; with AI off, every conversation runs deterministically and offline.
- [ ] No secret or proxy token exists in the client bundle (review `dist/` and Tauri config).
- [ ] A session maintains context for at least 10 turns with level-appropriate replies (mocked provider contract test).
- [ ] Feedback is English, references the learner's actual utterance, and separates "suggestion" from "rule".
- [ ] AI turns persist with source `ai`; `learning_items` and curriculum files are unchanged.
- [ ] Only recognized text is sent; a code-path test/review confirms audio and file paths never enter the request.
- [ ] Network failure/timeout falls back to the deterministic next step within the session with a visible banner.
- [ ] Validation rejects malformed/non-Kannada responses and retries/falls back.
- [ ] Mode (guided/normal/challenge) changes hint visibility as specified.
### #56: AI conversation coach - 10-turn context maintenance in mocked provider
- [ ] AI is off by default; with AI off, every conversation runs deterministically and offline.
- [ ] No secret or proxy token exists in the client bundle (review `dist/` and Tauri config).
- [ ] A session maintains context for at least 10 turns with level-appropriate replies (mocked provider contract test).
- [ ] Feedback is English, references the learner's actual utterance, and separates "suggestion" from "rule".
- [ ] AI turns persist with source `ai`; `learning_items` and curriculum files are unchanged.
- [ ] Only recognized text is sent; a code-path test/review confirms audio and file paths never enter the request.
- [ ] Network failure/timeout falls back to the deterministic next step within the session with a visible banner.
- [ ] Validation rejects malformed/non-Kannada responses and retries/falls back.
- [ ] Mode (guided/normal/challenge) changes hint visibility as specified.
### #57: AI conversation coach - Feedback references actual utterance, separates suggestion from rule
- [ ] AI is off by default; with AI off, every conversation runs deterministically and offline.
- [ ] No secret or proxy token exists in the client bundle (review `dist/` and Tauri config).
- [ ] A session maintains context for at least 10 turns with level-appropriate replies (mocked provider contract test).
- [ ] Feedback is English, references the learner's actual utterance, and separates "suggestion" from "rule".
- [ ] AI turns persist with source `ai`; `learning_items` and curriculum files are unchanged.
- [ ] Only recognized text is sent; a code-path test/review confirms audio and file paths never enter the request.
- [ ] Network failure/timeout falls back to the deterministic next step within the session with a visible banner.
- [ ] Validation rejects malformed/non-Kannada responses and retries/falls back.
- [ ] Mode (guided/normal/challenge) changes hint visibility as specified.
### #58: AI conversation coach - AI turns persist with source=ai, curriculum unchanged
- [ ] AI is off by default; with AI off, every conversation runs deterministically and offline.
- [ ] No secret or proxy token exists in the client bundle (review `dist/` and Tauri config).
- [ ] A session maintains context for at least 10 turns with level-appropriate replies (mocked provider contract test).
- [ ] Feedback is English, references the learner's actual utterance, and separates "suggestion" from "rule".
- [ ] AI turns persist with source `ai`; `learning_items` and curriculum files are unchanged.
- [ ] Only recognized text is sent; a code-path test/review confirms audio and file paths never enter the request.
- [ ] Network failure/timeout falls back to the deterministic next step within the session with a visible banner.
- [ ] Validation rejects malformed/non-Kannada responses and retries/falls back.
- [ ] Mode (guided/normal/challenge) changes hint visibility as specified.
### #59: AI conversation coach - Only recognized text sent, no audio paths
- [ ] AI is off by default; with AI off, every conversation runs deterministically and offline.
- [ ] No secret or proxy token exists in the client bundle (review `dist/` and Tauri config).
- [ ] A session maintains context for at least 10 turns with level-appropriate replies (mocked provider contract test).
- [ ] Feedback is English, references the learner's actual utterance, and separates "suggestion" from "rule".
- [ ] AI turns persist with source `ai`; `learning_items` and curriculum files are unchanged.
- [ ] Only recognized text is sent; a code-path test/review confirms audio and file paths never enter the request.
- [ ] Network failure/timeout falls back to the deterministic next step within the session with a visible banner.
- [ ] Validation rejects malformed/non-Kannada responses and retries/falls back.
- [ ] Mode (guided/normal/challenge) changes hint visibility as specified.
### #60: AI conversation coach - Network failure fallback with visible banner
- [ ] AI is off by default; with AI off, every conversation runs deterministically and offline.
- [ ] No secret or proxy token exists in the client bundle (review `dist/` and Tauri config).
- [ ] A session maintains context for at least 10 turns with level-appropriate replies (mocked provider contract test).
- [ ] Feedback is English, references the learner's actual utterance, and separates "suggestion" from "rule".
- [ ] AI turns persist with source `ai`; `learning_items` and curriculum files are unchanged.
- [ ] Only recognized text is sent; a code-path test/review confirms audio and file paths never enter the request.
- [ ] Network failure/timeout falls back to the deterministic next step within the session with a visible banner.
- [ ] Validation rejects malformed/non-Kannada responses and retries/falls back.
- [ ] Mode (guided/normal/challenge) changes hint visibility as specified.
### #61: AI conversation coach - Validation rejects malformed responses
- [ ] AI is off by default; with AI off, every conversation runs deterministically and offline.
- [ ] No secret or proxy token exists in the client bundle (review `dist/` and Tauri config).
- [ ] A session maintains context for at least 10 turns with level-appropriate replies (mocked provider contract test).
- [ ] Feedback is English, references the learner's actual utterance, and separates "suggestion" from "rule".
- [ ] AI turns persist with source `ai`; `learning_items` and curriculum files are unchanged.
- [ ] Only recognized text is sent; a code-path test/review confirms audio and file paths never enter the request.
- [ ] Network failure/timeout falls back to the deterministic next step within the session with a visible banner.
- [ ] Validation rejects malformed/non-Kannada responses and retries/falls back.
- [ ] Mode (guided/normal/challenge) changes hint visibility as specified.
### #62: AI conversation coach - Mode changes hint visibility
- [ ] Reducer tests cover accepted answer, accepted phrase id, near miss → hint, second miss → reveal, unusable → same step, branch selection, and completion.
- [ ] Same state + response always yields the same next step (deterministic; no time/random input).
- [ ] Spoken and typed responses both drive the engine through the Release 1 evaluator.
- [ ] A completed session and every turn persist; summary reads back after app restart.
- [ ] Content validation rejects unknown phrase/branch references and missing audio.
- [ ] Five scenarios load and complete offline (content brief).
- [ ] `conversation_scenarios` content updates do not delete learner sessions.
- [ ] No AI or network dependency in this path.
### #63: Conversation scenarios - Scenario files pass validation
- [ ] Five scenario files pass `npm run content:validate` and import into `conversation_scenarios`.
- [ ] Each scenario completes offline with bundled audio and no AI configured.
- [ ] Every decision point has at least three accepted responses, at least one of which is a full Kannada phrase.
- [ ] Every partner turn has approved Kannada text, transliteration, English meaning, and normal-speed audio.
- [ ] Transcript is hidden until the learner asks for it.
- [ ] Wrong/unusable answers trigger hints and never dead-end the scenario.
- [ ] Completion produces a summary with unaided-turn count and phrases to revisit.
- [ ] `content_version` is bumped and backup/restore still passes.
### #64: Conversation scenarios - Offline completion with bundled audio
- [ ] Five scenario files pass `npm run content:validate` and import into `conversation_scenarios`.
- [ ] Each scenario completes offline with bundled audio and no AI configured.
- [ ] Every decision point has at least three accepted responses, at least one of which is a full Kannada phrase.
- [ ] Every partner turn has approved Kannada text, transliteration, English meaning, and normal-speed audio.
- [ ] Transcript is hidden until the learner asks for it.
- [ ] Wrong/unusable answers trigger hints and never dead-end the scenario.
- [ ] Completion produces a summary with unaided-turn count and phrases to revisit.
- [ ] `content_version` is bumped and backup/restore still passes.
### #65: Conversation scenarios - Multiple accepted responses per decision point
- [ ] Five scenario files pass `npm run content:validate` and import into `conversation_scenarios`.
- [ ] Each scenario completes offline with bundled audio and no AI configured.
- [ ] Every decision point has at least three accepted responses, at least one of which is a full Kannada phrase.
- [ ] Every partner turn has approved Kannada text, transliteration, English meaning, and normal-speed audio.
- [ ] Transcript is hidden until the learner asks for it.
- [ ] Wrong/unusable answers trigger hints and never dead-end the scenario.
- [ ] Completion produces a summary with unaided-turn count and phrases to revisit.
- [ ] `content_version` is bumped and backup/restore still passes.
### #66: Conversation scenarios - Approved content for all partner turns
- [ ] Five scenario files pass `npm run content:validate` and import into `conversation_scenarios`.
- [ ] Each scenario completes offline with bundled audio and no AI configured.
- [ ] Every decision point has at least three accepted responses, at least one of which is a full Kannada phrase.
- [ ] Every partner turn has approved Kannada text, transliteration, English meaning, and normal-speed audio.
- [ ] Transcript is hidden until the learner asks for it.
- [ ] Wrong/unusable answers trigger hints and never dead-end the scenario.
- [ ] Completion produces a summary with unaided-turn count and phrases to revisit.
- [ ] `content_version` is bumped and backup/restore still passes.
### #67: Conversation scenarios - Transcript hidden until requested
- [ ] Five scenario files pass `npm run content:validate` and import into `conversation_scenarios`.
- [ ] Each scenario completes offline with bundled audio and no AI configured.
- [ ] Every decision point has at least three accepted responses, at least one of which is a full Kannada phrase.
- [ ] Every partner turn has approved Kannada text, transliteration, English meaning, and normal-speed audio.
- [ ] Transcript is hidden until the learner asks for it.
- [ ] Wrong/unusable answers trigger hints and never dead-end the scenario.
- [ ] Completion produces a summary with unaided-turn count and phrases to revisit.
- [ ] `content_version` is bumped and backup/restore still passes.
### #68: Conversation scenarios - Hints on wrong answers, no dead-end
- [ ] Five scenario files pass `npm run content:validate` and import into `conversation_scenarios`.
- [ ] Each scenario completes offline with bundled audio and no AI configured.
- [ ] Every decision point has at least three accepted responses, at least one of which is a full Kannada phrase.
- [ ] Every partner turn has approved Kannada text, transliteration, English meaning, and normal-speed audio.
- [ ] Transcript is hidden until the learner asks for it.
- [ ] Wrong/unusable answers trigger hints and never dead-end the scenario.
- [ ] Completion produces a summary with unaided-turn count and phrases to revisit.
- [ ] `content_version` is bumped and backup/restore still passes.
### #69: Conversation scenarios - Completion summary with unaided-turn count
- [ ] Five scenario files pass `npm run content:validate` and import into `conversation_scenarios`.
- [ ] Each scenario completes offline with bundled audio and no AI configured.
- [ ] Every decision point has at least three accepted responses, at least one of which is a full Kannada phrase.
- [ ] Every partner turn has approved Kannada text, transliteration, English meaning, and normal-speed audio.
- [ ] Transcript is hidden until the learner asks for it.
- [ ] Wrong/unusable answers trigger hints and never dead-end the scenario.
- [ ] Completion produces a summary with unaided-turn count and phrases to revisit.
- [ ] `content_version` is bumped and backup/restore still passes.
### #70: Conversation scenarios - content_version bump with backup pass
- [ ] Five scenario files pass `npm run content:validate` and import into `conversation_scenarios`.
- [ ] Each scenario completes offline with bundled audio and no AI configured.
- [ ] Every decision point has at least three accepted responses, at least one of which is a full Kannada phrase.
- [ ] Every partner turn has approved Kannada text, transliteration, English meaning, and normal-speed audio.
- [ ] Transcript is hidden until the learner asks for it.
- [ ] Wrong/unusable answers trigger hints and never dead-end the scenario.
- [ ] Completion produces a summary with unaided-turn count and phrases to revisit.
- [ ] `content_version` is bumped and backup/restore still passes.
### #71: Listening comprehension - 20 dialogue exercises with audio
- [ ] At least 20 dialogue exercises pass `content:validate` and import with audio.
- [ ] Transcript is not visible before an answer; reveal happens only after submission.
- [ ] Normal and slow playback both work offline; replay does not reveal text.
- [ ] Every dialogue has approved transcript text versioned with its audio.
- [ ] Results persist and survive restart; a Rust test reads a stored result.
- [ ] Listening results are available to the revision layer without schema changes to `exercise_attempts`.
- [ ] Dialogues load on a fresh install from bundled content (no network).
- [ ] Accessibility: controls are labelled and usable one-handed on iPhone.
### #72: Listening comprehension - Transcript hidden before answer submission
- [ ] At least 20 dialogue exercises pass `content:validate` and import with audio.
- [ ] Transcript is not visible before an answer; reveal happens only after submission.
- [ ] Normal and slow playback both work offline; replay does not reveal text.
- [ ] Every dialogue has approved transcript text versioned with its audio.
- [ ] Results persist and survive restart; a Rust test reads a stored result.
- [ ] Listening results are available to the revision layer without schema changes to `exercise_attempts`.
- [ ] Dialogues load on a fresh install from bundled content (no network).
- [ ] Accessibility: controls are labelled and usable one-handed on iPhone.
### #73: Listening comprehension - Normal and slow playback work offline
- [ ] At least 20 dialogue exercises pass `content:validate` and import with audio.
- [ ] Transcript is not visible before an answer; reveal happens only after submission.
- [ ] Normal and slow playback both work offline; replay does not reveal text.
- [ ] Every dialogue has approved transcript text versioned with its audio.
- [ ] Results persist and survive restart; a Rust test reads a stored result.
- [ ] Listening results are available to the revision layer without schema changes to `exercise_attempts`.
- [ ] Dialogues load on a fresh install from bundled content (no network).
- [ ] Accessibility: controls are labelled and usable one-handed on iPhone.
### #74: Listening comprehension - Approved transcript text versioned with audio
- [ ] At least 20 dialogue exercises pass `content:validate` and import with audio.
- [ ] Transcript is not visible before an answer; reveal happens only after submission.
- [ ] Normal and slow playback both work offline; replay does not reveal text.
- [ ] Every dialogue has approved transcript text versioned with its audio.
- [ ] Results persist and survive restart; a Rust test reads a stored result.
- [ ] Listening results are available to the revision layer without schema changes to `exercise_attempts`.
- [ ] Dialogues load on a fresh install from bundled content (no network).
- [ ] Accessibility: controls are labelled and usable one-handed on iPhone.
### #75: Listening comprehension - Results persist with Rust test
- [ ] At least 20 dialogue exercises pass `content:validate` and import with audio.
- [ ] Transcript is not visible before an answer; reveal happens only after submission.
- [ ] Normal and slow playback both work offline; replay does not reveal text.
- [ ] Every dialogue has approved transcript text versioned with its audio.
- [ ] Results persist and survive restart; a Rust test reads a stored result.
- [ ] Listening results are available to the revision layer without schema changes to `exercise_attempts`.
- [ ] Dialogues load on a fresh install from bundled content (no network).
- [ ] Accessibility: controls are labelled and usable one-handed on iPhone.
### #76: Listening comprehension - Listening results available to revision layer
- [ ] At least 20 dialogue exercises pass `content:validate` and import with audio.
- [ ] Transcript is not visible before an answer; reveal happens only after submission.
- [ ] Normal and slow playback both work offline; replay does not reveal text.
- [ ] Every dialogue has approved transcript text versioned with its audio.
- [ ] Results persist and survive restart; a Rust test reads a stored result.
- [ ] Listening results are available to the revision layer without schema changes to `exercise_attempts`.
- [ ] Dialogues load on a fresh install from bundled content (no network).
- [ ] Accessibility: controls are labelled and usable one-handed on iPhone.
### #77: Listening comprehension - Dialogues load on fresh install from bundle
- [ ] At least 20 dialogue exercises pass `content:validate` and import with audio.
- [ ] Transcript is not visible before an answer; reveal happens only after submission.
- [ ] Normal and slow playback both work offline; replay does not reveal text.
- [ ] Every dialogue has approved transcript text versioned with its audio.
- [ ] Results persist and survive restart; a Rust test reads a stored result.
- [ ] Listening results are available to the revision layer without schema changes to `exercise_attempts`.
- [ ] Dialogues load on a fresh install from bundled content (no network).
- [ ] Accessibility: controls are labelled and usable one-handed on iPhone.
### #78: Listening comprehension - Accessibility labels for one-handed use
- [ ] At least 20 dialogue exercises pass `content:validate` and import with audio.
- [ ] Transcript is not visible before an answer; reveal happens only after submission.
- [ ] Normal and slow playback both work offline; replay does not reveal text.
- [ ] Every dialogue has approved transcript text versioned with its audio.
- [ ] Results persist and survive restart; a Rust test reads a stored result.
- [ ] Listening results are available to the revision layer without schema changes to `exercise_attempts`.
- [ ] Dialogues load on a fresh install from bundled content (no network).
- [ ] Accessibility: controls are labelled and usable one-handed on iPhone.
### #79: Proficiency dashboard - Formula documentation with unit tests
- [ ] Every displayed metric has a formula in this brief and a unit test with fixed input rows.
- [ ] Rates hide below the minimum sample threshold and show the threshold instead.
- [ ] `unusable` speaking attempts are excluded from success/failure rates but counted in total attempts.
- [ ] North Star counts distinct unaided conversation turns, not messages or sessions.
- [ ] Screen loads offline with no AI configured.
- [ ] Existing Progress screen metrics remain unchanged or are explicitly superseded with matching values.
- [ ] Query performance is acceptable on a 190-phrase, multi-year dataset (single command, indexed reads).
- [ ] No new bottom-nav item; entry point is discoverable from Progress.
### #80: Proficiency dashboard - Rates hide below minimum threshold
- [ ] Every displayed metric has a formula in this brief and a unit test with fixed input rows.
- [ ] Rates hide below the minimum sample threshold and show the threshold instead.
- [ ] `unusable` speaking attempts are excluded from success/failure rates but counted in total attempts.
- [ ] North Star counts distinct unaided conversation turns, not messages or sessions.
- [ ] Screen loads offline with no AI configured.
- [ ] Existing Progress screen metrics remain unchanged or are explicitly superseded with matching values.
- [ ] Query performance is acceptable on a 190-phrase, multi-year dataset (single command, indexed reads).
- [ ] No new bottom-nav item; entry point is discoverable from Progress.
### #81: Proficiency dashboard - Include unusable attempts in count but not rates
- [ ] Every displayed metric has a formula in this brief and a unit test with fixed input rows.
- [ ] Rates hide below the minimum sample threshold and show the threshold instead.
- [ ] `unusable` speaking attempts are excluded from success/failure rates but counted in total attempts.
- [ ] North Star counts distinct unaided conversation turns, not messages or sessions.
- [ ] Screen loads offline with no AI configured.
- [ ] Existing Progress screen metrics remain unchanged or are explicitly superseded with matching values.
- [ ] Query performance is acceptable on a 190-phrase, multi-year dataset (single command, indexed reads).
- [ ] No new bottom-nav item; entry point is discoverable from Progress.
### #82: Proficiency dashboard - North Star metric for unaided conversation turns
- [ ] Every displayed metric has a formula in this brief and a unit test with fixed input rows.
- [ ] Rates hide below the minimum sample threshold and show the threshold instead.
- [ ] `unusable` speaking attempts are excluded from success/failure rates but counted in total attempts.
- [ ] North Star counts distinct unaided conversation turns, not messages or sessions.
- [ ] Screen loads offline with no AI configured.
- [ ] Existing Progress screen metrics remain unchanged or are explicitly superseded with matching values.
- [ ] Query performance is acceptable on a 190-phrase, multi-year dataset (single command, indexed reads).
- [ ] No new bottom-nav item; entry point is discoverable from Progress.
### #83: Proficiency dashboard - Offline load without AI configuration
- [ ] Every displayed metric has a formula in this brief and a unit test with fixed input rows.
- [ ] Rates hide below the minimum sample threshold and show the threshold instead.
- [ ] `unusable` speaking attempts are excluded from success/failure rates but counted in total attempts.
- [ ] North Star counts distinct unaided conversation turns, not messages or sessions.
- [ ] Screen loads offline with no AI configured.
- [ ] Existing Progress screen metrics remain unchanged or are explicitly superseded with matching values.
- [ ] Query performance is acceptable on a 190-phrase, multi-year dataset (single command, indexed reads).
- [ ] No new bottom-nav item; entry point is discoverable from Progress.
### #84: Proficiency dashboard - Existing Progress metrics preserved
- [ ] Every displayed metric has a formula in this brief and a unit test with fixed input rows.
- [ ] Rates hide below the minimum sample threshold and show the threshold instead.
- [ ] `unusable` speaking attempts are excluded from success/failure rates but counted in total attempts.
- [ ] North Star counts distinct unaided conversation turns, not messages or sessions.
- [ ] Screen loads offline with no AI configured.
- [ ] Existing Progress screen metrics remain unchanged or are explicitly superseded with matching values.
- [ ] Query performance is acceptable on a 190-phrase, multi-year dataset (single command, indexed reads).
- [ ] No new bottom-nav item; entry point is discoverable from Progress.
### #85: Proficiency dashboard - Query performance acceptable on 190-phrase dataset
- [ ] Every displayed metric has a formula in this brief and a unit test with fixed input rows.
- [ ] Rates hide below the minimum sample threshold and show the threshold instead.
- [ ] `unusable` speaking attempts are excluded from success/failure rates but counted in total attempts.
- [ ] North Star counts distinct unaided conversation turns, not messages or sessions.
- [ ] Screen loads offline with no AI configured.
- [ ] Existing Progress screen metrics remain unchanged or are explicitly superseded with matching values.
- [ ] Query performance is acceptable on a 190-phrase, multi-year dataset (single command, indexed reads).
- [ ] No new bottom-nav item; entry point is discoverable from Progress.
### #86: Proficiency dashboard - No new bottom-nav item, discoverable from Progress
- [ ] Every displayed metric has a formula in this brief and a unit test with fixed input rows.
- [ ] Rates hide below the minimum sample threshold and show the threshold instead.
- [ ] `unusable` speaking attempts are excluded from success/failure rates but counted in total attempts.
- [ ] North Star counts distinct unaided conversation turns, not messages or sessions.
- [ ] Screen loads offline with no AI configured.
- [ ] Existing Progress screen metrics remain unchanged or are explicitly superseded with matching values.
- [ ] Query performance is acceptable on a 190-phrase, multi-year dataset (single command, indexed reads).
- [ ] No new bottom-nav item; entry point is discoverable from Progress.
### #87: Personal phrasebook - Save/unsave persists across restart
- [ ] Save/unsave persists across restart and appears in the list.
- [ ] List works offline and filters by Kannada, transliteration and English.
- [ ] "Practice these" opens speaking practice restricted to saved items; unsaved items are not included.
- [ ] Backup export/restore preserves saves; restore reports and drops orphans instead of failing.
- [ ] Saving does not change SM-2 state, XP or attempt history.
- [ ] Entry point is discoverable from one place without adding a fifth bottom tab.
- [ ] Note text is length-limited and rendered as plain text.
### #89: Personal phrasebook - Offline list with multilingual filtering
- [ ] Save/unsave persists across restart and appears in the list.
- [ ] List works offline and filters by Kannada, transliteration and English.
- [ ] "Practice these" opens speaking practice restricted to saved items; unsaved items are not included.
- [ ] Backup export/restore preserves saves; restore reports and drops orphans instead of failing.
- [ ] Saving does not change SM-2 state, XP or attempt history.
- [ ] Entry point is discoverable from one place without adding a fifth bottom tab.
- [ ] Note text is length-limited and rendered as plain text.
### #91: Personal phrasebook - Practice these restricts to saved items only
- [ ] Save/unsave persists across restart and appears in the list.
- [ ] List works offline and filters by Kannada, transliteration and English.
- [ ] "Practice these" opens speaking practice restricted to saved items; unsaved items are not included.
- [ ] Backup export/restore preserves saves; restore reports and drops orphans instead of failing.
- [ ] Saving does not change SM-2 state, XP or attempt history.
- [ ] Entry point is discoverable from one place without adding a fifth bottom tab.
- [ ] Note text is length-limited and rendered as plain text.
### #93: Personal phrasebook - Backup preserves saves, handles orphans gracefully
- [ ] Save/unsave persists across restart and appears in the list.
- [ ] List works offline and filters by Kannada, transliteration and English.
- [ ] "Practice these" opens speaking practice restricted to saved items; unsaved items are not included.
- [ ] Backup export/restore preserves saves; restore reports and drops orphans instead of failing.
- [ ] Saving does not change SM-2 state, XP or attempt history.
- [ ] Entry point is discoverable from one place without adding a fifth bottom tab.
- [ ] Note text is length-limited and rendered as plain text.
### #95: Personal phrasebook - Saving does not affect SM-2 state or XP
- [ ] Save/unsave persists across restart and appears in the list.
- [ ] List works offline and filters by Kannada, transliteration and English.
- [ ] "Practice these" opens speaking practice restricted to saved items; unsaved items are not included.
- [ ] Backup export/restore preserves saves; restore reports and drops orphans instead of failing.
- [ ] Saving does not change SM-2 state, XP or attempt history.
- [ ] Entry point is discoverable from one place without adding a fifth bottom tab.
- [ ] Note text is length-limited and rendered as plain text.
### #97: Personal phrasebook - Entry point no fifth bottom tab
- [ ] Save/unsave persists across restart and appears in the list.
- [ ] List works offline and filters by Kannada, transliteration and English.
- [ ] "Practice these" opens speaking practice restricted to saved items; unsaved items are not included.
- [ ] Backup export/restore preserves saves; restore reports and drops orphans instead of failing.
- [ ] Saving does not change SM-2 state, XP or attempt history.
- [ ] Entry point is discoverable from one place without adding a fifth bottom tab.
- [ ] Note text is length-limited and rendered as plain text.
### #99: Personal phrasebook - Note text length-limited and plain text
- [ ] Save/unsave persists across restart and appears in the list.
- [ ] List works offline and filters by Kannada, transliteration and English.
- [ ] "Practice these" opens speaking practice restricted to saved items; unsaved items are not included.
- [ ] Backup export/restore preserves saves; restore reports and drops orphans instead of failing.
- [ ] Saving does not change SM-2 state, XP or attempt history.
- [ ] Entry point is discoverable from one place without adding a fifth bottom tab.
- [ ] Note text is length-limited and rendered as plain text.
### #113: Speaking-aware revision - Migration backfills recognition rows without changing review state
- [ ] Migration backfills recognition rows without changing any existing `next_review_at`, ease or interval (Rust migration test).
- [ ] Practice after migration still shows the same due items for a pre-existing learner.
- [ ] Speaking, listening and recognition attempts write separate dimension rows.
- [ ] A speaking `unusable` attempt never lowers ease/interval or counts as incorrect.
- [ ] Session builder is deterministic for the same inputs; unit tests cover mix, redistribution, weakness priority and dedupe.
- [ ] A phrase mastered in recognition but weak in speaking is selected for speaking before another recognition item.
- [ ] Existing SM-2 unit tests remain green; new tests cover dimension routing and grade mapping.
- [ ] No network dependency.
### #115: Speaking-aware revision - Practice shows same due items after migration
- [ ] Migration backfills recognition rows without changing any existing `next_review_at`, ease or interval (Rust migration test).
- [ ] Practice after migration still shows the same due items for a pre-existing learner.
- [ ] Speaking, listening and recognition attempts write separate dimension rows.
- [ ] A speaking `unusable` attempt never lowers ease/interval or counts as incorrect.
- [ ] Session builder is deterministic for the same inputs; unit tests cover mix, redistribution, weakness priority and dedupe.
- [ ] A phrase mastered in recognition but weak in speaking is selected for speaking before another recognition item.
- [ ] Existing SM-2 unit tests remain green; new tests cover dimension routing and grade mapping.
- [ ] No network dependency.
### #117: Speaking-aware revision - Separate dimension rows for speaking/listening/recognition
- [ ] Migration backfills recognition rows without changing any existing `next_review_at`, ease or interval (Rust migration test).
- [ ] Practice after migration still shows the same due items for a pre-existing learner.
- [ ] Speaking, listening and recognition attempts write separate dimension rows.
- [ ] A speaking `unusable` attempt never lowers ease/interval or counts as incorrect.
- [ ] Session builder is deterministic for the same inputs; unit tests cover mix, redistribution, weakness priority and dedupe.
- [ ] A phrase mastered in recognition but weak in speaking is selected for speaking before another recognition item.
- [ ] Existing SM-2 unit tests remain green; new tests cover dimension routing and grade mapping.
- [ ] No network dependency.
### #119: Speaking-aware revision - Unusable speaking attempts don't lower ease/interval
- [ ] Migration backfills recognition rows without changing any existing `next_review_at`, ease or interval (Rust migration test).
- [ ] Practice after migration still shows the same due items for a pre-existing learner.
- [ ] Speaking, listening and recognition attempts write separate dimension rows.
- [ ] A speaking `unusable` attempt never lowers ease/interval or counts as incorrect.
- [ ] Session builder is deterministic for the same inputs; unit tests cover mix, redistribution, weakness priority and dedupe.
- [ ] A phrase mastered in recognition but weak in speaking is selected for speaking before another recognition item.
- [ ] Existing SM-2 unit tests remain green; new tests cover dimension routing and grade mapping.
- [ ] No network dependency.
### #121: Speaking-aware revision - Deterministic session builder with unit tests
- [ ] Migration backfills recognition rows without changing any existing `next_review_at`, ease or interval (Rust migration test).
- [ ] Practice after migration still shows the same due items for a pre-existing learner.
- [ ] Speaking, listening and recognition attempts write separate dimension rows.
- [ ] A speaking `unusable` attempt never lowers ease/interval or counts as incorrect.
- [ ] Session builder is deterministic for the same inputs; unit tests cover mix, redistribution, weakness priority and dedupe.
- [ ] A phrase mastered in recognition but weak in speaking is selected for speaking before another recognition item.
- [ ] Existing SM-2 unit tests remain green; new tests cover dimension routing and grade mapping.
- [ ] No network dependency.
### #123: Speaking-aware revision - Speaking-selected items prioritized over recognition
- [ ] Migration backfills recognition rows without changing any existing `next_review_at`, ease or interval (Rust migration test).
- [ ] Practice after migration still shows the same due items for a pre-existing learner.
- [ ] Speaking, listening and recognition attempts write separate dimension rows.
- [ ] A speaking `unusable` attempt never lowers ease/interval or counts as incorrect.
- [ ] Session builder is deterministic for the same inputs; unit tests cover mix, redistribution, weakness priority and dedupe.
- [ ] A phrase mastered in recognition but weak in speaking is selected for speaking before another recognition item.
- [ ] Existing SM-2 unit tests remain green; new tests cover dimension routing and grade mapping.
- [ ] No network dependency.
### #125: Speaking-aware revision - SM-2 tests remain green, new dimension tests pass
- [ ] Migration backfills recognition rows without changing any existing `next_review_at`, ease or interval (Rust migration test).
- [ ] Practice after migration still shows the same due items for a pre-existing learner.
- [ ] Speaking, listening and recognition attempts write separate dimension rows.
- [ ] A speaking `unusable` attempt never lowers ease/interval or counts as incorrect.
- [ ] Session builder is deterministic for the same inputs; unit tests cover mix, redistribution, weakness priority and dedupe.
- [ ] A phrase mastered in recognition but weak in speaking is selected for speaking before another recognition item.
- [ ] Existing SM-2 unit tests remain green; new tests cover dimension routing and grade mapping.
- [ ] No network dependency.
### #127: Speaking-aware revision - No network dependency
- [ ] Migration backfills recognition rows without changing any existing `next_review_at`, ease or interval (Rust migration test).
- [ ] Practice after migration still shows the same due items for a pre-existing learner.
- [ ] Speaking, listening and recognition attempts write separate dimension rows.
- [ ] A speaking `unusable` attempt never lowers ease/interval or counts as incorrect.
- [ ] Session builder is deterministic for the same inputs; unit tests cover mix, redistribution, weakness priority and dedupe.
- [ ] A phrase mastered in recognition but weak in speaking is selected for speaking before another recognition item.
- [ ] Existing SM-2 unit tests remain green; new tests cover dimension routing and grade mapping.
- [ ] No network dependency.
### #129: AI grammar insights - Production build hides button when AI off
- [ ] Production build with AI off: button hidden or shows "Not available in this build."
- [ ] With AI on: explanation loads for at least 3 patterns wired in content metadata (replace id heuristic).
- [ ] Network failure does not block phrase detail or audio.
- [ ] Security review: no secrets in bundle; request payload documented.
### #131: AI grammar insights - AI explanation loads for 3 patterns with metadata
- [ ] Production build with AI off: button hidden or shows "Not available in this build."
- [ ] With AI on: explanation loads for at least 3 patterns wired in content metadata (replace id heuristic).
- [ ] Network failure does not block phrase detail or audio.
- [ ] Security review: no secrets in bundle; request payload documented.
### #133: AI grammar insights - Network failure doesn't block phrase detail
- [ ] Production build with AI off: button hidden or shows "Not available in this build."
- [ ] With AI on: explanation loads for at least 3 patterns wired in content metadata (replace id heuristic).
- [ ] Network failure does not block phrase detail or audio.
- [ ] Security review: no secrets in bundle; request payload documented.
### #135: AI grammar insights - Security review for no secrets in bundle
- [ ] Production build with AI off: button hidden or shows "Not available in this build."
- [ ] With AI on: explanation loads for at least 3 patterns wired in content metadata (replace id heuristic).
- [ ] Network failure does not block phrase detail or audio.
- [ ] Security review: no secrets in bundle; request payload documented.
### #137: Human phrase audio - At least 30 approved human recordings pass validation
- [ ] At least N approved human recordings (target TBD, suggest 30+) pass validation and ship in bundle.
- [ ] Phrase detail and exercises prefer human asset when `review_status: approved`.
- [ ] Fallback to existing TTS asset when human file missing (no broken playback).
### #139: Human phrase audio - Phrase detail prefers human asset when approved
- [ ] At least N approved human recordings (target TBD, suggest 30+) pass validation and ship in bundle.
- [ ] Phrase detail and exercises prefer human asset when `review_status: approved`.
- [ ] Fallback to existing TTS asset when human file missing (no broken playback).
### #141: Human phrase audio - Fallback to TTS when human file missing
- [ ] At least N approved human recordings (target TBD, suggest 30+) pass validation and ship in bundle.
- [ ] Phrase detail and exercises prefer human asset when `review_status: approved`.
- [ ] Fallback to existing TTS asset when human file missing (no broken playback).

# Kannada speaking priorities

This is a working order for one learner: practice speaking and understanding Kannada regularly. GitHub issues are the source of truth for scope and status. Within a group, select the smallest useful next step; the order can change with actual practice.

## 1. Make daily speaking dependable

Verify the reported wrong-phrase recording on the physical iPhone first, then complete the speaking session and recovery checks. The latest device launch alone does not verify these flows.

- [#156](https://github.com/rparthas/kannada_lingo/issues/156) — Recordings are not correctly saved against the phrase
- [#11](https://github.com/rparthas/kannada_lingo/issues/11) — Speaking practice mode - Complete 5-phrase session on physical iPhone
- [#16](https://github.com/rparthas/kannada_lingo/issues/16) — Speaking practice mode - Session state preserved on screen return
- [#17](https://github.com/rparthas/kannada_lingo/issues/17) — Speaking practice mode - Airplane mode support without AI/network

## 2. Build listening comprehension and natural input

Use short dialogues and good audio to train understanding. Approved human recordings depend on obtaining and reviewing the recordings; existing audio remains useful in the meantime.

- [#71](https://github.com/rparthas/kannada_lingo/issues/71) — Listening comprehension - 20 dialogue exercises with audio
- [#72](https://github.com/rparthas/kannada_lingo/issues/72) — Listening comprehension - Transcript hidden before answer submission
- [#73](https://github.com/rparthas/kannada_lingo/issues/73) — Listening comprehension - Normal and slow playback work offline
- [#74](https://github.com/rparthas/kannada_lingo/issues/74) — Listening comprehension - Approved transcript text versioned with audio
- [#75](https://github.com/rparthas/kannada_lingo/issues/75) — Listening comprehension - Results persist with Rust test
- [#76](https://github.com/rparthas/kannada_lingo/issues/76) — Listening comprehension - Listening results available to revision layer
- [#77](https://github.com/rparthas/kannada_lingo/issues/77) — Listening comprehension - Dialogues load on fresh install from bundle
- [#78](https://github.com/rparthas/kannada_lingo/issues/78) — Listening comprehension - Accessibility labels for one-handed use
- [#137](https://github.com/rparthas/kannada_lingo/issues/137) — Human phrase audio - At least 30 approved human recordings pass validation
- [#139](https://github.com/rparthas/kannada_lingo/issues/139) — Human phrase audio - Phrase detail prefers human asset when approved
- [#141](https://github.com/rparthas/kannada_lingo/issues/141) — Human phrase audio - Fallback to TTS when human file missing

## 3. Practice conversations in context

Start with a small useful offline scenario and expand toward the five scenarios. These issues describe the engine and its content together; implement incrementally.

- [#63](https://github.com/rparthas/kannada_lingo/issues/63) — Conversation scenarios - Scenario files pass validation
- [#64](https://github.com/rparthas/kannada_lingo/issues/64) — Conversation scenarios - Offline completion with bundled audio
- [#65](https://github.com/rparthas/kannada_lingo/issues/65) — Conversation scenarios - Multiple accepted responses per decision point
- [#66](https://github.com/rparthas/kannada_lingo/issues/66) — Conversation scenarios - Approved content for all partner turns
- [#67](https://github.com/rparthas/kannada_lingo/issues/67) — Conversation scenarios - Transcript hidden until requested
- [#68](https://github.com/rparthas/kannada_lingo/issues/68) — Conversation scenarios - Hints on wrong answers, no dead-end
- [#69](https://github.com/rparthas/kannada_lingo/issues/69) — Conversation scenarios - Completion summary with unaided-turn count
- [#70](https://github.com/rparthas/kannada_lingo/issues/70) — Conversation scenarios - content_version bump with backup pass
- [#46](https://github.com/rparthas/kannada_lingo/issues/46) — Conversation engine - Reducer tests for all state transitions
- [#47](https://github.com/rparthas/kannada_lingo/issues/47) — Conversation engine - Deterministic same state + response yields same next step
- [#48](https://github.com/rparthas/kannada_lingo/issues/48) — Conversation engine - Spoken and typed responses drive engine
- [#49](https://github.com/rparthas/kannada_lingo/issues/49) — Conversation engine - Session persistence after app restart
- [#50](https://github.com/rparthas/kannada_lingo/issues/50) — Conversation engine - Validation rejects unknown references
- [#51](https://github.com/rparthas/kannada_lingo/issues/51) — Conversation engine - Five scenarios load offline
- [#52](https://github.com/rparthas/kannada_lingo/issues/52) — Conversation engine - Content updates preserve learner sessions

## 4. Bring weak spoken phrases back for review

Prioritize speaking recall while preserving existing review history and working offline.

- [#113](https://github.com/rparthas/kannada_lingo/issues/113) — Speaking-aware revision - Migration backfills recognition rows without changing review state
- [#115](https://github.com/rparthas/kannada_lingo/issues/115) — Speaking-aware revision - Practice shows same due items after migration
- [#117](https://github.com/rparthas/kannada_lingo/issues/117) — Speaking-aware revision - Separate dimension rows for speaking/listening/recognition
- [#119](https://github.com/rparthas/kannada_lingo/issues/119) — Speaking-aware revision - Unusable speaking attempts don't lower ease/interval
- [#121](https://github.com/rparthas/kannada_lingo/issues/121) — Speaking-aware revision - Deterministic session builder with unit tests
- [#123](https://github.com/rparthas/kannada_lingo/issues/123) — Speaking-aware revision - Speaking-selected items prioritized over recognition
- [#125](https://github.com/rparthas/kannada_lingo/issues/125) — Speaking-aware revision - SM-2 tests remain green, new dimension tests pass
- [#127](https://github.com/rparthas/kannada_lingo/issues/127) — Speaking-aware revision - No network dependency

## 5. Investigate automatic feedback

First verify whether on-device Kannada recognition is actually available and useful on the iPhone. Continue with the adapter and answer evaluation only if it helps practice; typing and self-assessment remain useful fallbacks.

- [#21](https://github.com/rparthas/kannada_lingo/issues/21) — Speech recognition adapter - On-device kn-IN recognition on physical iPhone
- [#23](https://github.com/rparthas/kannada_lingo/issues/23) — Speech recognition adapter - Fallback UI for unavailable kn-IN model
- [#24](https://github.com/rparthas/kannada_lingo/issues/24) — Speech recognition adapter - Permission denial recovery without app restart
- [#22](https://github.com/rparthas/kannada_lingo/issues/22) — Speech recognition adapter - Airplane mode detection in recognition
- [#25](https://github.com/rparthas/kannada_lingo/issues/25) — Speech recognition adapter - No audio engine leaks on stop cycles
- [#26](https://github.com/rparthas/kannada_lingo/issues/26) — Speech recognition adapter - Code review for requiresOnDeviceRecognition=true
- [#27](https://github.com/rparthas/kannada_lingo/issues/27) — Speech recognition adapter - Info.plist speech permission configuration
- [#28](https://github.com/rparthas/kannada_lingo/issues/28) — Speech recognition adapter - Typed fallback in all failure modes
- [#20](https://github.com/rparthas/kannada_lingo/issues/20) — Speech recognition adapter - Pluggable adapter for unit testing
- [#30](https://github.com/rparthas/kannada_lingo/issues/30) — Spoken answer evaluation - All accepted answers evaluate as match
- [#31](https://github.com/rparthas/kannada_lingo/issues/31) — Spoken answer evaluation - Missing word evaluates as near with wordDiff.missing
- [#32](https://github.com/rparthas/kannada_lingo/issues/32) — Spoken answer evaluation - Word-order variation does not produce mismatch
- [#33](https://github.com/rparthas/kannada_lingo/issues/33) — Spoken answer evaluation - Empty/low-confidence transcripts are unusable
- [#34](https://github.com/rparthas/kannada_lingo/issues/34) — Spoken answer evaluation - Typed fallback same evaluation path
- [#35](https://github.com/rparthas/kannada_lingo/issues/35) — Spoken answer evaluation - Persist attempt data with Rust read-back test
- [#36](https://github.com/rparthas/kannada_lingo/issues/36) — Spoken answer evaluation - No pronunciation accuracy claims in feedback
- [#37](https://github.com/rparthas/kannada_lingo/issues/37) — Spoken answer evaluation - Offline only, no transcript transmission

## 6. Personalize practice

A saved phrase list can focus practice on phrases encountered in real life.

- [#87](https://github.com/rparthas/kannada_lingo/issues/87) — Personal phrasebook - Save/unsave persists across restart
- [#89](https://github.com/rparthas/kannada_lingo/issues/89) — Personal phrasebook - Offline list with multilingual filtering
- [#91](https://github.com/rparthas/kannada_lingo/issues/91) — Personal phrasebook - Practice these restricts to saved items only
- [#93](https://github.com/rparthas/kannada_lingo/issues/93) — Personal phrasebook - Backup preserves saves, handles orphans gracefully
- [#95](https://github.com/rparthas/kannada_lingo/issues/95) — Personal phrasebook - Saving does not affect SM-2 state or XP
- [#97](https://github.com/rparthas/kannada_lingo/issues/97) — Personal phrasebook - Entry point no fifth bottom tab
- [#99](https://github.com/rparthas/kannada_lingo/issues/99) — Personal phrasebook - Note text length-limited and plain text

## 7. Optional enhancements

Revisit an AI coach, grammar explanations and a detailed dashboard after the core speaking and conversation loop proves useful.

- [#54](https://github.com/rparthas/kannada_lingo/issues/54) — AI conversation coach - AI off by default with deterministic offline behavior
- [#55](https://github.com/rparthas/kannada_lingo/issues/55) — AI conversation coach - No secrets in client bundle
- [#56](https://github.com/rparthas/kannada_lingo/issues/56) — AI conversation coach - 10-turn context maintenance in mocked provider
- [#57](https://github.com/rparthas/kannada_lingo/issues/57) — AI conversation coach - Feedback references actual utterance, separates suggestion from rule
- [#58](https://github.com/rparthas/kannada_lingo/issues/58) — AI conversation coach - AI turns persist with source=ai, curriculum unchanged
- [#59](https://github.com/rparthas/kannada_lingo/issues/59) — AI conversation coach - Only recognized text sent, no audio paths
- [#60](https://github.com/rparthas/kannada_lingo/issues/60) — AI conversation coach - Network failure fallback with visible banner
- [#61](https://github.com/rparthas/kannada_lingo/issues/61) — AI conversation coach - Validation rejects malformed responses
- [#129](https://github.com/rparthas/kannada_lingo/issues/129) — AI grammar insights - Production build hides button when AI off
- [#131](https://github.com/rparthas/kannada_lingo/issues/131) — AI grammar insights - AI explanation loads for 3 patterns with metadata
- [#133](https://github.com/rparthas/kannada_lingo/issues/133) — AI grammar insights - Network failure doesn't block phrase detail
- [#135](https://github.com/rparthas/kannada_lingo/issues/135) — AI grammar insights - Security review for no secrets in bundle
- [#79](https://github.com/rparthas/kannada_lingo/issues/79) — Proficiency dashboard - Formula documentation with unit tests
- [#80](https://github.com/rparthas/kannada_lingo/issues/80) — Proficiency dashboard - Rates hide below minimum threshold
- [#81](https://github.com/rparthas/kannada_lingo/issues/81) — Proficiency dashboard - Include unusable attempts in count but not rates
- [#82](https://github.com/rparthas/kannada_lingo/issues/82) — Proficiency dashboard - North Star metric for unaided conversation turns
- [#83](https://github.com/rparthas/kannada_lingo/issues/83) — Proficiency dashboard - Offline load without AI configuration
- [#84](https://github.com/rparthas/kannada_lingo/issues/84) — Proficiency dashboard - Existing Progress metrics preserved
- [#85](https://github.com/rparthas/kannada_lingo/issues/85) — Proficiency dashboard - Query performance acceptable on 190-phrase dataset
- [#86](https://github.com/rparthas/kannada_lingo/issues/86) — Proficiency dashboard - No new bottom-nav item, discoverable from Progress

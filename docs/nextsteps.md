# Next steps

Prioritized plan of action for the open issues, plus proposed new issues.

## Prioritized plan (from Athena)

1. **Daily speaking** — #156: D verify recording-to-phrase association and playback; #11/#16/#17: D finish hidden-text, retry/take retention and microphone recovery checks. Fix failures found (C).
2. **Listening** — #71–78: C connect existing validator and listening UI to bundled import/selection, then add dialogue content, persistence/revision integration and accessibility. D verify offline normal/slow playback, transcript hiding, fresh install and accessibility. #137/#139/#141: C asset selection/fallback and validation.
3. **Conversations** — #46–52, then #63–70: C build deterministic engine/schema and tests, then one offline scenario, persistence and content migration. D check offline audio, transcript hiding, hints and summary.
4. **Speaking-aware revision** — #113/#115/#117, then #119/#121/#123/#125/#127: C preserve review state while adding dimensions, then deterministic selection.
5. **Automatic speech feedback** — #21 first: D determine whether on-device kn-IN recognition is usable. #20/#22–28 and #30–37: C complete adapter/fallback/evaluator gaps; D verify permission recovery, unavailable models and repeated stop/start.
6. **Personal phrasebook** — #87/#89/#97, then #91/#93/#95/#99: C add save/list entry point, saved-only practice, restore, isolation and safe notes; D verify restart and restore.
7. **Optional enhancements** — #54–61 AI coach, #129/#131/#133/#135 grammar, #79–86 dashboard: C after the offline core proves useful; off-by-default fallback first.

## Proposed new issues

1. **Wire bundled dialogues into offline import and selection** (candidate child of #77).
   - Feature Area: Listening comprehension
   - Learner outcome: choose and hear bundled dialogues without network access
   - Acceptance criteria:
   - [ ] Validated dialogue files are bundled, imported and discoverable on fresh install.
   - [ ] Listening selects an imported dialogue; normal and slow local audio resolve offline.
   - [ ] Automated tests cover multiple dialogues and invalid or missing assets.
   - Relevant files: src-tauri/src/content/import.rs, src/app/AppShell.tsx, src/features/listening/ListeningPracticeScreen.tsx, scripts/validate-content.mjs, content/curriculum/dialogues/
2. **Automate repeatable iOS listening verification** (optional tooling task).
   - Feature Area: Device verification
   - Learner outcome: reliable offline listening and transcript privacy
   - Acceptance criteria:
   - [ ] An installed-app iOS test or scripted harness checks dialogue discovery, transcript hidden before submission and restart persistence.
   - [ ] Record build, device/OS and results; document audio quality, accessibility and hardware checks that remain manual.
   - [ ] Link evidence and remaining manual checks from the existing checklist.

## Consolidation (not a new feature)

Audit #71–78, #87–99 and #113–127 for repeated parent criteria; retain a canonical parent and preserve unique criteria and dependencies before closing exact duplicates.

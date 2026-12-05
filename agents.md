# Agent Guidelines

## TDD Workflow

Follow strict Test-Driven Development for all changes:

1. **Write a failing test first** (Red) - Define the expected behavior before implementing
2. **Make the test pass** (Green) - Write minimal code to satisfy the test
3. **Refactor** (Refactor) - Clean up code while keeping tests green
4. **Run full test suite** - Ensure no regressions

### Test Commands
```bash
# Run all tests
npm test

# Run specific test file
npm test -- tests/unit/exercise-continue.test.tsx

# Watch mode
npm run test:watch
```

## Code Standards

- All new code must have tests
- Use TypeScript strict mode
- Follow existing component patterns in `src/components/exercises/`
- Prefer composition over inheritance
- Keep components focused on single responsibility

## GitHub Issue Workflow

All work follows from GitHub issues:

1. **Fetch issue details** using `gh issue view <number>`
2. **Read acceptance criteria** and create a test plan
3. **Write failing tests first** (TDD Red phase)
4. **Implement** to make tests pass (TDD Green phase)
5. **Refactor** if needed (TDD Refactor phase)
6. **Run full test suite** to ensure no regressions
7. **Mark issue as done** using `gh issue close <number>` with evidence comment

### Issue Tracking
- Issues are the source of truth for scope and acceptance criteria
- Do not duplicate issue status in docs — link to the issue instead
- Close only when every acceptance criterion is checked with evidence

## Navigation Flow

### Exercise Flow
1. **LessonPlayerScreen** - Uses `key={exercise.id}` on `ExerciseRenderer` → full remount on exercise change
2. **PracticeScreen** - No key on `ExerciseRenderer` → relies on internal `useEffect` reset (fixed above)
3. **ExerciseRenderer** - Handles Check → Continue transition via `pending` state
4. **ExerciseContinueBar** - Shows feedback and Continue button after check

### Button States
| Exercise Type | Initial Button | After Check |
|--------------|----------------|-------------|
| MCQ (listen_identify, kannada_to_english) | Check | Continue |
| Text input (english_to_kannada, fill_blank) | Check | Continue |
| Sentence construction | Check order | Continue |
| Vocabulary flashcard | Reveal meaning | Continue |
| Listen & repeat | Self-assess buttons | N/A |
| Scripted conversation | Continue (per step) | N/A |

## Running Checks

```bash
# Type checking
npx tsc --noEmit

# Build
npm run build

# Tests
npm test
```
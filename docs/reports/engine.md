# ENGINE report

## 1. Brief, line by line
1. `tests/engine/spec.test.ts`: done for 76 of the 81 assertions. The 5 `matchName` lines are left to VOICE (`src/speech/names.ts` does not exist yet, `tests/speech/` is empty).
2. Cards (`facts.ts`, `cards.ts`): done (333 facts, 75 garden cards, limits, 4 new facts, spreading, repeat after 3 and 6, clock moved back).
3. `session.ts`: done.
4. `progress.ts`: done. Stars: `starsFor` takes the three facts; the screen decides "beat own time / champion question".
5. `tests.ts`: done.
6. `mastery.ts`: done.
7. `metrics.ts`: done except "which film scene was replayed": attempts do not record it.
8. `src/placement/`: done (`rules.ts`, `machine.ts`, `gaps.ts`; `seedCards` re-exported).
9. Placement simulation: done, 400,000 per case, all pass: `evidence/sim/placement.txt`.
10. 60-day children and the gap child: done: `evidence/sim/children.txt`.
- `docs/ENGINE.md`: done; every function it names is exported (checked by a script).

## 2. Tests
`npx vitest run tests/engine tests/placement tests/kids-sim`
```
 Test Files  7 passed (7)
      Tests  71 passed (71)
```
`npx tsc --noEmit | grep -E "tests/(engine|placement|kids)|tools/sim|src/engine/[a-z]*\.ts|src/placement"`: no lines.
`tools/heavy.sh npx tsx tools/sim/placement.ts`: last line `all cases pass` (lowest within-one: 91.9% where 91 is needed, 89.0% where 88 is needed; max questions 22 / 16).

## 3. Screenshots
None: no screens in this brief.

## 4. Decisions
- Refids of session steps: read them with `stepRef`. Trains: `understand` then `practice`; a garden lesson is one `understand`; tests and cures are `practice` steps.
- Review day (cards 2 days late) only if the last day played had a lesson, so two review-only days never follow each other.
- A card climbs at most one box a day; any wrong answer drops it to box 1.
- Cards after placement: all facts of known stages, one card per other known stage (not per lesson), else the daily limit is exceeded for weeks.
- Speed check: a wrong answer counts as 10 s in the group median; groups open by the highest gate passed (a-3, a-4, m-4, d-2).
- Written exit and stage tests may be all `written` (the "not 3 in a row" rule cannot hold there).
- World tests: a-9 and a-10 give the 4 written questions. Multiply: 10 tables, 3 typed and 3 written big, 4 word problems. Garden party, week and month have no pass mark.
- Test levels: choices at 4, typed and written at 6, garden at 4.
- The strengthening cure also starts after 3 days of play on one lesson without finishing it.
- Skip tests are offered to a "right but slow" child once the facts of that station are fast; after a fail, not again for 4 days.
- One ticket per new star; one per garden lesson.

## 5. Contract requests
1. `src/types.ts`: `ChildState.placementDraft` should also hold `run?: unknown` (the saved machine). Now it is stored as an extra field (`draftOf` / `resume`).
2. BUILDER: card ids are `cardOf(op,a,b) ?? lessonCardId(lessonId)`, garden numbers `numberCardId(n)`.
3. BUILDER: each train lesson needs 2 or more types that can be typed (`TYPED_TYPES`), or its generator must also make `type-answer` and `missing-number`; `testPlan` adds them when there are fewer. A stage needs 8 or more types over its lessons for the stage test.
4. APP: call `startDay` and save before `buildSession`. LESSON: call `onAnswer` for every answer and `finishTest` after each test; exit answers use mode `exit`, repairs `learn`.

## 6. Weak or untested
- Lesson files and gates are still empty: all tests use the fallback types and times in `catalog.ts`. Run the three test folders again when content lands.
- The children are a model (accuracy and speed that improve with answers), not real children; screens and generators are not in the simulation.
- `summary`, `speedChange`, `hardFacts`, `writtenReport`, `filmStops` have thin or no direct tests.
- Test runs are rebuilt from attempts in chunks of the test size: a test abandoned half way would shift the chunks.

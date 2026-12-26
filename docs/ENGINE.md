# ENGINE: what to call

Pure functions: time and randomness come in as arguments. Import from `src/engine` and `src/placement`. State changes return a new `ChildState`; save it with `store.update(id, ...)`.

## A day (APP)
- `startDay(state, now): ChildState` call and save before building: spreads a pile of late cards.
- `buildSession(state, now): SessionStep[]` today's steps; never empty.
- `stepRef(step): StepRef` reads a `refId`: `count` (count to), `cards` (late = review day), `gap` (stage), `test` (kind, ref), `strengthen` / `lesson` (lessonId), `free`, `reward`. Kinds: trains use `understand` / `practice`; a garden lesson is one `understand` step (the whole lesson); tests and cures come as `practice`.
- `countTarget(state): number` where the morning count stops.
- `reviewCards(state, now): Card[]` the cards of the review step (3 to 6 in the garden).

## Answers and progress (LESSON)
- `onAnswer(state, attempt, now)` call for every answer after `store.attempt`: moves the card, counts the day. First answers in a test use mode `exit` / `stage` / `world`; repairs use `learn`.
- `finishTest(state, kind, ref, right, now): { state, passed, note }` once, after the attempts are saved. `note`: `moved-back`, `suggest-skip`, `strengthen`, `return-station`.
- `countSkip(answers, reactionMs, speedEnabled)` the `right` of a skip test (inside the final time).
- `finishLesson`, `passStage`, `passWorld`, `openStage` (parent), `setHalfLesson` (understand day done), `addStars`, `starsFor({right,total,helped,beatSelf})`, `raceResult(state, lessonId, perMinute)`, `recordDay`.
- `lessonStatus(state, id)`: `locked` / `open` / `tested` / `done`. `nextUp(state)`: lesson, stage test, world test, Aswan, finished. `aswanOpen(state)`: the challenge may be played. `nextLesson`, `currentStage`, `stageIsOpen`.
- `strengthening(state, now)`: `{ lessonId, errorType }` or null: cure, then 4 questions of the lesson at levels 2 to 5 (picture first), then a new exit test.
- `suggestSkip(state)`, `exitRuns(state, lessonId)`, `stageRuns(state, stage, 'stage'|'skip')`, `isMastered(attempts, lessonId, {speedEnabled, reactionMs})`.

## Tests
- `testPlan(kind, ref, state, rng): { items: {lessonId,type,level,round?}[], pass, timed }`; kind `exit` (ref lesson), `stage`, `skip` (ref stage), `world` (ref world), `week`, `month`, `aswan`.
- `passMark(kind, ref): { total, pass }`. `uniqueQuestions(items, make(item, avoid))` builds them with no repeat. `monthlyStages(state)`.

## Cards
- Ids: `add:5+8`, `sub:13-8`, `mul:7x8`, `div:56/7`, `num:7`, `ten:40`, `lesson:a-5-2`. Generators: use `cardOf(op,a,b) ?? lessonCardId(lessonId)`, garden numbers `numberCardId(n)`.
- `dueCards(state, now, world)`, `spreadPile`, `repeatWrong(queue, index, same?)` (again after 3 and after 6), `targetFor(state, cardId, lessonId, now)`, `reviewCard`, `seedCards(result, attempts, childId, now)`, `FACTS`, `factOf`, `GARDEN_CARD_IDS`.
- `moveCard`, `nextSupport`, `currentTarget`, `checkAnswer`, `mistakeOf`, `longDivision`, `helperTable`, `formatNumber`, `formatEquation`, `toDigits`, `variantOf`, `makeRng`.

## Placement (`src/placement`)
- `startRun(age, {by:'parent'|'picture'|'age', answer}, seed): Run`; `current(run)` says what to show: `gate` (stage, index 0..3), `rest`, `copy`, `speed` (fact), `easy` (uncounted), `done` (result).
- `gateQuestion(gateOf(stage), run, index, gender)`; `answer(run, correct)` ("I don't know yet" = false); `rested(run)`; `copied(run, reactionMs)`; `speedAnswer(run, correct, firstTapMs)`.
- Save `draftOf(run)` into `placementDraft` after each step; `resume(draft)` continues. At the end save `reactionMs` and call `applyPlacement(state, result, now)` (engine): sets start, opens stages, seeds cards.
- `scoreGate`, `nextGate`, `speedGroup`, `placementResult`, `newPlacement`, `startGate`, `nextGapCheck(result, attempts)`, `gapCheck(...)`, `resultOf(run)`.
- Gap questions: mode `gap`, two per day, the first two of the stage's gate. A `practice` step `test:skip:<stage>` follows two wrong ones; failing it makes a return station.

## Parent page (`src/engine/metrics.ts`)
- `computeMetrics(attempts, reactionMs, {world:'garden'|'trains'}?)`: all null under 20 answers (10 garden); `answersLeft(attempts, opt)` for "still early, N left"; `answersBehind(key, attempts, opt)` for the answers behind a number.
- `factMap(state, '+'|'-'|'*'|'/')` 10x10 cells `none` / `learning` / `slow` / `solid`; `speedChange(state, now)`; `hardFacts`; `summary(state, now)` and `weeklyReport(state, now)` as data (the page words them); `topErrors`, `writtenReport`, `filmStops`, `gardenMeasures`, `playMs`, `playDays`. Start and reason: `state.placement`; return stations: `state.returnStages`.

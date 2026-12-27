# LESSON report (27 Dec 2026)

## 1. The brief
1. `QuestionStage`, 16 widgets, all 52 types: **done**. Touch, pull (pointer events, `touch-action: none`), tap-tap and keyboard for each; one answer from two fingers or fast taps; `onTouch` at the first touch; `choices` (row, grid, stack, carried tiles, speaking choices), `type` with the remainder key, `tap-all`, `place`, `line` (snap, magnifier when the steps are fine, step buttons), `order`, `pairs`, `trace` (20 digits), `sort`, `pick`, `cells`, `grid` (7 help levels, picture under or beside the paper, step names, carry and break notes, "remind me", check with the opposite operation; 6-digit division fits 375 wide), `bank` (to billions by groups of three), `fill`, `bar`, `tap-part`.
2. `useRun`: **done**. Pure rules in `run.ts`, stopwatch in `watch.ts`, lines in `feedback.ts`. Ladder, own cure lines, help without punishment, replay, pause, leaving and coming back to the same question, records and times by the measuring rules, `nextSupport`, engine `onAnswer` (cards), no repeats.
3. `GameShell`: **done**. Loads a game (3 s at most) or draws the question itself; a game that crashes or meets a foreign type falls back too; picture modes; first-time line and hand; race 60 to 90 s, open at 90%, cut by a call, a locked screen or pause and then not counted.
4. Lesson journey: **done** for trains and garden, with the two-day offer, `remember` (two misses play scenes of the older film), language button, words with sound, parent's card, wagon, stars, garden reward, cure lesson, race of its own.
5. `test` (stage, skip, world, week, month, Aswan in four rounds) and `review` (cards, gap questions): **done**.
6. ENGINE functions and BUILDER generators are used everywhere; previews show hand-written samples and real generated questions.
7. Words `src/i18n/lesson.ts`, 126 spoken lines in `src/content/voice/lesson.ts` (boy and girl form, English): **done**.

## 2. Tests
@@TESTS@@

## 3. Pictures looked at
`evidence/lesson/`: sheets of all 52 types and 20 harder written ones per variant, the shell in its states, the whole journey in ar-arab and en-latn, garden, division, station round, review. Fixed after looking: wide sums did not shrink; picture choices were tiny or as tall as the screen; marks of later division rounds showed too early; numbers stood high in their tiles; the typed number vanished when it turned green (frame was mounted again); the pad refused a new number after a slip; the solution was skipped by the browser's late click (`press` now swallows it); my class names collided with the kit (all are `q-…` now); a story overflowed Fennok's bubble; division paper too small beside its picture; result train drawn outside.

## 4. Decisions
- The written grid uses two rows of five keys instead of the 3x4 pad: a six-digit division has 14 rows and must fit 667 without scrolling.
- "Close" sits inside the pause card (saved, one touch more, no exit by accident). Touching Fennok or his bubble repeats the question.
- The level starts again to count after each change, so eight clean answers lead 2, 2, 3, 3, 4, 4, 5, 5 as the plan says.
- Long written lessons (a-12, m-8, d-5, d-6): 4 questions "alone" with one level up after each clean one, not 8 (8 would take 15 to 20 minutes).
- In written sums the ladder follows the cell: three slips on one cell play the solution, slips on different cells do not.
- A sum that stands on the screen is read aloud only when the kind of question changes; its time starts when it is shown. A question that is only heard has no time when it is answered before the end of the sound.
- Second story of `apply` without picture; the first with it. Champion question instead of the third star wherever no race was run.
- Rounds answer neutrally ("تمام، اللي بعده"), then the wrong ones are repaired with every help.
- Tracing uses the strokes of `src/shapes/strokes.ts`, so the film and the finger write alike.
- The place inside a lesson lives in `localStorage` (written at once), not in the child's backup.

## 5. Contract requests
- ENGINE `checkAnswer`: it removes commas from the answer but not from `question.answer`, so every list answer (`1,2,0`, `60,24,84`) counts as wrong. `src/ui/lesson/judge.ts` works around it; please compare both sides the same way.
- FILM: call `afterFilm(childId, lessonId)` at the end of the lesson film.

## 6. Weak or untested
- No recordings yet: times and pace of speech were seen only with captions. Safari and a real phone were not tried.
- The older film before "remember" and the film step were only passed through (the player is not there yet).
- World rounds, Aswan, week and month run on the same code as the station round but could not be played with real questions: only three lessons exist.
- Things to count in the garden are drawn 52 to 60 px; a touch beside one counts for the nearest within 52 px, so the real target is over 100 px, but the automatic check still lists them.
- With a third warm-up lesson missing the question is skipped silently.

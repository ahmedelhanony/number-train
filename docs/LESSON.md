# LESSON: questions on screen and the run around them

Import from `src/ui/widgets` (what draws a question) and `src/ui/lesson` (what runs a list of questions). Preview: `preview/widgets.html` (parameters in the head of `preview/widgets.tsx`).

## A game plugs in like this

```tsx
// src/games/<id>/index.tsx
const Stage: FC<GameStageProps> = (p) => { … };
export default { id: '<id>', Stage, instruction: 'game.<id>', demo: ['.my-rider', '[data-drop="seat"]'] } satisfies GameDef;
```
The shell gives the header, Fennok, the sound, help, pause, the reaction lines, the full solution and the record. The Stage draws the game and calls:
- `p.onTouch()` at **every** touch of the child (the first one stops the clock, each one silences Fennok), before you speak yourself;
- `p.onAnswer(value)` once, in the format of `question.answer`. Ignore touches while `p.busy`.

| prop | meaning for a game |
|---|---|
| `picture` | `visible` at levels 1–2 and in the garden, `flash` at 3 (hide after 2 s, show again with `hint >= 1`), `hidden` from 4 |
| `hint` | 0 first try; 1 make the important part glow; 2 make Fennok's first move yourself (`question.solve[0]`: `tokens`, `shape`); 3 never reaches you: the shell plays `solve` in your place |
| `result`, `busy` | `right` / `wrong` for about 0.9 / 0.65 s, then `busy` is false again: same question after a slip, a new `question.id` otherwise |
| `round`, `rounds` | 1-based; a question that comes back does not count again. Use it for the story of the round |
| `pace` | 0..1, race only |

The area is 351 px wide on a 375 phone and 475 to 500 px high (never under 430); it may be larger. Fill it (`height: 100%`), do not scroll. `[data-world='garden']` is set around you, so `--primary`, `--action`, `--tap` (80px) are already right. Prefix your CSS classes: all styles are global (`q-` is mine, the kit uses plain names).

A crash in a Stage falls back to `QuestionStage`; so does a type outside the game's `SUPPORT` row, and a game that needs more than 3 s to open. First time in a game: the line `instruction`, then a hand that moves over `demo` (hit ids or CSS selectors, in order) until the first touch.

## Pieces for your Stage

- `<AnswerArea {...p} onValue={setTyped} />`: ticket buttons or the number pad under your picture, for `choices` and `type` questions. With `onValue` you show the typed number in your own place; without it a slot stands above the pad. A garden question never shows the pad.
- `<QuestionStage {...p} />`: the whole question by its widget. `station-boss` draws its ready questions with it.
- `<Sum tokens digits lang values glow max mark drop onSign />`: the equation, right to left with ١٢٣, shrinks to fit, breaks once when very long. `values` fill the `?`. `drop` makes each `?` a `data-drop="slot:0"`. `onSign(index)` turns signs into buttons `[data-hit="op-<index>"]`.
- `<Tile mark off onPress onDown>`: the ticket / plant sign. `mark`: `on` chosen, `glow` hint, `tried`, `right`, `wrong`.
- `<LabelView label lang digits size />`, `<Words text digits />` (text with numbers), `<ShapeBox spec lang digits motion onHit />` (a shape as large as its parent), `<Art kind size />` (flower, critter, thing), `<Fit max min>`.
- `press(run, { onDown, disabled })`: spread on a button. Works with a sliding finger, a second finger and the keyboard, and stops the late click from hitting what appears next. Use it instead of `onClick` where a press changes the screen.
- `useDrag(rootRef, { disabled, onDown, onTap, onDrop })` returns `bind(id)`: spread it on anything that can be carried; places are `[data-drop="name"]` inside the root, 46 px of tolerance. `onTap` is the tap-tap way and the keyboard. The thing needs `touch-action: none` (every `[data-drag]` inside `.qs` has it).
- `const once = useOnce(p.busy, p.question.id)`; `once(() => p.onAnswer(v))`: one answer from two fingers or fast taps.
- `useTools(p.lang)`: `say(line)` counting aloud and special lines (not questions or reactions: the shell says them), `replay()`, `race` (`way` 0..1 to the station, `right`, `shadow` = right answers of the best run at this moment, or null; outside a race `race` is null), `failedAt(step, errorType?, slips?)` just before a wrong `onAnswer` in written sums: which step failed, which mistake, and how many slips on this one cell (the ladder then follows the cell).
- `<GridSheet grid digits typed now glow bad hidden />`: the squared paper of `written` questions; cell ids as in `src/engine/generators/kit-written.ts`. `Pile` and `PlaceSign`: piles of riders, wagons, trains.

## Running a list of questions

```tsx
const run = useRun({
  child: state.profile, lang, mode: 'learn', rules: 'learn',
  slots: Array.from({ length: 8 }, () => ({ lessonId, type: null, level: null })),   // null = the game and the run choose
  level: 2, game: 'fill-wagon', place: `${childId}/${lessonId}/alone`, onDone: (r) => …,
});
return <GameShell run={run} game="fill-wagon" onLeave={() => goHome(childId)} />;
```
- `rules`: `learn` (hints, level follows the child, a question that needed the full solution returns after three others), `test` (one answer each, neutral reply, no help), `race` (`seconds`, `best`; ends by itself; cut by a call or the pause button and then not counted).
- Slot: `{ lessonId, type, level, ready? }`; `ready` is a finished `Question` (gates, cards, boss). `make(slot, level, avoid)` replaces the generator.
- `comeBack: 'wrong'` for reviews (again after 3 and after 6 more). `guide` lets Fennok say the first step of every question. `intro` is said first. `place` keeps the run after every answer and goes on from it; `dropPlace(key)` forgets it.
- Result: `{ right, total, helped, level, log, perMinute }`; `log` holds every question with the first wrong answer, for repairs.
- `<GameShell unknown />` adds "I don't know yet" (counts as a mistake). `noDemo` skips the hand. `game` may be the `GameDef` itself while you write it.
- Each answer is saved with `store.attempt` and the engine's `onAnswer`, times by the measuring rules (`src/ui/lesson/watch.ts`). `record: false` for previews; `onAttempt` hands you the record.

## The lesson journey, for the other areas

- Steps (`src/ui/lesson/journey.ts`): trains `remember → film → together → offer → alone → race → apply → exit → repair → champion → how → result`, garden `film → together → alone → exit → repair → result`. The place is kept in this phone after every answer; opening any lesson route goes on from it.
- FILM: when the film of a lesson ends or is skipped call `afterFilm(childId, lessonId)` from `src/ui/lesson`. With `review: true` just go back. The language chosen for this lesson: `placeOf(childId, lessonId)?.lang ?? profile.lang`.
- WORLD: optional lines are found by name: `lesson.<id>` is said when the lesson opens, `praise.<strategy>` after right answers, `cure.<error-name>` after the first slip and at the start of a short cure. `games.apply` gets two `word-problem` questions (levels 3 and 4 to 6), `games.speed` level 7. Look at one lesson: `preview/widgets.html?lesson=<id>&sheet=1&variant=en-latn`.
- PLACEMENT: `useRun({ mode: 'placement', rules: 'test', slots: [{ lessonId, type, level, ready: question }], … })` with `<GameShell unknown noDemo />`; `onAttempt` gives the time and the answer.
- APP: `finishStep` is called when a step of today's session ends inside these screens; `practice` reads `currentStep` to know a cure (`strengthen:`) or a race on its own (`speed`).
- `cardQuestion(cardId, level, rng, gender, avoid)` turns any review card into a question.
- Attributes for tests: `.q-shell[data-phase][data-hint][data-question]`, `[data-choice]`, `[data-item]`, `[data-drop]`, `[data-hit]`, `[data-key]`, `[data-done]`, `[data-help]`, `[data-pause]`, `[data-go]`, `[data-second]`, `[data-solved]`.

## Trying your game by hand and by script
`preview/lesson.html?lesson=a-3-3&variant=ar-arab&fresh=1` opens the real app at a lesson with a made-up child (`&fast=1` does not wait for the sound); `preview/lesson.play.mjs` plays the whole lesson by touch and comes back in the middle.
`preview/play.ts` answers any question of the standard widgets; `preview/widgets.play.mjs` does it with real touches on a phone and compares the record. Copy its `hands` for your own game.

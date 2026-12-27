# BUILDER: how to write a lesson

You describe one sum, one number or one little story. The kit makes every question type out of it, at every help level, with choices, named mistakes, hints, speech and pictures. A lesson is about 15 lines of data; code is needed only for a new kind of picture or strategy.

## A lesson in ten minutes

1. Open `src/content/lessons/<stage>.ts` (`a-3.ts`; the secrets are `s.ts`). Read the idea line of the lesson in `docs/spec/05-cur.md`.
2. Choose `gen`: a ready generator or one of your world file. Choose the way (tables below).
3. Write `numbers`, `types`, `mistakes`, `terms`, `parent` and, for `word-problem`, four `stories`.
4. Write the lines `lesson.<id>`, `praise.<strategy>`, `story.<id>.1` to `.4` and missing `cure.<error>` in your voice file.
5. `npx tsx tools/content/show.ts <id>` and read every question as a child would.
6. `LESSON=<id> npx vitest run tests/content/questions.test.ts` and `npx tsx tools/content/check.ts <id>`.

## The stage file, with the sample a-3-3

```ts
/** Kafr El Dawwar: adding to 20 */
import { rule, stage } from './draft';

export default stage('a-3', { targetMs: 3000, terms: ['make-ten', 'sum', 'altogether'] }, [   // what the lessons share
  {
    id: 'a-3-3', gen: 'make-ten', numbers: [rule('+', 8, [3, 9])], buildsOn: ['a-1-4', 'a-3-1'],
    types: ['choose-number', 'match-picture', 'type-answer', 'missing-number', 'hear-and-type', 'next-step', 'fix-mistake', 'word-problem'],
    mistakes: ['forgot-to-take-off', 'count-all'], youtube: { ar: ['G06IQR_vRko', '6yXInG7Z3_A'] },
    parent: {
      goal: ['يجمع ٨ مع أي رقم في ٣ ثواني', 'Add 8 to any number in 3 seconds'],
      idea: ['نكمّل العشرة الأول: ٨ + ٥ = ١٠ + ٣', 'Make ten first: 8 + 5 = 10 + 3'],
      offline: ['٨ معالق على ناحية و٥ على ناحية. ننقل معالق لحد ما الناحية الأولى تبقى عشرة، ونقول المجموع.', 'Put 8 spoons on one side and 5 on the other. Move spoons until one side has ten, then say the total.'],
    },
    stories: [
      { op: '+', text: ['في العربية {a:rider}، وعلى الرصيف {b:rider}. هيبقوا كام راكب كلهم؟', '{a:rider} sit in the wagon, and {b} wait on the platform. How many altogether?'], parts: [['في العربية', 'in the wagon'], ['على الرصيف', 'on the platform']] },
      // … three more
    ],
  },
]);
```

The generator (`src/engine/generators/add-subtract-a.ts`) is one line: `'make-ten': fromProblem((ctx) => sum(ctx, 'make-ten'))`. Two more complete samples: `g-3.ts` (a number, garden) and `d-5.ts` (long division).

| field | meaning | when you leave it out |
|---|---|---|
| `id`, `gen`, `numbers`, `parent` | always written | |
| `types`, `targetMs`, `mistakes`, `terms`, `youtube` | may stand in the shared part of the stage; a lesson overrides it | `targetMs` must be somewhere in the trains (`null` = no speed goal) |
| `args` | settings of the generator, see below | |
| `strategy` | name for `praise.<strategy>` | the name in `gen` |
| `buildsOn` | two lessons for the warm-up | the two lessons before it in this world |
| `stops` | question stops of the film | 4, garden 2 |
| `games` | only what differs: `{ learn, speed, apply }` | learn from the index, `train-race`, `ticket-window` (`track-switch` when learn is that game); garden none |
| `heard` | numbers and sums recorded for this lesson: `['607', '47+38']` | |
| `stories` | screen text with numbers; the spoken line is `story.<id>.<place in the list>` | general stories are used |

Title, stage, world, minutes and learn game come from `lesson-index.json`; never write them. In `parent` the Arabic uses ١٢٣. `npm run content` writes `world-*.json` for the app (the lead runs it; you need it once for the preview page).

**`rule(op, a, b, result?, more?)`**: a number or `[from, to]`. `rule('+', [20, 79], [12, 79], [32, 99], { carry: 'required' })`.
`op`: `+ - * /`, `count` (garden numbers), `place` (numbers in the trains). For `/`, `a` is the number that is divided and `result` the answer; for division `remainder` is `none` unless you say `required` or `any`. `carry`: a column needs carrying, a ten must be broken, a division leaves something for the next place. `zeroIn`: `minuend` (break through a zero), `quotient`, `factor`. Several rules are used equally often. `args.later: [rule(…)]` joins from help level 4: start small and clear, widen later.

## Ready generators (`gen`)

| gen | for | args |
|---|---|---|
| `sum` | any sum of the rules | `way: 'double'` (a way of the tables); without it the first that suits |
| `written` | columns and long division, cell by cell | |
| `number` | reading, places, rounding, counting on: `rule('place', [101, 999])` | `roundTo: 100`, `jump: 10` (or `-10`), `main: 'hear-big'` |
| `garden-number` | a number lesson: `rule('count', [4, 7])` | `focus: 7` or `[13, 14]` (60% of the questions), `range: [0, 10]` (choices and path), `things: ['duck']`, `looks: ['bed', 'scatter', 'fingers']` |
| `garden-sum` | adding or taking away with things: `rule('+', [1, 4], [1, 4], [2, 5])` | the same, `saySum: false` (before the signs are known) |
| `make-ten`, `long-division` | the samples | |

`args.pairs: 'friends'` or `'double'` makes `match-pairs` join a number with its friend or its double.

## Your own generator

```ts
export const addSubtractA: Generators = {
  'near-double': fromProblem((ctx) => sum(ctx, 'near-double')),
  // two rules in one lesson: + and - of the same family
  family: fromProblem((ctx) => { const n = numbers(ctx, { ops: '+-' }); return solved(ctx, n.op as Op, n.a, n.b); }),
  // change one type, keep the rest
  'ten-minus': fromProblem((ctx) => sum(ctx, 'from-ten'), {
    flash: (p, t, base) => { const b = base(); return b && { ...b, show: { shape: wagon([10 - p.b], p.b), flashMs: 1500 }, prompt: `look:${10 - p.b}`, answer: String(10 - p.b) }; },
  }),
};
```
An override `(p, t, base) => Body | null` gets the problem, the tools and the normal question. `null` = draw other numbers. `Body` = `{ prompt, answer, ask, show, widget, solve, choices?, cardId?, audioId? }`. Tools: `t.say(id)`, `t.choices(answer, wrongs, count?, label?, numeric?)`, `t.others(n)` (other sums of the lesson), `t.level`, `t.n` (choices at this level), `t.pic` (is the picture shown), `t.ctx.rng`. In the garden: `fromGarden(make, { type: (p, t, base) => … })` with `t.choose(answer, wrongs, label?, count?, numeric?)`, `t.seed`.

### All kit functions (`src/engine/generators/`)

- `builder.ts`: `fromProblem(make: (ctx) => Problem, overrides?)`.
- `kit-sums.ts`: `sum(ctx, way?)` numbers of the lesson solved one way · `solved(ctx, op, a, b, way?)` · `written(ctx, { op, a, b, more? }?)` · `number(ctx, n?, { roundTo?, jump?, main? })` · `bigger(ctx, x, y)` · `three(ctx, '+' | '*', [x, y, z])` friendly pair first · `expr(ctx, '3+4*2', extra?)` order of operations, brackets too · `swaps(n)` 607 → 670, 67, 6007.
- `kit-add.ts`, `kit-sub.ts`, `kit-mul.ts`, `kit-div.ts`: `add | sub | mul | div(ctx, a, b, way = 'auto')`; the tables `ADD SUB MUL DIV`; `byPlace(345)` → `[300, 40, 5]`.
- `kit-numbers.ts`: `numbers(ctx, { ops?, ok? })` → `{ op, a, b }` out of the rules, never one that was just asked.
- `kit-problem.ts`: `problem(ctx, draft)` a sum from nothing. `draft`: `{ op, a, b, way, steps }` and what you know of `easier: '10+3'` (the sum written an easier way), `hole: 2` (which token of it is the "?" of the first step), `first: ['8*10=?', 80]`, `slips: [[5, 'forgot-to-take-off']]` (wrong values for that "?"), `before`, `after` (pictures), `draw: (a, b) => picture` (for match-picture), `alts`, `wrongs: [[15, 'forgot-to-take-off']]`, `ways: [['double', '7+7+1']]`, `number`, `sum: '3+4*2'` and `answer` for more than one operation.
- `kit-say.ts`: `step(ctx, 'how.make-ten.2', '8+2=10', picture?, glow?)` one step of the solution; the sum is spoken when it is recorded · `line(ctx, id)` · `askSum(ctx, id, op, a, b)`, `askNumber(ctx, id, n)` instruction, then the sum or number · `canSay(ctx, op, a, b)`, `canSayNumber(ctx, n)` · `tokensOf('8+2=10')`.
- `kit-pics.ts`: `wagon([8], 5, split?)`, `seated(34)` → `[10, 10, 10, 4]`, `rows(7, 6)` two rows one to one, `leaving(a, b)`, `moving(a, op, b)`, `leaps([47, 77, 85], upTo?)` empty line; every landing shows its number, so a question draws `upTo` stops only, `track(at, to, by?)` numbered line, `parts(whole | null, [a, null], labels?)`, `equalParts(whole, n, each)`, `difference(big, small, diff)`, `array(r, c)`, `cutArray(r, c, cut, apart?)`, `share(groups, each, pool?, left?, kind?)`, `place(345)` trains, wagons, riders, `bank([5, 4, 3])` ones first, `box(across, down, cells, total?)`, `equation(tokens)`. Any other: `spec(name, state)` from `src/shapes/states`.
- `kit-mistakes.ts`: `wrongsOf(op, a, b)`, `nearNumbers(n)`, `choices(ctx, answer, wrongs, count, label?, numeric?)`.
- `kit-written.ts`: `writtenGrid(ctx, op, a, b, more?)`, `columnState(grid, done?)`, `longdivState(grid, done?)`, `piles(op, a, b)`, `factsIn(op, a, b)`.
- `garden-kit.ts`: `fromGarden(make, overrides?)`, `gardenNumber(ctx, { n?, … })`, `gardenSum(ctx, { … })`, `gardenProblem(ctx, { n, range?, other?, seen?, start?, goal?, a?, op?, b?, thing?, look? })`, `quantity(n, look, thing, seed, touch?)`, `bed(n, { ghost?, touch?, groups?, beds? })`; `garden-kit-makers.ts`: `sortColours(t)` for "same or different".
- `kit-gate.ts`: `gate(stage, [[type, generator] x 4], args?)`: `gate('a-3', [['type-answer', fromProblem((c) => add(c, 8, int(c.rng, [5, 9])))], …])`, levels 6 and in the garden 4.
- `kit-levels.ts`: `TYPE_INFO`, `levelsOf(type, world)`, `typesFor(lesson, level)`, `nearestLevel`.

## Ways and the types they can make

`type-answer`, `missing-number`, `choose-number` and `word-problem` work for every sum. "Also not" lists what this way cannot do; the test tells you too. `hear-and-type` works for every way as soon as the sums stand in `heard` (ten are enough, however wide the numbers are).

**add**. Never: color-array, number-pattern, fill-box, helper-table, which-first, use-remainder.

| way | example | also not |
|---|---|---|
| `count-on` | 8+2, 7+0; one number to 3 | fastest-way, order-steps, estimate |
| `friends` | 8+2=10 | fix-mistake, next-step, order-steps, estimate, written, round, between |
| `ten-plus` | 10+6 | fastest-way, next-step, order-steps, estimate |
| `double` | 7+7 | fix-mistake, order-steps, fact-family, estimate, build-bar |
| `near-double` | 6+7 = 6+6+1 | order-steps, estimate |
| `make-ten` | 8+5 = 10+3; the bigger is 6 to 9 | estimate, written |
| `five-plus` | 5+3, to 10 | next-step, order-steps, estimate, written |
| `fives` | 7+6 = 5+5+2+1; both 5 to 9 | order-steps, estimate, written |
| `join` | 4+3, to 10, no trick | fix-mistake, order-steps, estimate, written |
| `tens` | 30+40, 300+400 | hear-and-type, fastest-way, order-steps, estimate |
| `next-ten` | 36+4=40 | hear-and-type, fastest-way, order-steps, estimate, round, between |
| `add-ones` | 34+5, no carry | hear-and-type, order-steps, estimate |
| `cross-ten` | 36+7 = 40+3; 80+50 = 100+30 | estimate |
| `add-tens` | 47+30 | hear-and-type, order-steps |
| `round-fix` | 47+29 = 47+30-1; second ends in 7, 8, 9 | hear-and-type |
| `move-across` | 48+35 = 50+33; first ends in 7, 8, 9 | match-picture, hear-and-type |
| `split-places` | 34+25 = 50+9; 230+145 = 300+70+5 | hear-and-type, fastest-way, order-steps |
| `jumps` | 47+38 = 77+8 | hear-and-type |
| `plain` | anything | match-picture, fix-mistake, next-step, order-steps |

**sub**. Never: color-array, number-pattern, fill-box, helper-table, which-first, use-remainder.

| way | example | also not |
|---|---|---|
| `count-back` | 9-1, 8-2, 6-0, 6-6; to 20 | fastest-way, order-steps, estimate |
| `from-ten` | 10-7 | order-steps, estimate, missing-digit |
| `take-extra` | 16-6, 16-10 | next-step, order-steps, estimate |
| `half` | 14-7 | order-steps, fact-family, estimate |
| `how-far` | 12-9; 61-48 through 50 | order-steps |
| `back-to-ten` | 13-5 = 10-2; 43-7 = 40-4 | estimate |
| `take-from-ten` | 15-8 = 2+5 | estimate, missing-digit |
| `near-half` | 13-6 = 6+1 | order-steps, estimate |
| `think-add` | 13-5 as 5+?=13; to 20 | order-steps |
| `compare` | 6 and 4 in two rows; to 10 | fix-mistake, next-step, order-steps, estimate, missing-digit |
| `tens` | 80-50, 700-300 | hear-and-type, fastest-way, order-steps, estimate, round, between |
| `take-ones` | 48-5, no break | hear-and-type, fastest-way, order-steps, estimate |
| `from-whole-ten` | 40-7 = 30+3 | hear-and-type, fastest-way, estimate |
| `take-tens` | 83-30 | hear-and-type, fastest-way, order-steps |
| `round-fix` | 65-19 = 65-20+1 | hear-and-type |
| `slide` | 71-38 = 73-40 | hear-and-type, order-steps |
| `jumps` | 73-28 = 53-8 | hear-and-type, fastest-way |
| `plain` | anything | match-picture, fix-mistake, next-step, order-steps |

**mul**. Never: order-steps, helper-table, build-bar, which-first, use-remainder.

| way | example | also not |
|---|---|---|
| `by-zero` | 5x0 | match-picture, flash, fastest-way, fix-mistake, next-step, fact-family, balance, color-array, estimate, number-pattern, make-question, written, round, between, missing-digit, fill-box |
| `by-one` | 7x1 | fix-mistake, next-step, fact-family, estimate, number-pattern |
| `double` | 7x2 | estimate |
| `tens` | 6x10 | next-step, estimate |
| `half-of-ten` | 8x5 from 8x10 | estimate |
| `square` | 6x6 | fact-family, estimate |
| `ten-minus` | 7x9 = 70-7 | estimate |
| `double-double` | 7x4 = 14+14 | estimate |
| `double-plus` | 7x3 = 14+7 | estimate |
| `double-threes` | 7x6 = 21+21 | estimate |
| `double-fours` | 6x8 = 24+24 | estimate |
| `five-plus` | 8x6 = 40+8, 8x7 = 40+16 | estimate |
| `ten-plus` | 12x7 = 70+14 | color-array, estimate |
| `groups` | 3x4, equal wagons; 2 to 6 groups | fastest-way, estimate, fill-box |
| `skip` | 3 jumps of 4 | estimate, fill-box |
| `turn` | 3x5 = 5x3 | estimate |
| `cut` | 7x6 = 5x6 + 2x6 | estimate |
| `place-shift` | 34x10, x100, x1000 | match-picture, fix-mistake, next-step |
| `zeros` | 6x40, 20x30 | match-picture, fastest-way |
| `round-fix` | 19x6 = 120-6 | match-picture, hear-and-type, color-array (but it can: order-steps) |
| `double-halve` | 16x5 = 8x10, 25x16 | match-picture, color-array |
| `box` | 14x6, 247x3, 23x14 | match-picture, fastest-way, color-array |
| `plain` | anything | match-picture, fix-mistake, next-step |

**div**. Never: order-steps, color-array, number-pattern, missing-digit, build-bar, which-first.

| way | example | also not |
|---|---|---|
| `one-and-self` | 7/1, 7/7, 0/7 | fix-mistake, next-step, fact-family, estimate, fill-box, use-remainder |
| `share` | 12 on 3 wagons; to 40 | estimate, fill-box, use-remainder |
| `half` | 20/2 | fill-box, use-remainder |
| `half-half` | 96/4 = 48/2 | fill-box, use-remainder |
| `think-times` | 42/6; tables | fill-box, use-remainder |
| `known-fact` | 56/8 = 5+2; answer 6 to 10 | estimate, fill-box, use-remainder |
| `groups` | 12 in threes; also 17 in fives, 2 left | estimate, fill-box |
| `jump-back` | 12-3-3-3-3 | fastest-way, estimate, fill-box, use-remainder |
| `remainder` | 17/5 = 3r2 | missing-sign, order, compare, number-line, hear-and-type, fastest-way, fix-mistake, fact-family, balance, estimate, make-question, fill-box |
| `place-shift` | 4500/100 | match-picture, fix-mistake, next-step, fill-box, use-remainder |
| `simplify` | 3600/40 = 360/4 | match-picture, hear-and-type, fill-box, use-remainder |
| `zeros` | 240/6 | match-picture, fill-box, use-remainder |
| `split-places` | 84/2 = 40+2 | match-picture, fill-box, use-remainder |
| `split-smart` | 96/6 = 10+6 | match-picture, use-remainder |
| `chunks` | 138/6 = 10+10+3; 322/23 | match-picture, fill-box, use-remainder |
| `plain` | anything | match-picture, fill-box |

**written**: `written`, `fix-mistake` (one wrong digit in Fennok's work), `missing-digit`, `next-step`, `order-steps` (the steps in words; the numbers must need a carry or a break), `estimate`, `between`, `word-problem`, `type-answer`, `choose-number`, `missing-number`, `round`. At level 7 every type except `written`, `word-problem` and `missing-digit` asks the small facts the steps need: that is the race of these lessons.
**number**: `build-number`, `hear-big`, `read-big` (three numbers that sound alike in `heard`), `round`, `order`, `compare`, `number-line`, `flash`, `number-pattern` (with `jump`), `next-step`, `true-false`, `match-pairs`. `main` decides what `type-answer` and `choose-number` ask: rounding with `roundTo`, the next number with `jump`, what was heard with `hear-big`.
**garden**: all 16 garden types, and `choose-number`, `missing-number`, `number-line`, `match-pairs`, `drag-number` with pictures. Above 20: no `count-touch`, `put-in-basket`, `quick-look`, `more-less`, `sort`, `hidden-part`, `story-picture`.

## Help levels
Exactly as in `docs/QUESTION_TYPES.md`. Types that are typed have levels up to 7, the others 1 to 4 (garden 1 to 4, planting and ordering to 5). Any other level becomes the nearest one and `question.level` says which. Level 5 of `type-answer` writes the first step in the sum, `8 + 3 = 10 + 1 = ?`, when the way has an `easier` form; a picture would not be seen, because LESSON hides helping pictures from level 4 on. The engine can ask every train lesson for `type-answer` and `missing-number`, listed or not.

## Voice lines
In `src/content/voice/<world>.ts`; an id may exist once in the whole app.

| id | says | who needs it |
|---|---|---|
| `lesson.<id>` | what we will be able to do today | every lesson |
| `praise.<strategy>` | what was good about the method: "حلو إن العشرة اتكمّلت الأول." / "Nice, you made ten first." | every strategy |
| `story.<id>.<n>` | the story without any number, with its question | every story, `n` from 1 |
| `cure.<error>` | the cure of a mistake, "we" form | every name in `mistakes` and in your `wrongs` and `slips` |
| `how.<way>.<n>` | a step of the solution | your own steps |

A line never holds a number of the question. Write `{ ar: '…', en: '…' }`, or `{ ar: { m, f }, en }` when it speaks to the child. English: at most 12 words a sentence. `npx tsx tools/voice/lint.ts --file <world>` finds digits, long sentences and words with two readings ("unknown word" is for the voice people).
**Always recorded:** numbers 0 to 120, hundreds, thousands; + and - with parts to 10; tables to 12 both ways. Everything else is spoken only when it stands in `heard`.
**Cures that exist already** (`src/content/voice/questions.ts`): a-few-off, added-all, added-part, answer-after-equals, copied-number, count-all, counted-by-one, counted-start, counted-twice, digit-too-big, digit-too-small, div-self, doubted-right, extra-zero, far-guess, far-station, fixed-wrong-way, forgot-carry, forgot-the-question, forgot-to-add-chunks, forgot-to-double, forgot-to-fix, forgot-to-halve, forgot-to-lower, forgot-to-take-off, glued-digits, halved-once, halved-twice, jumped-twice, left-to-right, longer-way, look-alike, lost-extra, lost-leftover, lost-ten, lost-the-pattern, lost-zero, minus-all, missing-parts, multiple-too-big, neighbour-fact, new-colour, not-equal, off-by-hundred, off-by-one, off-by-ten, other-picture, plus-zero, remainder-too-big, reversed-digits, right-line, smaller-from-larger, stopped-early, swapped-places, teen-or-ty, times-one, times-zero, wrong-double, wrong-group, wrong-group-picked, wrong-operation, wrong-part, wrong-place, wrong-side, wrong-way.

## Stories
`{a}` `{b}` `{c}` are the numbers in the order of the sum; `{a:rider}` adds the noun in the right form (٥ ركاب, ١٢ راكب, بلدين (٢)). Nouns: all of `NOUNS` in `src/speech/numbers.ts`, and `crate sack shelf team table cookie van player`. The screen text and the spoken line tell the same story. `parts` names the two parts for `build-bar`; `compare: true` for "how many more"; `use: 'add-one' | 'drop' | 'is-remainder'` for division stories with a remainder (`word-problem` then asks for the answer of the story). Garden stories: the picture is made from the lesson's numbers, `args.stories: [{ n: 1, op: '-', thing: 'duck' }]` with the lines `story.<id>.1` … ending in "فين صورة الحكاية؟"

## Written cells
Place 0 = ones: `r<place>` result, `c<place>` carried above that place, `b<place>` new digit after breaking, `m<row>-<place>` product rows. Long division, round 0 first: `d<round>` brought down, `q<round>` answer digit, `p<round>-<col>` product, `l<round>-<col>` what is left; `col` counts the digits of the divided number from the left. The pictures `column` and `longdiv` use the same ids and order. A 0 in the answer after the first round writes nothing below it. When two places in a row need help, the far one is broken first (534 − 278: 4, 12, 14), so every cell is written once.

## Testing and looking
```
LESSON=a-3-3 npx vitest run tests/content/questions.test.ts    one lesson (seconds)
STAGE=a-3 npx vitest run tests/content/questions.test.ts       one stage;  FULL=1 = ten times the seeds
npx tsx tools/content/show.ts a-3-3 [type] [level] [seed]       questions as text, with the solution and the names of the mistakes
npx tsx tools/content/check.ts [a-3]                            is the file complete: types, games, terms, lines, cards
preview/widgets.html?lesson=a-3-3&sheet=1                      real questions on the phone (after npm run content)
```
The test solves every question again from its `prompt` with its own code and prints lesson, type, level and seed of what does not fit; give that seed to `show.ts`. If you make a new `prompt`, use the formats of `docs/QUESTION_TYPES.md`.

## Usual errors
- `"order-steps" cannot be made from its sums`: this way has fewer than three steps or they can be done in two orders. Take the type out.
- `"make-ten" does not suit 8+1`: the rule lets numbers in that the way cannot do. Narrow `numbers`, or `numbers(ctx, { ok: (n) => … })`.
- `its number rules are too narrow`: `result`, `carry` and `zeroIn` together leave nothing.
- `"num-607" is never recorded; add it to heard`.
- `no line cure.…`: a mistake needs its cure, in your voice file.
- `… is outside the lesson's numbers`: your generator does not use `numbers(ctx)`.
- `more than one number fits`, `two signs fit`: the question has two right answers (2 ? 2 = 4). Draw other numbers.
- `the solution ends at …`: the last step must end at the answer; `problem()` adds the last line by itself.
- `already shows the answer`: a help picture with the answer written in it. Leave out the last jump, or the total.
- `the bar shows 90, which is not in the question`: a picture with a number the child does not see in the sum or its steps.

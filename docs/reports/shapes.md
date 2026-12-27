# SHAPES report

All 28 names of `ShapeStates` draw, are registered in `src/shapes/index.ts` and documented in `docs/SHAPES.md` (states, hit ids, moving ids, counts, sizes, written cells).

## 1. The brief
1. Pure function per name in its own file: done. Stable ids so `morph()` tells the maths: done for riders filling seats, a wagon opening into ten riders, ten ones becoming a wagon, flowers joining, the array turning (a real quarter turn), splitting and joining, chunks leaving the pile, riders dealt one round at a time (each keeps his clothes), a digit falling from the dividend, the carried ten rising, cards sliding, the train jumping.
2. `hit` on every touchable part, 44px or more, 56 where it fits: done. Exceptions by nature are listed at the end of `docs/SHAPES.md` (hundred board, table map, dense lines and arrays, carry cells, long division from 4 digits).
3. `count` = what was drawn and equals the state, unique ids, no text outside or on another text, w at most 360, h at most 300 (long division 380): done, 300 random states per shape. Chunks above 5 pieces grow taller than 300.
4. Digits, `num` font, 20px or more, small side left, column and long division identical in every variant, `equation` turns with the digits (brackets and `<` `>` too), place colours with icon and group names: done.
5. Five looks: normal, glow (sun + thick ink line), faded or empty, moving, mistake (brown + round arrow): done.
6. Idle motion only with `motion` and `time > 0`: done, tested.
Numbers that must look right (rows of five, scatter, scale, bar widths, open line labels, table map, hands): done.
Check page `preview/shapes.html` (`?shape=name`, `?moves`, `?sheet=all&variant=…`): done. Canvas sheet and strips in Node: done. Spacing checked again with ART's real riders, train, flowers, animals and things: done.

## 2. Tests
`npx vitest run tests/shapes` (N=300 states per shape)
```
 Test Files  3 passed (3)
      Tests  65 passed (65)
   Duration  14.77s (tests 95%, transform 2%, import 2%, environment 2%)
```
`tools/browser.sh node tests/shapes/shots.mjs` lays 147 pictures of the page (SVG) on the canvas pictures from Node:
```
ar-arab: 147 pictures, mean 0.117% of pixels differ, worst equation 6 1.48%, equation 1 0.89%, equation 3 0.82%, helper 1 0.76%, helper 0 0.74%
en-latn: 147 pictures, mean 0.261% of pixels differ, worst chunks 2 1.43%, equation 5 1.35%, hundred 0 1.25%, hundred 1 1.22%, path 3 1.19%
tap on a sign reports: op-3
```
Type check: 0 errors in `src/shapes`, `tests/shapes`, `preview/shapes.tsx`. `longDivisionCells()` gives the same cells in the same order as BUILDER's `writtenGrid()` (4,000 random divisions once, 400 in the test), and every step of its written sums draws cleanly with a touch place for each cell.

## 3. Pictures I looked at
- `evidence/shapes/svg-ar-arab.jpg` (all samples, browser), `evidence/shapes/canvas-en-latn.jpg` (all samples, Node), `evidence/shapes/moves.jpg` (14 movements, 5 frames each).
- Three rounds. Fixed after looking: group fields under the arrow, trains touching each other, door sums cut, group words of the bank on top of each other, marked numbers hiding the end of the line, brackets facing the wrong way with ١٢٣, dots colliding while the array turned, riders changing clothes on the way, tiny flowers too dark, glow hidden behind tiles, total of the chunks on the last row.

## 4. Decisions
1. Pictures are the same in all variants (the Arabic voice is shared by both digit styles); only sums turn. `left` is on the left.
2. Long division uses BUILDER's cell ids: `q<round>`, `p<round>-<col>`, `l<round>-<col>`, `d<round>`, and nothing under a zero of the quotient.
3. `share.turn` only glows; `each` is what every platform already has. The remainder stays on the platform in its own marked place.
4. Factor doors: one door per factor, each open door shows its pair, so a prime has two doors.
5. The number path breaks into rows of five above 7 tiles, like the flower bed, so tiles stay big enough to touch.
6. `scatter` with `seed: 0` keeps the things close together (lesson "the same number when it moves").
7. Bead patterns run left to right in every variant; each colour also has its own form.
8. Text is placed by its baseline in both painters, not by `dominant-baseline`, which browsers and canvas read differently.

## 5. Contract requests
1. `states.ts`, `share`: `each`, `pool`, `left` as `number | number[]` (index 0 = riders, 1 = wagons, 2 = trains). Drawn already; the film `d-5-3` uses it.
2. `states.ts`, `column`: `rows: (number | string)[]`, so an addend can have a gap: `"2_7"`. Drawn already.
3. `prims.ts`, group: optional `born?: [number, number]`, the place a new part comes from in a movement. Used through a type in `src/shapes/kit.ts` until then.

## 6. Weak or open
- BUILDER: `writtenGrid('-', 534, 278)` throws "A cell is written twice": when a place that was broken breaks the next one, `b1` gets two values (2, then 12). That is the example of lesson a-10-4. The column shape can already show it (the state holds the last value). My test skips these sums until it is fixed.
- FILM: `scripts/storyboards/d-5-3.json` has `"glow": "r0-0"` on a long division; the id is `l0-0`. An unknown glow id draws nothing.
- Films should call `between(specA, specB, ctx, p)`, not `morph` alone, or a digit fades in instead of being written.
- `scatter` above 10 things, `path` above 30 tiles and `bank` above 12 places are drawn but not made for lessons.
- Colours were judged by eye only; no simulation of colour blindness was run. Not looked at on a real phone or in Safari.

# Shapes: names, ids and sizes

`drawShape(spec, ctx)` from `src/shapes` returns `{ w, h, items, count }`; `ShapeView` shows it in the app and glides when the state changes; `paint()` in `src/shapes/canvas.ts` draws the same items on a canvas. States and their comments: `src/shapes/states.ts`.

- **Hits.** With `touch: true` every touchable part calls `onHit(id)` with the ids below. `*` = always touchable when `onHit` is given (the state has no `touch`).
- **Moving ids** are `<kind>:<name>`; the same id in two states is the same thing and travels. Kinds that walk (`rider flower thing pair bead dot wagon train station card token chunk walker`) also match when the names differ: three riders who left the platform are the three new ones in the wagon. Ten small ones that disappear while one bigger one appears fly into it, and the other way round (rider → wagon → train → station).
- **Count** is what was really drawn.
- **Looks:** `glow` sun colour with a thick ink line; `ghost`, `gone`, `on`, `null` = faded or an empty dashed place; `wrong` = brown with a round arrow.
- **Direction.** Only sums change with the digits (`equation`, both pans of `scale`, labels of jumps, helper rows, door pairs): right to left with ١٢٣. Every picture, line, path, board, column and long division is the same in all variants: small side, `left` and first part on the left, ones on the right.
- **Films:** `between(specA, specB, ctx, p)` gives the picture on the way; `digit.progress`, `cards.apart` and `cutArray.apart` run by themselves, everything else morphs.

## Written cells

**column** (index 0 = ones, like every array of the state)
`r<i>` result · `c<i>` carry above place i · `b<i>` new value after breaking, above place i · `a<row>-<i>` given digit, row 0 = top · `m<line>-<i>` partial product line · glow also takes `col<i>` for a whole place.
`result`/`middle`: `null` = empty box, missing = nothing. `carry`/`broken`: `null` = nothing, `''` = small empty box. A broken digit is crossed out. `rows` also accepts a text with a gap, `"2_7"` (cast until the type allows it).

**longdiv** (col 0 = first digit of the dividend, round 0 = first round)
`q<col>` quotient · `p<round>-<col>` product · `s<round>-<col>` what is left after subtracting · `d<round>-<col>` digit brought down · `n<col>` dividend digit · `divisor`.
`longDivisionCells(dividend, divisor)` returns `{ id, digit, step, round, col }[]` in the order a child writes; `shown` = how many of them are written. 72 ÷ 3: `q0 2, p0-0 6, s0-0 1, d0-1 2, q1 4, p1-0 1, p1-1 2, s1-1 0`. With `touch` the unwritten cells are empty boxes; `glow` on an unwritten cell shows only that box.

## All shapes

| shape | example state | hit ids | moving ids | count | natural size |
|---|---|---|---|---|---|
| bed | `{ n: 7, groups: [5, 2] }` | `0`…`n-1`; with `ghost` also the empty places up to the end of the bed | `flower:i` `bed:i` `empty:i` | flower, bed, empty | 340x154, more beds up to 346x298 |
| scatter | `{ kind: 'apple', n: 7, seed: 3 }` | `0`…`n-1` | `thing:i` | thing | 344x262 (292 above 12) |
| fingers | `{ n: 7 }`, `{ n: 10, down: 7 }` | | `finger:1`…`10` left to right | finger (raised) | 344x198 |
| path | `{ from: 0, to: 10, at: 6, steps: [{ from: 6, to: 7 }] }` | the number, `6` | `tile:n` `step:i` `walker:0` | tile, step | 344 wide, up to 7 tiles in one row, then rows of five |
| house | `{ whole: 7, left: 4, right: null, dots: true }` | * `whole` `left` `right` | `dot:l0` `dot:r0` | dot, left, right | 300x246 |
| group | `{ kind: 'duck', here: 5, leaving: 2 }` | | `thing:i` (here first, then coming or leaving) `gone:i` `pair:i` `link:i` | thing, gone, here, coming, leaving; pair, link | 344 x 96 to 300 |
| wagon | `{ wagons: [8], platform: 5, split: [2, 3] }` | | `rider:<wagon>.<seat>` `rider:p<i>` `wagon:i` | rider, wagon, platform | 344 x 205 to 300 |
| station | `{ hundreds: 3, tens: 4, ones: 5 }` | | `station:i` `train:i` `wagon:i` `rider:i` | the same four | 344 x 60 to 290 |
| line | `{ from: 0, to: 100, step: 10, labels: 'all', at: 47 }` | the value of each tick | `train:0` `jump:i` `label:v` `tick:v` `mark:v` `range:0` | tick, jump, mark | 350 x 62 to 190 |
| openLine | `{ points: [47], jumps: [{ from: 47, to: 77, label: '+30' }] }` | | `point:v` `jump:i` `train:0` | jump, point | 350 x 94 to 190 |
| hundred | `{ glow: [57], rows: [1, 5] }` (rows 1 to 10, both included) | the number | `cell:n` `at:0` `glow:n` | cell | 352x298 |
| scale | `{ left: ['4','+','3'], right: ['5','+','?'], tilt: -1 }` | `left-<token>` `right-<token>` | `pan:left` `pan:right` `beam:0` | pan, left, right | 344x218 |
| bar | `{ kind: 'parts', whole: 9, parts: [{ v: 4 }, { v: null }], ask: 1 }` | * `part-<i>` `whole` `diff` | `part:i` `whole:0` `diff:0` | part | 344 x 131 to 260 |
| cards | `{ n: 345, apart: 1 }` | | `card:<place>` | card | up to 344 x 58 to 302 |
| bank | `{ counts: [5, 4, 3], names: true }` | `place-<i>`, 0 = ones | `rider:i` `wagon:i` `train:i` `station:i`; above 4 places `token<place>:i` | windows, place0, place1, … | 344x258, 344 x 200 to 260 above 4 places |
| column | `{ op: '+', rows: [368, 257], carry: [null, 1, 1], result: ['5','2','6'] }` | cell ids above | `cell:<id>` | digit, written | 150 to 344 wide, 207 to 380 high |
| array | `{ rows: 3, cols: 5 }`, `turned: true` | `<row>-<col>` | `dot:<row>-<col>` (kept while it turns) | dot, on | cell 56 down to 28 |
| cutArray | `{ rows: 7, cols: 6, cut: 5, apart: 1 }` | | `dot:<row>-<col>` `cut:0` `side:0` `side:1` | dot, first, second | up to 344x296 |
| box | `{ across: [20, 3], down: [10, 4], cells: [[200, 30], [80, null]], total: null }` | `<row>-<col>` `total`; * `across-<c>` `down-<r>` | `cell:<row>-<col>` `part:…` `total:0` | cell, filled | 344 x 158 to 312 |
| tableMap | `{ size: 10, done: { '7x8': 'slow' }, glow: '7x8' }` | the key, smaller first: `7x8` | `cell:7x8` | cell, learning, slow, solid | 344x298 |
| share | `{ groups: 3, each: 1, pool: 9, left: 0, kind: 'wagon', turn: 0 }` | * `group-<i>` `pool` `left` | `rider:p<i>` waiting, `rider:g<group>.<i>`, `rider:l<i>`; `group:i` | rider (basket: thing), wagon, train, group | 344 x up to 300 |
| chunks | `{ start: 138, divisor: 6, taken: [{ times: 10, amount: 60 }], total: null }` | | `chunk:i` `rest:0` `amount:i` `times:i` `left:i` `total:0` | chunk, times, left | 344 x 228 to 300 |
| longdiv | `{ dividend: 72, divisor: 3, rounds, shown: 4 }` | cell ids above | `cell:<id>` `take:<round>` | cell, digit | up to 340x380 |
| helper | `{ divisor: 23, shown: [1, 10] }` | * `1` `2` `5` `10` | `row:<times>` | row, shown | 255 to 344 x 222 |
| doors | `{ n: 24, open: [3, 8] }` | the factor behind the door | `door:<factor>` | door, open | 344 x 200 to 298 |
| beads | `{ beads: [0, 1, 0, 1, null] }` | `0`…, also the empty place | `bead:i` `place:i` | bead, place | 344 x 62 to 296 |
| digit | `{ d: '7', progress: 0.4 }` | | `ink:0` `start:0` | stroke, written | 130 to 260 x 234 |
| equation | `{ tokens: ['3','+','4','*','2'], glow: [2] }` | `op-<token index>` on signs, `slot-<token index>` on `?` | `tok:i` | tok | up to 348 x 131 |

Good to know
- `bed`, `scatter` with `touch`: things not in `touched` are closed or pale; without `touched` nothing is counted yet. `bed` with `ghost` is for planting: its flowers are always open.
- `scatter`: `seed: 0` keeps the things close together, any other seed spreads them; the same `n` with another seed moves the same things.
- `group`: `joined` puts both groups in one field; with `pair` it draws the lines one to one.
- `wagon`: the first riders on the platform are the ones who fill the empty seats, so `[8], 5` → split `[2, 3]` → `[10], 3` tells the story. `seats` 1 to 20.
- `share`: the grid keeps its size while riders are dealt from `pool` to `each`. `turn` only glows. `each`, `pool`, `left` also accept `[ones, tens, hundreds]` (cast until the type allows it): riders, wagons and trains, for long division as sharing.
- `doors` has one door for every factor: a prime number has two.
- `bar` `times`: `parts[0]` is the small one, the other parts are the boxes of the big one, `diff` is an extra piece. `compare`: two parts and `diff`.
- `beads`: 0 red round, 1 yellow square, 2 blue triangle, 3 green diamond, 4 purple flower, 5 white ring.
- `strokePoints(digit, digits)` gives the path of the hand for all 20 digits (height 1).
- Smaller than 44px by nature: `hundred` (34x29), `tableMap` (31x27), `line` ticks, `array` above 7 columns, `beads` above 8, `longdiv` with 5 or 6 digits.

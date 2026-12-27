# Garden writer (g-1 to g-9)

## Brief
| item | state |
|---|---|
| Stage files, 70 lessons (g-1:6, g-2:8, g-3:8 with the sample g-3-2 unchanged, g-4:8, g-5:8, g-6:7, g-7:8, g-8:8, g-9:9) | done |
| Generators (`garden-early`, `-walk`, `-zero`, `-house`, `-story`) | done |
| Gates, one per stage, four picture questions | done |
| Voice: `lesson.*` (g-3-2's already in questions.ts), `praise.*`, 44 stories, instructions | done; no new `cure.*` needed |
| Contact sheets, one question per lesson | done, looked at once and one re-check |

## Tests
- `STAGE=g npx vitest run tests/content/questions.test.ts`: `Test Files 1 passed (1)`, `Tests 635 passed (635)`.
- `npx tsx tools/content/check.ts g-1` ... `g-9`: 0 to fix for every stage.
- Gates: temporary test (60 seeds per gate, `inspect()` without number rules): 1 passed; then removed.
- `tools/voice/lint.ts --file garden`, English: 0 errors. Arabic: "unknown word" entries left for the voice people.

## Screenshots (evidence/world-garden/, preview/world-garden.html)
`g1-g2`, `g3-g4`, `g5-g6`, `g7-g8`, `g9`, `recheck`. Fixed after looking: scattered choice pictures too small (now `big`);
removed number `sort` and picture `match-pairs` (unreadable); ordinal picture choices stop at fifth. The first five sheets predate these fixes.

## Decisions
- 40+ stories: 44 written, used by `story-picture` only.
- Before the signs are taught (g-2-8, g-7-1, g-7-2, g-8-1) no sum is shown or spoken; g-8-8 does not speak the sum.
- g-1 choices are pictures, never digits. Teens lessons use range 0..100 so 30 and 31 can be wrong choices for 13.
- Above 20, `put-in-basket` starts with the full beds in place; `quick-look` asks "about how many tens".
- Digit lessons: no separate question content for ١٢٣ and 123 (the screen digits and trace path follow the child's style).

## Kit problems (not edited)
1. Trace with two digits: `strokesOf('12', 'arab')` returns `[]`, yet `garden-number` allows `trace-digit` up to 99. Lessons use it only up to 9.
2. Sort items with quantity pictures are unreadable: `g-3-7 sort` (bed, fingers, scatter in ~48px tiles).
3. Garden `match-pairs` with quantity pictures is equally small.
4. Ten beads in a picture choice are too small to see the lit one.

## Contract requests
None. Missing terms: none.

## Weak or untested
- Nothing was played by hand in the app, no sound recorded, `npm run content` not run (the lead runs it).
- The plan's "longer row has fewer" cannot be drawn: no shape spreads a row wider.
- The lit bead in ordinal questions is faint.
- `preview/world-garden.*` imports the stage files directly, so it needs no `npm run content`.

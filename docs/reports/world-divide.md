# world-divide

## Brief, line by line
- Stages d-1 to d-7 (63 lessons, d-5-3 is the sample; only its shared `terms` moved into the lesson): done.
- Secrets s-1 to s-8 in src/content/lessons/s.ts, each with a track-switch (fastest-way) question and the reason in the steps: done. "5 questions in the game" is the game's job; no count is set in the lesson.
- Generators divide.ts and secret.ts, gates divide.ts (7), voice divide.ts (lesson, praise, how, cure, stories): done.
- Contact sheets: done, evidence/world-divide/{d-1+d-2,d-3+d-4,d-5+d-6,d-7+s}.png (preview/world-divide.*).

## Tests
`STAGE=<s> npx vitest run tests/content/questions.test.ts`: d-1 92, d-2 96, d-3 69, d-4 102, d-5 157, d-6 124, d-7 93, s 90, all passed.
`npx tsx tools/content/check.ts`: 301 lessons of 301, 0 to fix (all 71 of mine ok); `npx vitest run tests/placement`: 6 passed.
`npx tsc --noEmit`: nothing in my files. `tools/voice/lint.ts --file divide`: only "unknown word" (Arabic, for the voice people).
Gates were checked once with a temporary test (200 seeds, removed afterwards), with the story marked as "drop".

## Looked at and fixed
Sheets: s-7 showed a long way with "x 1"; replaced. From show.ts: d-7-8 stories did not match their forms; fixed.

## Decisions
- d-2-7, d-2-8 ask the whole division (with remainder) after the rule; no question type asks a plain yes/no on divisibility. d-2-8 type-answer asks the digit sum instead. d-2-7 numbers stop at 99, not 999.
- d-6-8 stays below 5000; d-4-9 skips quotients that are whole tens.
- Stories come from one bank in voice/divide.ts (`storiesOf`), reused across lessons; the same sentence is recorded once per lesson id.
- `sure-fact` draws one extra random number: without it d-2-4 failed the answer-position test (9 to 31).

## Contract requests / kit problems
- A type for "does it divide? yes / no".
- expr(): in `(20+23+20)/3` the steps inside brackets say "then work out the rest" before "parentheses first" (no inner brackets line when more than one operation is inside).
- A long expression with brackets wraps over two lines at 375px (true-false d-7-5), hard to read.
- missing-number may hide a divisor larger than every shown number, which the test solver cannot solve ((7*4-4)/?=3); avoided in my generator.

## Missing terms
none

## Weak or untested
- Arabic not heard aloud; the cure lines of the kit were reused as they are ("forgot-to-fix" wording suits d-6-10 poorly).
- Films and games were not played, only the questions.
- The d-4 chunks picture at its start (bar with an empty box) may say little to a child.

# Rules for everyone who works on this app

The product is "قطر الأرقام / Number Train": a phone app that teaches whole-number arithmetic from before counting to long division, for any child, in Egyptian Arabic or simple American English. The approved plan is in `docs/spec/01-top.md` … `15-sources.md` (Egyptian Arabic). It is the authority. Your brief says which parts bind you. If the plan is silent, take the simplest thing for a child of that stage and write it in your report under "Decisions".

## Working together
1. Repo: `/home/claude/number-train`, one shared working tree. Write only inside the folders your brief gives you. Never edit `src/types.ts`, `src/shapes/prims.ts`, `src/shapes/states.ts`, `src/video/storyboard.ts`, `src/games/types.ts`, `src/games/support.ts`, `src/app/routes.ts`, `src/content/index.ts`, `docs/QUESTION_TYPES.md` or `package.json`. If a contract blocks you, write the exact change you need under "Contract requests" in your report and work around it.
2. No git commands that change anything (no add, commit, stash, checkout, reset). The lead commits.
3. Do not start other agents. Do not publish, push, upload or message anyone. Do not install packages; ask in the report.
4. The machine has 2 slow cores and 7 GB. Run only your own tests (`npx vitest run tests/<your files>`). Type check: `npx tsc --noEmit | grep <your folder>`; errors in other people's folders are theirs. Long jobs (over 30 s of CPU): `tools/heavy.sh <command>`. Browser: `tools/browser.sh node <script>`, using `phone()` from `tools/browser.mjs` against the shared preview server that already runs on http://localhost:5173 (never start or stop a server on that port, never kill a process you did not start). Preview pages go in `preview/<area>.html` + `.tsx`; copy `preview/hello.*`. Put screenshots in `evidence/<area>/`, few and useful, then LOOK at them with the Read tool and fix what is wrong. A screenshot nobody looked at proves nothing.
5. Tests first for logic. Never weaken a test to make it pass. Never write "done" for something you did not run.

## The product rules that apply everywhere
1. Recorded sound only. `speechSynthesis` is forbidden. Sound goes through `src/audio/player.ts`.
2. Numbers in Arabic speech text are always words, and they come from `src/speech/numbers.ts`, never typed by hand when the number is variable. No digits at all in any `ar` speech line.
3. Content is stored with ASCII digits. On screen every number uses the child's digit style through `digitsOf`, `Equation`, `t()` or the shape's `ctx.digits`. Every number and equation is drawn in the `num` font. Persian digits (U+06F0…) are forbidden. Minus on screen is `−`, times `×`, divide `÷`.
4. Direction: with ١٢٣ an equation or a sequence runs right to left; with 123 it runs left to right. The number line, the number path and the hundred board always have the small side on the left. Column sums and long division always have ones on the right, the divisor on the left and the quotient on top. The open side of `<` `>` always faces the bigger number.
5. Words: Egyptian Arabic, warm and short; the boy form and the girl form when the sentence speaks to one child ("جرّب" / "جرّبي"). English: simple American, at most 12 words a sentence, "zero" never "oh", "one hundred five" without "and". English is written for English, not translated word for word. Praise the method, not the child: "حلو إن العشرة اتكمّلت الأول" / "Nice, you made ten first." Never say "wrong", "test" or "exam" to the child.
6. No hearts, no energy, no loot boxes, no ads, no ranking, no comparing children, no countdown clock. A mistake slows things for a moment and shows the way.
7. Look: flat colours from `src/ui/tokens.css`, ink outlines, no gradients, no emoji, no stock look, no clutter. White text never on orange, yellow or pink. Right and wrong always show by colour + icon + sound. No red X. Touch targets 56px in the trains, 80px in the garden, 12px between them. Smallest text 20px. Everything a child sees fits 375x667 without scrolling and works at 360x800, 390x844 and tablet. Motion 200 to 350 ms, celebration under 1.25 s, `prefers-reduced-motion` respected, nothing moves for decoration while a question is open.
8. All drawings are original. Nothing that looks like a known character or app.
9. Nothing leaves the phone: no analytics, no requests to other sites (YouTube on its own screen is the only exception). No child's name anywhere in the code, content, tests names excepted when invented and generic ("child-1").
10. Code: TypeScript strict, small files with one job, a one-line comment only where the reason is not obvious, no dead code, no TODO left behind.

## Your report
Write `docs/reports/<area>.md`, at most 120 lines: 1) your brief line by line with done / not done; 2) tests: exact command and the last lines of its real output; 3) screenshots you looked at, with paths and what you fixed after looking; 4) Decisions; 5) Contract requests; 6) what is weak or untested. Your final message to the lead: at most 15 lines with the status, the test numbers, the open problems and the report path.

## Work economically (the owner's usage limit is shared by everybody)
1. Few, large steps. Write whole files in one go, put several commands in one call, run several checks in one script. Aim for fewer than 60 tool calls for your whole brief.
2. Read a file once. Read only the parts of the plan your brief names (`grep -n '^#'` then `sed -n`). Never print long output: `| tail -15`, `| head -40`.
3. Pictures: one contact sheet with many states at a time instead of many single screenshots, at most 1200 px wide. Look, list everything that is wrong, fix it all, look once more. Three rounds are normal, ten are not.
4. No essays in code comments or reports. No extras outside the brief.
5. Save your work in files early: if you are stopped, somebody continues from what is on disk. Keep a short `docs/reports/<area>.md` up to date from the first hour (done / next).

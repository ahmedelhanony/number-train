# Decisions the plan left open

1. Screen words are TypeScript files per area (`src/i18n/*.ts`) with Arabic and English side by side, not two JSON files: the compiler finds a missing translation.
2. A shape returns drawing items with ids; one `morph()` moves items with the same id between two states. Lessons, games, hints and films share it.
3. A storyboard says what the picture looks like at the end of each sentence; the motion is worked out from the difference.
4. A film that has no MP4 yet is drawn live in the app from the same storyboard. The plan asks for this when a file fails; it also lets a lesson be used before its films are rendered.
5. A missing recording never falls back to the device voice: the sentence shows as a caption for a natural time and is written in the error list.
6. The 52 question types are drawn by 16 touch widgets (`docs/QUESTION_TYPES.md`).
7. Garden lessons also use five train types (choose a number, missing number, number line, pairs, drag a number) with pictures and choices only.
8. Egyptian voice: KemeTone (Apache-2.0) instead of Azure, because it needs no account, key or payment. The plan allows any engine that passes the sentence test.

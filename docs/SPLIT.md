# Who builds what

| Part | Folders it owns | Needs |
|---|---|---|
| LEAD | contracts, `docs/`, `package.json`, `src/content/index.ts`, `src/content/voice/index.ts`, `src/i18n/index.ts`, integration, commits | |
| ENGINE | `src/engine/*.ts` (not `generators/`), `src/placement/`, `tests/engine`, `tests/placement`, `tests/kids-sim`, `tools/sim` | |
| BUILDER | `src/engine/generators/{types,index,kit,builder,garden-kit}*`, `src/content/voice/questions.ts`, `tests/content/questions*`, `tools/content`, `docs/BUILDER.md`, sample lessons `g-3-2`, `a-3-3`, `d-5-3` | |
| SHAPES | `src/shapes/` except `prims.ts`, `states.ts`; `preview/shapes.*`, `tests/shapes` | ART later |
| ART | `src/art/`, `preview/art.*`, `tests/art` | |
| APP | `src/app/` except `routes.ts`, `src/profiles/`, `src/ui/kit/`, screens start, who, child, register, name-audio, start-point, garden, train, free, secrets, decor, certificate, watch, parent-code, settings, problem; `src/i18n/app.ts`, `src/content/voice/app.ts`, `public/`, `tests/app` | ART, VOICE names |
| LESSON | `src/ui/widgets/`, `src/ui/lesson/`, screens lesson, together, practice, lesson-result, test, review; `src/i18n/lesson.ts`, `src/content/voice/lesson.ts`, `tests/ui`, `preview/widgets.*` | ENGINE, BUILDER |
| VOICE | `src/speech/`, `src/audio/`, `src/content/voice/text.ts`, `tools/voice/`, `tests/speech`, `src/content/lexicon/`, `src/content/names.json`, `src/content/terms.json` | |
| FILM | `src/video/` except `storyboard.ts`, `tools/video/`, `scripts/`, screen film, `tests/video`, `preview/film.*` | SHAPES, ART |
| WORLD garden, add-subtract, multiply, divide + secrets | `src/content/lessons/<ids of the world>.json`, `src/engine/generators/<world>.ts`, `src/content/gates/<world>.ts`, `src/content/voice/<world>.ts` | BUILDER |
| GAMES garden, trains A, trains B | `src/games/<id>/`, `src/i18n/games.ts` parts, `src/content/voice/games-*.ts`, `preview/games-*.*` | BUILDER, SHAPES, ART, LESSON |
| PARENT + PLACEMENT | screens placement, placement-result, parent; `src/parent/`, `src/i18n/{placement,parent}.ts`, `src/content/voice/placement.ts` | ENGINE |
| E2E | `tests/e2e`, `tools/evidence`, `evidence/` | all |
| REVIEW | reads only | all |
| SCRIPTS per stage | `scripts/storyboards/<lesson>.json` | FILM |

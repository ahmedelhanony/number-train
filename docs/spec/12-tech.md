## البناء التقني والبيانات

تطبيق ثابت بـ TypeScript و Vite و React، الرسوم SVG، والبيانات IndexedDB على الجهاز، والتشغيل من غير نت بـ Service Worker. الاختبار بـ Vitest و Playwright. مفيش سيرفر ولا حساب.

### تقسيم الملفات

```text
src/engine/     pure functions, no UI: questions, checking, support, cards, metrics
src/placement/  gates, stage search, speed groups, gap finder, result
src/profiles/   children, name matching, language, digit style, backup
src/speech/     sayNumber, sayCount, sayEquation, lexicon lookup, speakable text
src/content/    lessons/*.json, gates/*.json, stories/*.json, terms/*.json, manifests
src/i18n/       ar.json, en.json
src/shapes/     24 math shapes, used by the app and by the video renderer
src/games/      36 games, one folder each, same interface
src/ui/         28 screens and shared components
src/audio/      one player, one queue
src/parent/     dashboard, controls, weekly report
scripts/        lesson scripts: ar/*.md, en/*.md, storyboards/*.json
tools/          script linter, voice, voice checks, video renderer, evidence (build time only)
public/         audio/ar/, audio/en/, fonts/
media/          video/ar-arab/, video/ar-latn/, video/en-latn/
tests/          engine/, placement/, speech/, content/, kids-sim/, e2e/
evidence/       reports, screenshots, recordings, listen.html
```

### أنواع الطفل واختبار المرحلة

```ts
type Lang = "ar" | "en";
type Digits = "arab" | "latn";
type Variant = "ar-arab" | "ar-latn" | "en-latn";   // one video file per variant
type StageId = string;   // "g-1".."g-9", "a-1".."a-12", "m-1".."m-8", "d-1".."d-7": 36 in order

interface ChildProfile {
  id: string;
  name: string;                 // shown exactly as typed
  gender: "m" | "f";            // picks the wording of Arabic lines
  age: number;
  lang: Lang;
  digits: Digits;               // always "latn" when lang is "en"
  avatar: string;
  nameAudio: { kind: "library" | "recorded" | "generic"; ref: string | null };
  registeredBy: "parent" | "child";
  sessionMinutes: number;
  speedEnabled: boolean;        // starts false under 6
  youtubeEnabled: boolean;      // starts false
  startStage: StageId;
  createdAt: number;
}

interface PlacementState {
  lo: number;                   // highest gate passed, 0 if none
  hi: number;                   // lowest gate failed, 37 if none
  asked: number;                // gate questions so far
  start: number;                // first gate, 1..36
  cap: number;                  // no new gate above this: 18, or 12 under 6
  step: number;                 // 4, or 3 under 6
}

interface SpeedMedians {        // milliseconds, null when the group was not asked
  to10: number | null; add20: number | null; sub20: number | null;
  key: number | null;           // times 2, 5, 10
  mid: number | null;           // times 3, 4, 6, 8
  hard: number | null;          // times 7, 9
  div: number | null;
}

interface PlacementResult {
  startStage: StageId;
  frontier: StageId;            // first stage not known yet
  reason: "frontier" | "slow" | "parent-choice";
  slowGroup: keyof SpeedMedians | null;
  passed: StageId[];
  toCheck: StageId[];           // earlier stages never asked: the gap finder works on these
  speed: SpeedMedians;
  questions: number;
}

interface FreePractice {
  op: "+" | "-" | "*" | "/" | "count" | "column" | "long-division";
  numbers: "to-10" | "to-20" | "two-digit" | number;  // number: a table, or a garden number
  questions: 10 | 20;
  pinnedUntil: number | null;   // weekly homework set by the parent
}
```

### أنواع الدروس والتقدم

```ts
type SupportLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7;
type Mode = "placement" | "gap" | "video" | "learn" | "speed" | "apply" | "exit" | "stage"
          | "world" | "review" | "monthly" | "free";
type NumRange = [min: number, max: number];
type Rng = () => number;        // seeded
type BiText = { ar: string; en: string };

interface NumberRule {
  op: "+" | "-" | "*" | "/" | "count" | "place";
  a: NumRange;
  b: NumRange;
  result: NumRange;
  carry?: "none" | "required" | "any";
  zeroIn?: "minuend" | "quotient" | "factor";
  remainder?: "none" | "required" | "any";
}

interface Lesson {
  id: string;                   // "g-3-2", "a-3-3", "m-4-3", "d-5-3"
  world: "garden" | "add-subtract" | "multiply" | "divide" | "secret";
  stage: StageId;
  title: BiText;
  strategy: string;             // "make-ten", "cut-array", "break-wagon", ...
  buildsOn: string[];           // lesson ids used by the warm-up questions
  numbers: NumberRule[];
  targetMs: number | null;      // final time, null = no speed goal
  games: { learn: string; speed: string | null; apply: string | null };
  questionTypes: string[];      // 6 or more in the trains, 4 or more in the garden
  mistakes: string[];           // error types from the stage, used in the video and the choices
  video: { minutes: number; stops: number };
  terms: string[];              // bilingual term card
  youtubeIds: { ar: string[]; en: string[] };
  parentCard: { goal: BiText; idea: BiText; offline: BiText };
}

interface Question {
  id: string;
  lessonId: string;
  cardId: string;               // "add:5+8" covers 8+5 and 5+8
  type: string;
  level: SupportLevel;
  prompt: string;
  answer: string;
  choices: { value: string; errorType: string | null }[]; // empty when typing
  audioId: string | null;
}

interface Attempt {
  id: string;
  childId: string;
  lessonId: string;
  cardId: string;
  mode: Mode;
  lang: Lang;
  support: SupportLevel;
  hintUsed: boolean;
  firstTry: boolean;
  correct: boolean;
  answer: string;
  errorType: string | null;     // "forgot-carry", "smaller-from-larger", "lost-zero", ...
  step: "divide" | "multiply" | "subtract" | "bring-down" | null;
  firstTapMs: number;
  submitMs: number;
  timeValid: boolean;           // false after 30 s idle or app switch
  at: number;
}

interface Card {
  id: string;
  childId: string;
  box: 1 | 2 | 3 | 4 | 5 | 6;   // 1, 2, 4, 8, 16, 32 days
  dueAt: number;
  lastAt: number;
}

interface ChildState {
  profile: ChildProfile;
  placement: PlacementResult | null;
  attempts: Attempt[];
  cards: Card[];
  doneLessons: string[];
  halfLesson: { id: string; part: "practice" } | null;  // understood yesterday, practise today
  videoAt: Record<string, number>;                       // lesson id -> seconds watched
  homework: FreePractice | null;
}

interface SessionStep {
  kind: "count-warmup" | "gap" | "review" | "understand" | "practice" | "speed" | "homework" | "reward";
  refId: string;
}

interface ParentMetrics {       // null until there are enough answers
  accuracy: number | null;
  thinkingMs: number | null;
  perMinute: number | null;
  helpShare: number | null;
  retention: number | null;
  topErrors: { errorType: string; count: number }[];
}
```

### ملف درس كمثال

```json
{
  "id": "a-3-3",
  "world": "add-subtract",
  "stage": "a-3",
  "title": { "ar": "نكمّل العشرة مع ٨", "en": "Make ten with 8" },
  "strategy": "make-ten",
  "buildsOn": ["a-1-4", "a-3-1"],
  "numbers": [{ "op": "+", "a": [8, 8], "b": [3, 9], "result": [11, 17] }],
  "targetMs": 3000,
  "games": { "learn": "fill-wagon", "speed": "train-race", "apply": "ticket-window" },
  "questionTypes": ["choose-number", "match-picture", "type-answer", "missing-number",
                    "hear-and-type", "next-step", "fix-mistake", "word-problem"],
  "mistakes": ["forgot-to-take-off", "count-all"],
  "video": { "minutes": 6.5, "stops": 4 },
  "terms": ["make-ten", "sum", "altogether"],
  "youtubeIds": { "ar": ["G06IQR_vRko", "6yXInG7Z3_A"], "en": [] },
  "parentCard": {
    "goal": { "ar": "يجمع ٨ مع أي رقم في ٣ ثواني", "en": "Add 8 to any number in 3 seconds" },
    "idea": { "ar": "نكمّل العشرة الأول: ٨ + ٥ = ١٠ + ٣", "en": "Make ten first: 8 + 5 = 10 + 3" },
    "offline": { "ar": "٨ معالق على ناحية و٥ على ناحية، والطفل ينقل لحد ما الأولى تبقى عشرة",
                 "en": "Put 8 spoons on one side and 5 on the other. Move spoons until one side has ten." }
  }
}
```

### دوال المحرك

```ts
// placement
scoreGate(answers: boolean[], kind: "pictures" | "typed"): "pass" | "fail" | "open"
nextGate(s: PlacementState): number | null
speedGroup(medianMs: number | null): "slow" | "middle" | "fast" | null
placementResult(s: PlacementState, speed: SpeedMedians): PlacementResult
nextGapCheck(result: PlacementResult, attempts: Attempt[]): StageId | null
seedCards(result: PlacementResult, attempts: Attempt[], childId: string, now: number): Card[]

// profiles and digits
matchName(typed: string): string[]          // every library name it can be
variantOf(lang: Lang, digits: Digits): Variant
toDigits(text: string, digits: Digits): string
formatNumber(n: number, digits: Digits): string
formatEquation(tokens: string[], digits: Digits): { dir: "rtl" | "ltr"; tokens: string[] }

// speech: the only place where a number becomes words
sayNumber(n: number, lang: Lang): string
sayCount(n: number, noun: { one: string; two: string; many: string; fem: boolean }): string
sayEquation(equation: string, lang: Lang): string

// learning
generateQuestion(lesson: Lesson, type: string, level: SupportLevel, rng: Rng): Question
checkAnswer(q: Question, answer: string): { correct: boolean; errorType: string | null }
longDivision(dividend: number, divisor: number): { quotient: number; remainder: number; rounds: Round[] }
helperTable(divisor: number): number[]      // times 1, 2, 5, 10
nextSupport(level: SupportLevel, recent: Attempt[]): SupportLevel
currentTarget(finalMs: number, medianMs: number | null): number
moveCard(card: Card, attempt: Attempt, targetMs: number | null, now: number): Card
buildSession(state: ChildState, now: number): SessionStep[]
computeMetrics(attempts: Attempt[], reactionMs: number): ParentMetrics

type Round = { partial: number; digit: number; product: number; left: number };
```

البوابة الجاية بتتحدد بالقواعد دي بالترتيب، وأول واحدة تنطبق هي اللي تمشي:

```text
hi - lo === 1 or asked > cap  -> null (stop, frontier = lo + 1, at most 36)
asked === 0                   -> start
hi === 37                     -> min(lo + step, 36)
lo === 0                      -> max(hi - step, 1)
otherwise                     -> floor((lo + hi) / 2)
```

1. الدوال دي ما بتلمسش الشاشة ولا الساعة بنفسها. الوقت والعشوائية بيدخلوا لها، عشان كل اختبار يتكرر بنفس النتيجة.
2. كل لعبة ليها نفس الأوامر: `mount` و `pause` و `resume` و `destroy`، وبتبعت كل إجابة كـ `Attempt`. ووقفات الفيديو بتبعت نفس الشكل بوضع `video`.
3. المحتوى كله مكتوب بأرقام ١٢٣ في العربي، و `toDigits` بتحوّله لشكل أرقام الطفل وقت العرض. و `checkAnswer` تقبل ١٣ و 13 على إنهم نفس الإجابة.
4. كل اللي متسجل للطفل مربوط بـ `childId`. ممنوع أي اسم طفل يتكتب في الكود.
5. كل شكل في `src/shapes` دالة بتاخد الحالة والزمن، وبترجّع قايمة عناصر بسيطة: دايرة، ومستطيل، ومسار، ونص. التطبيق بيرسم القايمة SVG، ومصوّر الفيديو بيرسمها Canvas في Node. كده الرسمة واحدة في المكانين.

### حاجات الآيفون بيقع فيها كتير

1. الصوت ما يشتغلش قبل أول لمسة. شغّل `AudioContext.resume()` مع لمسة اختيار الطفل.
2. زرار الصامت ممكن يكتم Web Audio. استخدم `navigator.audioSession.type = "playback"` لو متاح، واختبره.
3. الفيديو محتاج `playsinline`، والـ Service Worker لازم يرد على طلبات Range بكود 206، وإلا الفيديو مش هيشتغل من غير نت.
4. التخزين ممكن يتمسح. اطلب `navigator.storage.persist()`، وفكّر ولي الأمر بنسخة احتياطية كل أسبوعين.
5. تسجيل اسم الطفل بـ `MediaRecorder` ممكن يقف في التطبيق المتسطب. لو المايك ما اشتغلش، اعرض «اختار ملف صوت» على طول.
6. الاهتزاز مش مدعوم في Safari، فما تعتمدش عليه في أي رد.
7. سيب مساحة الأمان فوق وتحت بـ `env(safe-area-inset-*)`.
8. الشاشة ممكن تطفي وسط فيديو ١٠ دقايق فيه وقفات. استخدم `navigator.wakeLock` وقت الفيديو لو متاح.

### التحميل والحجم

1. الحزمة الأساسية ٢٥ ميجا بالكتير: التطبيق والخطوط والصوت المشترك ومكتبة الأسماء واختبار المرحلة بلغة الطفل.
2. بعد الاختبار تنزل مرحلة الطفل بنسخته. الجهاز بيحتفظ بالمرحلة الحالية واللي بعدها، والقديم بيتمسح لو المساحة ضاقت. زرار «نزّل المرحلة» عند ولي الأمر بيبيّن الحجم.
3. الفيديو بيبدأ في أقل من ٣ ثواني على 4G، قبل ما ينزل كله.
4. أول شاشة تفتح في أقل من ٣ ثواني على 4G، والألعاب `60fps`.
5. الفيديوهات على مسار ثابت: `media/video/<variant>/<lesson-id>.mp4`، ومعاها `.vtt` وصورة بداية. لو ملف اتغيّر، اسمه ياخد رقم نسخة عشان الأجهزة تنزّل الجديد.

/** Shared types. Owner: lead. Everyone imports from here; nobody else edits this file. */

export type Lang = 'ar' | 'en';
export type Digits = 'arab' | 'latn';
/** One set of videos per variant. English always uses 123. */
export type Variant = 'ar-arab' | 'ar-latn' | 'en-latn';
export type Gender = 'm' | 'f';

/** 36 stages in order: g-1..g-9, a-1..a-12, m-1..m-8, d-1..d-7 */
export type StageId = string;
/** "g-3-2", "a-3-3", "m-4-3", "d-5-3", secrets "s-1".."s-8" */
export type LessonId = string;
export type World = 'garden' | 'add-subtract' | 'multiply' | 'divide' | 'secret';

export const STAGE_IDS: readonly StageId[] = [
  ...Array.from({ length: 9 }, (_, i) => `g-${i + 1}`),
  ...Array.from({ length: 12 }, (_, i) => `a-${i + 1}`),
  ...Array.from({ length: 8 }, (_, i) => `m-${i + 1}`),
  ...Array.from({ length: 7 }, (_, i) => `d-${i + 1}`),
];
/** 1..36 */
export const stageNumber = (id: StageId): number => STAGE_IDS.indexOf(id) + 1;
export const stageOf = (lesson: LessonId): StageId => lesson.split('-').slice(0, 2).join('-');
export const worldOf = (id: string): World =>
  id.startsWith('g-') ? 'garden' : id.startsWith('a-') ? 'add-subtract' : id.startsWith('m-') ? 'multiply' : id.startsWith('d-') ? 'divide' : 'secret';

export interface BiText { ar: string; en: string }

/* ------------------------------------------------------------------ child */

export interface ChildProfile {
  id: string;
  /** shown exactly as typed */
  name: string;
  /** picks the wording of Arabic lines */
  gender: Gender;
  age: number;
  lang: Lang;
  /** always "latn" when lang is "en" */
  digits: Digits;
  avatar: string;
  nameAudio: { kind: 'library' | 'recorded' | 'generic'; ref: string | null };
  registeredBy: 'parent' | 'child';
  sessionMinutes: number;
  /** starts false under 6 */
  speedEnabled: boolean;
  /** starts false */
  youtubeEnabled: boolean;
  startStage: StageId;
  createdAt: number;
}

/* -------------------------------------------------------------- placement */

export interface PlacementState {
  /** highest gate passed, 0 if none */
  lo: number;
  /** lowest gate failed, 37 if none */
  hi: number;
  /** gate questions so far */
  asked: number;
  /** first gate, 1..36 */
  start: number;
  /** no new gate above this many questions: 18, or 12 under 6 */
  cap: number;
  /** 4, or 3 under 6 */
  step: number;
}

/** Milliseconds; null when the group was not asked. */
export interface SpeedMedians {
  to10: number | null;
  add20: number | null;
  sub20: number | null;
  /** times 2, 5, 10 */
  key: number | null;
  /** times 3, 4, 6, 8 */
  mid: number | null;
  /** times 7, 9 */
  hard: number | null;
  div: number | null;
}

export interface PlacementResult {
  startStage: StageId;
  /** first stage not known yet */
  frontier: StageId;
  reason: 'frontier' | 'slow' | 'parent-choice';
  slowGroup: keyof SpeedMedians | null;
  passed: StageId[];
  /** earlier stages never asked: the gap finder works on these */
  toCheck: StageId[];
  speed: SpeedMedians;
  questions: number;
}

/* --------------------------------------------------------------- lessons */

export type SupportLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type Mode = 'placement' | 'gap' | 'video' | 'learn' | 'speed' | 'apply' | 'exit' | 'stage' | 'world' | 'review' | 'monthly' | 'free';
export type NumRange = [min: number, max: number];
/** seeded, returns 0 <= x < 1 */
export type Rng = () => number;

export interface NumberRule {
  op: '+' | '-' | '*' | '/' | 'count' | 'place';
  a: NumRange;
  b: NumRange;
  result: NumRange;
  carry?: 'none' | 'required' | 'any';
  zeroIn?: 'minuend' | 'quotient' | 'factor';
  remainder?: 'none' | 'required' | 'any';
}

export interface Lesson {
  id: LessonId;
  world: World;
  stage: StageId;
  title: BiText;
  strategy: string;
  /** lesson ids used by the two warm-up questions */
  buildsOn: LessonId[];
  numbers: NumberRule[];
  /** which generator makes the questions, see src/engine/generators */
  gen: { kind: string; args?: Record<string, unknown> };
  /** final time in ms, null = no speed goal */
  targetMs: number | null;
  games: { learn: GameId; speed: GameId | null; apply: GameId | null };
  /** 6 or more in the trains, 4 or more in the garden */
  questionTypes: QuestionType[];
  /** error types from the stage, used in the video and in the wrong choices */
  mistakes: string[];
  video: { minutes: number; stops: number };
  /** keys of src/content/terms.json */
  terms: string[];
  youtubeIds: { ar: string[]; en: string[] };
  parentCard: { goal: BiText; idea: BiText; offline: BiText };
}

export type GameId =
  | 'plant-flowers' | 'fill-bed' | 'butterfly-number' | 'number-path' | 'flower-basket' | 'who-has-more' | 'join-flowers'
  | 'birds-away' | 'rabbit-carrot' | 'bead-string' | 'quick-look' | 'number-house' | 'hundred-board'
  | 'fill-wagon' | 'ten-friends' | 'number-workshop' | 'station-jumps' | 'train-race' | 'track-switch' | 'ticket-window'
  | 'equal-wagons' | 'table-tower' | 'share-riders' | 'division-factory' | 'station-boss' | 'station-scale' | 'place-bank'
  | 'mistake-detective' | 'nearest-station' | 'story-bar' | 'departure-board' | 'area-box' | 'chunk-division' | 'guess-adjust'
  | 'traffic-light' | 'factor-doors';

/** 16 garden types then 36 train types, in the order of docs/spec/06-forms.md */
export const GARDEN_TYPES = [
  'count-touch', 'hear-pick', 'match-quantity', 'complete-bed', 'hidden-number', 'before-after', 'more-less', 'order-three',
  'put-in-basket', 'quick-look', 'story-picture', 'trace-digit', 'sort', 'pattern', 'hidden-part', 'pick-sign',
] as const;
export const TRAIN_TYPES = [
  'choose-number', 'match-picture', 'type-answer', 'missing-number', 'missing-sign', 'true-false', 'match-pairs', 'drag-number',
  'order', 'compare', 'number-line', 'flash', 'hear-and-type', 'fastest-way', 'fix-mistake', 'next-step', 'order-steps',
  'fact-family', 'balance', 'color-array', 'estimate', 'number-pattern', 'make-question', 'word-problem', 'written',
  'build-number', 'hear-big', 'read-big', 'round', 'between', 'missing-digit', 'fill-box', 'helper-table', 'build-bar',
  'which-first', 'use-remainder',
] as const;
export type QuestionType = (typeof GARDEN_TYPES)[number] | (typeof TRAIN_TYPES)[number];

/* ------------------------------------------------------------- questions */

/** Something Fennok says. `clips` are ids of whole recorded sentences, played one after another. The text is the caption. */
export interface Line { ar: string; en: string; clips: string[] }

export interface ShapeSpec { shape: string; state: unknown }

export type Label =
  | { t: 'num'; v: string }                       // digits in ASCII, drawn in the child's digit style
  | { t: 'text'; v: BiText }
  | { t: 'sign'; v: '+' | '-' | '×' | '÷' | '=' | '<' | '>' }
  | { t: 'eq'; tokens: string[] }
  | { t: 'shape'; v: ShapeSpec }
  | { t: 'sound'; line: Line };                   // a button that speaks

export interface Choice {
  value: string;
  /** null for the right one, otherwise the named mistake this choice stands for */
  errorType: string | null;
  label?: Label;                                  // default: { t:'num', v:value }
}

/** Every one of the 52 question types is drawn by one of these widgets. */
export type Widget =
  | { w: 'choices'; layout: 'row' | 'grid' | 'stack' }                         // uses question.choices
  | { w: 'type'; maxLen: number; remainder?: boolean }                         // number pad; answer "13" or "8r4"
  | { w: 'tap-all'; hits: string[] }                                           // touch every hit once while Fennok counts, then "how many?" with question.choices (no choices: answer = count)
  | { w: 'place'; kind: string; max: number }                                  // put things until the child says "done"; answer = count
  | { w: 'line'; from: number; to: number; step: number; snap: number }        // put the train on the line; answer = number
  | { w: 'order'; items: Label[] }                                             // answer = indexes joined with ","
  | { w: 'pairs'; left: Label[]; right: Label[] }                              // answer "0-2,1-0,2-1"
  | { w: 'trace'; digit: string }                                              // answer = digit
  | { w: 'sort'; bins: Label[]; items: Label[] }                               // answer "0,1,1,0" bin of each item
  | { w: 'pick'; items: Label[]; count: number }                               // choose exactly `count` tiles; answer = their indexes, smallest first, joined with ","
  | { w: 'cells'; rows: number; cols: number }                                 // colour cells; answer "4x6"
  | { w: 'grid'; grid: WrittenGrid }                                           // column and long division, cell by cell
  | { w: 'bank'; places: number }                                              // build a number; answer = number
  | { w: 'fill'; slots: { id: string; answer: string }[] }                     // empty slots inside question.show.shape; answer = values joined with ","
  | { w: 'bar'; pieces: Label[]; slots: ('whole' | 'part' | 'unknown')[] }     // build the story bar; answer = piece indexes joined with ","
  | { w: 'tap-part'; hits: string[] };                                         // touch one part of question.show; answer = hit id

/** Cells are listed in the order the child fills them. */
export interface WrittenGrid {
  kind: 'add' | 'sub' | 'mul' | 'longdiv';
  a: number;
  b: number;
  /** more addends for a column of three */
  more?: number[];
  steps: { cell: string; digit: string; step: WrittenStep; say?: Line }[];
}
export type WrittenStep = 'add' | 'carry' | 'break' | 'divide' | 'multiply' | 'subtract' | 'bring-down' | 'sum';

export interface SolveStep { say: Line; tokens?: string[]; shape?: ShapeSpec; glow?: string[] }

export interface Question {
  id: string;
  lessonId: LessonId;
  /** "add:5+8" covers 8+5 and 5+8 */
  cardId: string;
  type: QuestionType;
  level: SupportLevel;
  /** plain ASCII, used by tests and records: "8+5", "round:46", "after:6" */
  prompt: string;
  /** plain ASCII digits */
  answer: string;
  choices: Choice[];                              // empty when typing
  audioId: string | null;
  /** what Fennok asks */
  ask: Line;
  show: { tokens?: string[]; shape?: ShapeSpec; text?: BiText; flashMs?: number };
  widget: Widget;
  /** the worked solution, shown step by step after mistakes; first step is also the first hint */
  solve: SolveStep[];
}

export interface Attempt {
  id: string;
  childId: string;
  lessonId: LessonId;
  cardId: string;
  mode: Mode;
  lang: Lang;
  support: SupportLevel;
  hintUsed: boolean;
  firstTry: boolean;
  correct: boolean;
  answer: string;
  errorType: string | null;
  step: 'divide' | 'multiply' | 'subtract' | 'bring-down' | null;
  firstTapMs: number;
  submitMs: number;
  /** false after 30 s idle or app switch */
  timeValid: boolean;
  at: number;
}

export interface Card {
  id: string;
  childId: string;
  /** 1, 2, 4, 8, 16, 32 days */
  box: 1 | 2 | 3 | 4 | 5 | 6;
  dueAt: number;
  lastAt: number;
}

export interface FreePractice {
  op: '+' | '-' | '*' | '/' | 'count' | 'column' | 'long-division';
  /** a number means one table, or one garden number */
  numbers: 'to-10' | 'to-20' | 'two-digit' | number;
  questions: 10 | 20;
  /** weekly homework set by the parent */
  pinnedUntil: number | null;
}

export interface ChildState {
  profile: ChildProfile;
  placement: PlacementResult | null;
  /** saved in the middle of the placement game */
  placementDraft: { state: PlacementState; speed: SpeedMedians; phase: 'gates' | 'speed'; /** the whole machine, see src/placement/machine.ts */ run?: unknown } | null;
  attempts: Attempt[];
  cards: Card[];
  doneLessons: LessonId[];
  /** stars per lesson, 0..3 */
  stars: Record<LessonId, number>;
  openStages: StageId[];
  passedStages: StageId[];
  /** stages put back on the map by the gap finder */
  returnStages: StageId[];
  /** understood yesterday, practise today */
  halfLesson: { id: LessonId; part: 'practice' } | null;
  /** lesson id -> seconds watched */
  videoAt: Record<LessonId, number>;
  homework: FreePractice | null;
  /** personal best per lesson, right answers per minute */
  best: Record<LessonId, number>;
  tickets: number;
  decor: string[];
  daysPlayed: string[];
  certificates: { stage: StageId; at: number }[];
  /** plain touch time in ms, from the "copy the number" game */
  reactionMs: number;
  reactionAt: number;
}

export interface SessionStep {
  kind: 'count-warmup' | 'gap' | 'review' | 'understand' | 'practice' | 'speed' | 'homework' | 'reward';
  refId: string;
}

/** null until there are enough answers */
export interface ParentMetrics {
  accuracy: number | null;
  thinkingMs: number | null;
  perMinute: number | null;
  helpShare: number | null;
  retention: number | null;
  topErrors: { errorType: string; count: number }[];
}

export type Round = { partial: number; digit: number; product: number; left: number };

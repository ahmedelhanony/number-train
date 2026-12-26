/** Lesson film contract. Owner: lead. One file per lesson: scripts/storyboards/<lesson-id>.json, same scenes for every variant. */
import type { Pose, BackdropId } from '../art';
import type { BiText, Choice, LessonId, ShapeSpec } from '../types';

export interface Storyboard {
  id: LessonId;
  /** from the curriculum; the finished film must be within 15% and never under 4 minutes */
  minutes: number;
  backdrop: BackdropId;
  scenes: Scene[];
}

export type SceneName =
  | 'story' | 'recall' | 'long-way' | 'picture' | 'why' | 'numbers' | 'again' | 'mistake' | 'no-picture' | 'check' | 'finish'
  | 'touch' | 'count' | 'digit';

export interface Scene { name: SceneName; backdrop?: BackdropId; beats: Beat[] }

/** One spoken sentence and the picture at the END of it. The picture glides from the state before. */
export interface Beat {
  say: {
    /** Egyptian, numbers as words, no digits at all */
    ar: string;
    en: string;
    /** only in "digit" scenes, where the drawn digit differs between ١٢٣ and 123 */
    arLatn?: string;
  };
  pose?: Pose;
  board?: Partial<Board>;
  /** the picture starts to move at this word of the sentence (exact word in each language) */
  on?: { ar: string; en: string };
  /** used when there is no `on`: 0..1 of the sentence, default 0.3 */
  at?: number;
  /** ms of motion, default 700 */
  move?: number;
  /** silence after the sentence in ms, default 350 */
  pause?: number;
  /** the film stops here and the child answers */
  stop?: StopQuestion;
}

/** Everything on the board. A missing key keeps the value from the beat before; null clears it. */
export interface Board {
  shape: ShapeSpec | null;
  shape2: ShapeSpec | null;
  /** equation above the picture: ["8","+","5","=","?"] with + - × ÷ = ? and ASCII digits */
  tokens: string[] | null;
  /** indexes of glowing tokens */
  glow: number[] | null;
  /** one or two words, for a new term */
  note: BiText | null;
  /** hides the picture behind a curtain ("no picture" scene) */
  curtain: boolean;
  /** Fennok's side; he never covers the board */
  fennok: 'left' | 'right' | 'big' | 'none';
}

export interface StopQuestion {
  /** "<lesson>:<n>" */
  id: string;
  kind: 'choice' | 'type' | 'touch';
  choices?: Choice[];
  answer: string;
  /** a short recorded hint with a moving picture, shown in the app after a wrong answer */
  hint: { say: { ar: string; en: string }; board: Partial<Board> };
}

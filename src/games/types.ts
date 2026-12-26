/** Game contract. Owner: lead. One folder per game: src/games/<game-id>/index.tsx, default export GameDef. */
import type { FC } from 'react';
import type { Digits, GameId, Gender, Lang, Question } from '../types';

export interface GameStageProps {
  question: Question;
  /** picture stays, disappears after 2 seconds, or is never shown */
  picture: 'visible' | 'flash' | 'hidden';
  /** 0 = first try; 1 = highlight the important part; 2 = Fennok did the first step; 3 = the full solution is playing */
  hint: 0 | 1 | 2 | 3;
  /** true while a right or wrong reaction is playing: ignore touches */
  busy: boolean;
  /** last result, for the moving reaction inside the game */
  result: 'right' | 'wrong' | null;
  /** 0..1 speed of the train in the race, set by the shell */
  pace: number;
  round: number;
  rounds: number;
  lang: Lang;
  digits: Digits;
  gender: Gender;
  motion: boolean;
  /** first touch of any kind on this question, for thinking time */
  onTouch(): void;
  /** the finished answer in plain ASCII, same format as question.answer */
  onAnswer(value: string): void;
}

export interface GameDef {
  id: GameId;
  Stage: FC<GameStageProps>;
  /** voice line id of the one-sentence instruction */
  instruction: string;
  /** the hand that shows the move the first time: hit ids or CSS selectors, in order */
  demo?: string[];
}

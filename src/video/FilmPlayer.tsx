/** Plays the film of a lesson with its question stops: the MP4 when it exists, otherwise the same scenes drawn live. Owner: FILM. */
import type { Attempt, ChildProfile, LessonId } from '../types';

export interface FilmPlayerProps {
  lessonId: LessonId;
  child: ChildProfile;
  /** seconds; opens at the same second as last time */
  startAt: number;
  /** only these scenes, for a short reminder of an older lesson ("picture" and "finish") */
  only?: string[];
  onProgress(seconds: number): void;
  onStopAnswer(a: Pick<Attempt, 'answer' | 'correct' | 'firstTry' | 'errorType' | 'hintUsed' | 'firstTapMs' | 'submitMs'> & { stopId: string }): void;
  onEnd(): void;
  onClose(): void;
}
export function FilmPlayer(_p: FilmPlayerProps) { return null; }

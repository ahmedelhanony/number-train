/** Draws any of the 52 question types with its widget. Owner: LESSON. */
import type { FC } from 'react';
import type { GameStageProps } from '../../games/types';
import { AnswerArea } from './AnswerArea';

export const QuestionStage: FC<GameStageProps> = (p) => <AnswerArea {...p} />;
export * from './AnswerArea';

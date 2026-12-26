/** Draws any of the 52 question types with its widget. Owner: LESSON. How to use it: docs/LESSON.md */
import type { FC } from 'react';
import type { Widget } from '../../types';
import type { GameStageProps } from '../../games/types';
import { AnswerArea } from './AnswerArea';
import { Bank } from './Bank';
import { Bar } from './Bar';
import { Cells } from './Cells';
import { Fill } from './Fill';
import { Grid } from './Grid';
import { LineWidget } from './LineWidget';
import { Order } from './Order';
import { Pairs } from './Pairs';
import { Pick } from './Pick';
import { Place } from './Place';
import { Sort } from './Sort';
import { TapAll } from './TapAll';
import { TapPart } from './TapPart';
import { Trace } from './Trace';
import { Choose, Type } from './choose';

const WIDGETS: Record<Widget['w'], FC<GameStageProps>> = { choices: Choose, type: Type, 'tap-all': TapAll, place: Place, line: LineWidget, order: Order, pairs: Pairs, trace: Trace, sort: Sort, pick: Pick, cells: Cells, grid: Grid, bank: Bank, fill: Fill, bar: Bar, 'tap-part': TapPart };

export const QuestionStage: FC<GameStageProps> = (p) => {
  const q = p.question, W = WIDGETS[q.widget.w];
  return <div className="qs stage" data-widget={q.widget.w} data-type={q.type} data-level={q.level} data-world={q.lessonId.startsWith('g-') ? 'garden' : 'train'} data-still={p.motion ? undefined : ''}><W key={q.id} {...p} /></div>;
};
export { AnswerArea };
export type { AnswerAreaProps } from './AnswerArea';
export { LabelView, Sum, ShapeBox, Art, Words, Fit, Tile, Badge, labelOf } from './parts';
export { GridSheet } from './Grid';
export { Pile, PlaceSign } from './Bank';
export { press, useDrag, useOnce } from './touch';
export { useTools, speak, StageToolsContext, type StageTools, type RaceView } from './tools';
export { strokesOf, pointsOf, follow } from './strokes';

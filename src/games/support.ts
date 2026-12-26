/** Which question types each game can play, best first. Owner: lead. A game must handle every type in its row;
 *  a lesson that names a game must be able to generate at least one of them, and `gameType()` picks it. */
import type { GameId, Lesson, QuestionType, SupportLevel } from '../types';

export const SUPPORT: Record<GameId, QuestionType[]> = {
  'plant-flowers': ['put-in-basket', 'count-touch'],
  'fill-bed': ['complete-bed', 'put-in-basket'],
  'butterfly-number': ['hear-pick', 'match-quantity', 'quick-look'],
  'number-path': ['hidden-number', 'before-after', 'number-line'],
  'flower-basket': ['put-in-basket', 'sort'],
  'who-has-more': ['more-less'],
  'join-flowers': ['choose-number', 'story-picture', 'pick-sign'],
  'birds-away': ['choose-number', 'story-picture', 'pick-sign'],
  'rabbit-carrot': ['more-less', 'order-three', 'match-pairs'],
  'bead-string': ['pattern', 'order-three', 'choose-number'],
  'quick-look': ['quick-look', 'hidden-part'],
  'number-house': ['hidden-part', 'choose-number', 'missing-number'],
  'hundred-board': ['hidden-number', 'before-after', 'hear-pick', 'number-pattern', 'choose-number', 'type-answer'],
  'fill-wagon': ['type-answer', 'choose-number', 'next-step', 'flash', 'missing-number'],
  'ten-friends': ['match-pairs', 'missing-number'],
  'number-workshop': ['next-step', 'make-question', 'missing-number'],
  'station-jumps': ['number-line', 'type-answer', 'choose-number', 'number-pattern'],
  'train-race': ['type-answer', 'missing-number', 'choose-number'],
  'track-switch': ['fastest-way'],
  'ticket-window': ['word-problem', 'use-remainder'],
  'equal-wagons': ['color-array', 'type-answer', 'choose-number'],
  'table-tower': ['type-answer', 'missing-number', 'choose-number'],
  'share-riders': ['type-answer', 'choose-number'],
  'division-factory': ['written'],
  'station-boss': [],
  'station-scale': ['balance', 'missing-number'],
  'place-bank': ['build-number', 'type-answer', 'choose-number', 'written'],
  'mistake-detective': ['fix-mistake'],
  'nearest-station': ['round', 'estimate'],
  'story-bar': ['build-bar', 'word-problem'],
  'departure-board': ['hear-big', 'read-big', 'build-number'],
  'area-box': ['fill-box', 'type-answer'],
  'chunk-division': ['type-answer', 'choose-number'],
  'guess-adjust': ['type-answer', 'helper-table'],
  'traffic-light': ['which-first', 'type-answer'],
  'factor-doors': ['make-question', 'missing-number'],
};
/** the type a game asks for in this lesson at this help level: choices up to level 4, typing from 5 when both exist */
export function gameType(game: GameId, lesson: Pick<Lesson, 'questionTypes'>, level: SupportLevel): QuestionType {
  const own = SUPPORT[game].filter((t) => lesson.questionTypes.includes(t)); const list = own.length ? own : SUPPORT[game];
  const first = list[0]; if (!first) throw new Error(`Game ${game} takes ready questions only`);
  if (first === 'type-answer' && level <= 4 && list.includes('choose-number')) return 'choose-number';
  if (first === 'choose-number' && level >= 5 && list.includes('type-answer')) return 'type-answer';
  return first;
}

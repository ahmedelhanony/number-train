/** Gates of the placement game. Owner: lead. */
import type { Gender, Question, Rng, StageId } from '../types';

export interface Gate {
  stage: StageId;
  /** garden: sound and pictures; trains: typed */
  kind: 'pictures' | 'typed';
  /** four questions in the order of the plan, fresh numbers each time; the first two matter most */
  make(rng: Rng, gender: Gender): Question[];
}

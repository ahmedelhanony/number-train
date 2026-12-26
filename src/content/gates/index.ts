/** All 36 gates. Owner: lead. */
import type { StageId } from '../../types';
import type { Gate } from '../../placement/types';
import { gardenGates } from './garden';
import { addSubtractGates } from './add-subtract';
import { multiplyGates } from './multiply';
import { divideGates } from './divide';

export const GATES: Gate[] = [...gardenGates, ...addSubtractGates, ...multiplyGates, ...divideGates];
export const gateOf = (stage: StageId): Gate => { const g = GATES.find((x) => x.stage === stage); if (!g) throw new Error(`No gate for ${stage}`); return g; };

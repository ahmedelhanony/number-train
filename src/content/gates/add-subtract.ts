/** Placement gates of the add and subtract stations. */
import { addSubtractAGates } from './add-subtract-a';
import { addSubtractBGates } from './add-subtract-b';

export const addSubtractGates = [...addSubtractAGates, ...addSubtractBGates];

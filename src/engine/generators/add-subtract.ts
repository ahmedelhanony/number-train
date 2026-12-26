/** Question generators of the add and subtract stations. */
import type { Generators } from './types';
import { addSubtractA } from './add-subtract-a';
import { addSubtractB } from './add-subtract-b';

export const addSubtract: Generators = { ...addSubtractA, ...addSubtractB };

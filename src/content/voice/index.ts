/** Every spoken line by id. Owner: lead. Add a file for your area and list it here through the lead. */
import type { Gender, Line } from '../../types';
import { voiceLine } from '../../speech/clips';
import type { VoiceLines } from './types';
import { app } from './app';

export const VOICE: VoiceLines = { ...app };

/** say('welcome', 'f') */
export function say(id: string, gender: Gender): Line {
  const v = VOICE[id];
  if (!v) throw new Error(`No voice line "${id}"`);
  return voiceLine(id, v, gender);
}

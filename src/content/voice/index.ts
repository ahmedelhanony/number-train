/** Every spoken line by id. Owner: lead. One file per area; an id may exist once only. */
import type { Gender, Line } from '../../types';
import { voiceLine } from '../../speech/clips';
import type { VoiceLines } from './types';
import { app } from './app';
import { questions } from './questions';
import { lesson } from './lesson';
import { placement } from './placement';
import { garden } from './garden';
import { addSubtractA } from './add-subtract-a';
import { addSubtractB } from './add-subtract-b';
import { multiply } from './multiply';
import { divide } from './divide';
import { gamesGarden } from './games-garden';
import { gamesA } from './games-a';
import { gamesB } from './games-b';

export const VOICE_FILES: Record<string, VoiceLines> = { app, questions, lesson, placement, garden, addSubtractA, addSubtractB, multiply, divide, gamesGarden, gamesA, gamesB };
export const VOICE: VoiceLines = Object.assign({}, ...Object.values(VOICE_FILES)) as VoiceLines;

/** say('app.start', 'f') */
export function say(id: string, gender: Gender): Line {
  const v = VOICE[id];
  if (!v) throw new Error(`No voice line "${id}"`);
  return voiceLine(id, v, gender);
}
/** true when the line exists, for optional lines such as "cure.forgot-carry" */
export const hasLine = (id: string): boolean => id in VOICE;

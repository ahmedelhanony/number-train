/** Speaking on the screens of this area. Owner: APP. The sound may start only after the first touch, so nothing is said before it. */
import type { Gender, Line } from '../types';
import type { Tongue } from '../i18n';
import { player } from '../audio/player';
import { say } from '../content/voice';
import { clipFor } from '../speech/clips';

let touched = false;
export const wasTouched = (): boolean => touched;
/** every touch may be the one that wakes the sound up again after a call */
export function listenForTouch(): () => void {
  const wake = () => { touched = true; void player.unlock(); }, kinds = ['pointerup', 'touchend', 'click', 'keydown'] as const;
  kinds.forEach((k) => addEventListener(k, wake, { capture: true, passive: true }));
  return () => kinds.forEach((k) => removeEventListener(k, wake, { capture: true }));
}
export const speak = (who: Pick<Tongue, 'lang'>, line: Line): Promise<boolean> => player.say(who.lang, line.clips.map((c) => clipFor(c, who.lang)), line[who.lang]);
export const sayLine = (who: Pick<Tongue, 'lang' | 'gender'>, id: string): Promise<boolean> => speak(who, say(id, who.gender));
/** Arabic, then English: for the questions before a language was chosen */
export const sayBoth = async (id: string, gender: Gender = 'm'): Promise<boolean> => (await speak({ lang: 'ar' }, say(id, gender))) && speak({ lang: 'en' }, say(id, gender));
export const hush = (): void => player.stop();

/** Spoken lines of the placement game. */
import { stages, stageTitle } from '../index';
import type { VoiceLine, VoiceLines } from './types';

/** "هنركب من محطة كفر الدوار": one whole sentence for every place to get on */
const starts: VoiceLines = Object.fromEntries(stages.map((s): [string, VoiceLine] => {
  const ar = stageTitle(s, 'ar').place, en = stageTitle(s, 'en').place, garden = s.world === 'garden';
  return [`placement.start.${s.id}`, { ar: garden ? `هنبدأ من ${ar}.` : `هنركب من محطة ${ar}.`, en: garden ? `We'll start at ${en}.` : `We'll get on at ${en} station.` }];
}));

export const placement: VoiceLines = {
  'placement.intro': { ar: { m: 'عايزين نعرف نركب من فين. جاوب على قد ما تعرف.', f: 'عايزين نعرف نركب من فين. جاوبي على قد ما تعرفي.' }, en: "Let's find where to get on. Just do your best." },
  'placement.resume': { ar: 'نكمّل من مكان ما وقفنا.', en: "Let's go on from where we stopped." },
  'placement.rest': { ar: { m: 'استراحة صغيرة. مدّ إيدك لفوق، وبعدين نكمّل.', f: 'استراحة صغيرة. مدّي إيدك لفوق، وبعدين نكمّل.' }, en: 'A little rest. Stretch up high, then go on.' },
  'placement.copy': { ar: { m: 'لعبة صغيرة. دوس على نفس الرقم اللي تشوفه.', f: 'لعبة صغيرة. دوسي على نفس الرقم اللي تشوفيه.' }, en: 'A little game. Touch the same number you see.' },
  'placement.ask': { ar: 'بكام؟', en: 'How much is it?' },
  'placement.done': { ar: 'خلصنا! تذكرتك جاهزة.', en: 'All done! Your ticket is ready.' },
  'placement.hand': { ar: { m: 'إدّي الموبايل لماما أو بابا.', f: 'إدّي الموبايل لماما أو بابا.' }, en: 'Give the phone to Mom or Dad.' },
  ...starts,
};

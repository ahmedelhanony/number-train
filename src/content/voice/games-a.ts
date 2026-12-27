/** Spoken lines of the train games, group A. */
import type { VoiceLines } from './types';

const both = (m: string, f: string, en: string) => ({ ar: { m, f }, en });
export const gamesA: VoiceLines = {
  'game.fill-wagon': both('ركّب الركاب أو نزّلهم، وقول فيه كام.', 'ركّبي الركاب أو نزّليهم، وقولي فيه كام.', 'Move riders on or off, then say how many.'),
  'game.fill-wagon.done': { ar: 'العربيات كلها اتحركت.', en: 'All the wagons are on their way.' },
  'game.ten-friends': both('وصّل كل عربية بصاحبتها.', 'وصّلي كل عربية بصاحبتها.', 'Join each car to its friend.'),
  'game.ten-friends.done': { ar: 'كل صاحب لقى صاحبه.', en: 'Every friend found a friend.' },
  'game.number-workshop': both('ركّب المكعبات أو قصّها لحد ما يبقوا قد بعض.', 'ركّبي المكعبات أو قصّيها لحد ما يبقوا قد بعض.', 'Add or cut cubes until the sticks match.'),
  'game.number-workshop.done': { ar: 'الورشة خلّصت كل الأعداد.', en: 'The workshop built every number.' },
  'game.station-jumps': both('نطّط القطر لحد محطة الإجابة.', 'نطّطي القطر لحد محطة الإجابة.', 'Jump the train to the answer station.'),
  'game.station-jumps.done': { ar: 'القطر وصل آخر محطة.', en: 'The train reached the last station.' },
  'game.train-race': both('كل إجابة صح بتسرّع قطرك. يلا بينا.', 'كل إجابة صح بتسرّع قطرِك. يلا بينا.', 'Every right answer speeds up your train.'),
  'game.train-race.done': { ar: 'القطر وصل المحطة.', en: 'Your train is at the station.' },
  'game.track-switch': both('اختار أسرع سكة.', 'اختاري أسرع سكة.', 'Choose the fastest track.'),
  'game.track-switch.solve': both('وصلنا. حلّها بقى.', 'وصلنا. حلّيها بقى.', 'We are here. Now solve it.'),
  'game.track-switch.done': { ar: 'عدّينا من كل المفارق.', en: 'We passed every switch.' },
  'game.ticket-window': both('حط الفلوس على الشباك قد الإجابة.', 'حطي الفلوس على الشباك قد الإجابة.', 'Put coins on the counter to match the answer.'),
  'game.ticket-window.done': { ar: 'الطابور خلص وكل الناس ركبت.', en: 'The line is done. Everyone got on.' },
  'game.station-scale': both('حط طرود لحد ما الكفتين يبقوا قد بعض.', 'حطي طرود لحد ما الكفتين يبقوا قد بعض.', 'Add parcels until both sides are equal.'),
  'game.station-scale.done': { ar: 'الطرود كلها اتوزنت.', en: 'All the parcels are weighed.' },
  'game.place-bank': both('ابني العدد في الخانات، وبدّل كل عشرة.', 'ابني العدد في الخانات، وبدّلي كل عشرة.', 'Build it by places. Swap every ten.'),
  'game.place-bank.done': { ar: 'البنك رتّب كل الخانات.', en: 'The bank sorted every place.' },
  'game.mistake-detective': both('المس مكان الغلطة.', 'المسي مكان الغلطة.', 'Touch the spot that needs fixing.'),
  'game.mistake-detective.fix': { ar: 'لقيناها. نصلّحها.', en: 'We found it. Let\'s fix it.' },
  'game.mistake-detective.why': { ar: 'ليه حصلت؟', en: 'Why did it happen?' },
  'game.mistake-detective.done': { ar: 'المحقق صلّح كل الورق.', en: 'The detective fixed every page.' },
  'game.nearest-station': both('ودّي القطر لأقرب محطة.', 'ودّي القطر لأقرب محطة.', 'Take the train to the nearest station.'),
  'game.nearest-station.done': { ar: 'وصلنا كل المحطات القريبة.', en: 'We reached all the near stations.' },
  'game.story-bar': both('اسمع الحكاية وابني الشريط.', 'اسمعي الحكاية وابني الشريط.', 'Listen to the story and build the bar.'),
  'game.story-bar.op': { ar: 'نعمل إيه بالأرقام؟', en: 'What do we do with the numbers?' },
  'game.story-bar.done': { ar: 'كل الحكايات اتحلّت.', en: 'Every story is solved.' },
};

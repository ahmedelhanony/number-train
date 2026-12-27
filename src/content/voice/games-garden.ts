/** Spoken lines of the garden games. */
import type { VoiceLines } from './types';

const both = (m: string, f: string, en: string) => ({ ar: { m, f }, en });
export const gamesGarden: VoiceLines = {
  'game.plant-flowers': both('المس الأرض وازرع ورد.', 'المسي الأرض وازرعي ورد.', 'Touch the soil and plant flowers.'),
  'game.plant-flowers.done': { ar: 'الجنينة بقت مليانة ورد!', en: 'The garden is full of flowers!' },
  'game.fill-bed': both('زوّد ورد في الحوض.', 'زوّدي ورد في الحوض.', 'Add flowers to the bed.'),
  'game.fill-bed.done': { ar: 'الفراشات جت للأحواض!', en: 'The butterflies came to the beds!' },
  'game.butterfly-number': both('وَدّي الفراشة على الرقم الصح.', 'وَدّي الفراشة على الرقم الصح.', 'Send the butterfly to the right number.'),
  'game.butterfly-number.done': { ar: 'الفراشة زارت ورد كتير!', en: 'The butterfly visited many flowers!' },
  'game.number-path': both('مشّي فنّوك على البلاط.', 'مشّي فنّوك على البلاط.', 'Walk Fennok along the stones.'),
  'game.number-path.done': { ar: 'فنّوك وصل آخر الطريق!', en: 'Fennok reached the end of the path!' },
  'game.flower-basket': both('حط الورد في السلة.', 'حطي الورد في السلة.', 'Put the flowers in the basket.'),
  'game.flower-basket.done': { ar: 'السلة جاهزة، إيه الجمال ده!', en: 'The basket is ready. So pretty!' },
  'game.who-has-more': both('وصّل كل واحد بصاحبه وشوف مين أكتر.', 'وصّلي كل واحد بصاحبه وشوفي مين أكتر.', 'Match them up and see who has more.'),
  'game.who-has-more.done': { ar: 'عرفنا مين أكتر كل مرة!', en: 'We found who had more every time!' },
  'game.join-flowers': both('ضم الورد على بعضه.', 'ضمي الورد على بعضه.', 'Bring the flowers together.'),
  'game.join-flowers.done': { ar: 'الورد كله اتلمّ!', en: 'All the flowers are together!' },
  'game.birds-away': both('بص على العصافير وشوف حصل إيه.', 'بصي على العصافير وشوفي حصل إيه.', 'Look at the birds and see what happens.'),
  'game.birds-away.done': { ar: 'العش بقى فيه بيض كتير!', en: 'The nest has lots of eggs!' },
  'game.rabbit-carrot': both('ساعد الأرانب ياخدوا الجزر.', 'ساعدي الأرانب ياخدوا الجزر.', 'Help the rabbits with their carrots.'),
  'game.rabbit-carrot.done': { ar: 'الأرانب شبعت!', en: 'The rabbits are full!' },
  'game.bead-string': both('كمّل العقد.', 'كمّلي العقد.', 'Finish the string of beads.'),
  'game.bead-string.done': { ar: 'العقد خلص، شكله حلو!', en: 'The necklace is done. It looks nice!' },
  'game.quick-look': both('بص بسرعة وقول كام.', 'بصي بسرعة وقولي كام.', 'Take a quick look. How many?'),
  'game.quick-look.done': { ar: 'عينك زي عين العصفور!', en: 'You have sharp eyes, like a bird!' },
  'game.number-house': both('سكّن الكتاكيت في البيت.', 'سكّني الكتاكيت في البيت.', 'Help the chicks into their house.'),
  'game.number-house.done': { ar: 'البيت كله نوّر!', en: 'The whole house is lit up!' },
  'game.hundred-board': both('دوّر على الرقم في اللوحة.', 'دوّري على الرقم في اللوحة.', 'Find the number on the board.'),
  'game.hundred-board.done': { ar: 'لفّينا اللوحة كلها!', en: 'We went all around the board!' },
};

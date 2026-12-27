/** One sheet with every screen of the journey, from the pictures that lesson.play.mjs left in /tmp/lesson/shots. Owner: LESSON.
 *  node preview/journey.sheet.mjs <out.png> <variant> [lesson=a-3-3] */
import { createCanvas, loadImage } from '@napi-rs/canvas';
import { existsSync, readdirSync, writeFileSync } from 'node:fs';
const [out, variant = 'ar-arab', lesson = 'a-3-3'] = process.argv.slice(2), at = (screen) => `/tmp/lesson/shots/${screen}-${lesson}-${variant}`;
// [title, run, how the picture's file name starts]
const want = [['lesson', 'lesson', /^cover/], ['remember', 'lesson', /^lesson_/], ['together', 'lesson', /^together_\w+-\w+_L/], ['day one is done', 'lesson', /^together\./], ['practice', 'lesson', /^practice_choose/], ['practice, typed', 'lesson', /^practice_type/], ['solution', 'lesson', /^solution/], ['race', 'lesson', /^race/], ['apply', 'lesson', /^practice_word-problem/], ['exit', 'lesson', /^practice_(true-false|missing-number|match|balance|fix|estimate|hear)/], ['how did you solve it', 'lesson', /^how\./], ['result', 'lesson', /^lesson-result/], ['test', 'test', /^test_\w+-\w+_L/], ['test, result', 'test', /^test_(?!.*_L\d)/], ['review', 'review', /^review_\w+-\w+_L/]];
const w = 236, h = Math.round((w * 667) / 375), c = createCanvas(5 * (w + 4), Math.ceil(want.length / 5) * (h + 24)), g = c.getContext('2d'); g.fillStyle = '#23323d'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#fff'; g.font = '14px sans-serif';
for (const [i, [title, run, name]] of want.entries()) {
  const files = existsSync(at(run)) ? readdirSync(at(run)).filter((f) => name.test(f)) : [], file = title === 'test, result' ? files.at(-1) : files[0], x = (i % 5) * (w + 4), y = Math.floor(i / 5) * (h + 24);
  g.fillText(title, x + 4, y + 16); if (file) g.drawImage(await loadImage(`${at(run)}/${file}`), x, y + 21, w, h); else console.log('no picture of', title);
}
writeFileSync(out, c.toBuffer('image/png'));

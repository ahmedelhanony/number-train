import { describe, expect, it } from 'vitest';
import { countsOf, eqAnswerLine, eqLine, FACTS, isRecorded, NOUNS, NUMBERS, numLine, sayCount, sayEquation, sayNumber, sayOrdinal, solved, type NounId } from '../../src/speech';
import { countLine } from '../../src/speech/clips';
import { clipText } from '../../src/content/voice/text';
import { makeRng } from '../../src/engine/rng';

const { wagon, rider } = NOUNS;
const AR: Record<string, number> = {}, EN: Record<string, number> = {};
for (const l of 'صفر واحد اتنين تلاتة أربعة خمسة ستة سبعة تمانية تسعة عشرة حداشر اتناشر تلتاشر أربعتاشر خمستاشر ستاشر سبعتاشر تمنتاشر تسعتاشر عشرين'.split(' ').entries()) AR[l[1]] = l[0];
for (const l of 'تلات أربع خمس ست سبع تمن تسع عشر'.split(' ').entries()) AR[l[1]] = l[0] + 3;
for (const l of 'تلاتين أربعين خمسين ستين سبعين تمانين تسعين'.split(' ').entries()) AR[l[1]] = (l[0] + 3) * 10;
for (const l of 'مية متين تلتمية ربعمية خمسمية ستمية سبعمية تمنمية تسعمية'.split(' ').entries()) { AR[l[1]] = (l[0] + 1) * 100; AR[l[1].replace(/مية$/, 'ميت')] = (l[0] + 1) * 100; }
for (const l of 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' ').entries()) EN[l[1]] = l[0];
for (const l of 'thirty forty fifty sixty seventy eighty ninety'.split(' ').entries()) EN[l[1]] = (l[0] + 3) * 10;

/** a child's way back from words to the number, written without looking at sayNumber */
function readAr(s: string): number {
  let total = 0, group = 0;
  for (const [i, raw] of s.split(' ').entries()) {
    const joined = raw.startsWith('و') && !(raw in AR); const w = joined ? raw.slice(1) : raw;
    if (w in AR) { if (i > 0 && !joined) throw new Error(`no "و" before ${raw} in ${s}`); group += AR[w]!; }
    else if (w === 'ألف' || w === 'تلاف') { total += (group || 1) * 1e3; group = 0; }
    else if (w === 'ألفين') total += 2e3;
    else if (w === 'مليون' || w === 'مليار') { total += (group || 1) * (w === 'مليون' ? 1e6 : 1e9); group = 0; }
    else throw new Error(`${raw} in ${s}`);
  }
  return total + group;
}
function readEn(s: string): number {
  let total = 0, group = 0;
  for (const w of s.replace(/,/g, '').split(/[ -]/)) {
    if (w in EN) group += EN[w]!; else if (w === 'hundred') group *= 100;
    else { const k = { thousand: 1e3, million: 1e6, billion: 1e9 }[w]; if (!k) throw new Error(`${w} in ${s}`); total += group * k; group = 0; }
  }
  return total + group;
}

describe('numbers of the plan', () => {
  it.each([[13, 'تلتاشر'], [21, 'واحد وعشرين'], [345, 'تلتمية وخمسة وأربعين'], [2013, 'ألفين وتلتاشر'], [4307, 'أربع تلاف وتلتمية وسبعة'], [11000, 'حداشر ألف'], [105000, 'مية وخمس تلاف'], [300000, 'تلتميت ألف'], [2005000, 'اتنين مليون وخمس تلاف'], [0, 'صفر'], [1000000000, 'مليار'], [101000, 'مية وواحد ألف'], [607, 'ستمية وسبعة']])('%i in Arabic', (n, words) => expect(sayNumber(n, 'ar')).toBe(words));
  it.each([[13, 'thirteen'], [105, 'one hundred five'], [1305, 'one thousand, three hundred five'], [0, 'zero'], [42, 'forty-two'], [1050, 'one thousand, fifty'], [240, 'two hundred forty']])('%i in English', (n, words) => expect(sayNumber(n, 'en')).toBe(words));
  it('counts', () => {
    expect(sayCount(2, wagon)).toBe('عربيتين'); expect(sayCount(3, wagon)).toBe('تلات عربيات'); expect(sayCount(11, rider)).toBe('حداشر راكب');
    expect(sayCount(100, rider)).toBe('ميت راكب'); expect(sayCount(103, rider)).toBe('مية وتلات ركاب'); expect(sayCount(1, wagon)).toBe('عربية واحدة');
    expect(sayCount(20, wagon)).toBe('عشرين عربية'); expect(sayCount(300, rider)).toBe('تلتميت راكب'); expect(sayCount(200, NOUNS.pound)).toBe('متين جنيه');
    expect(sayCount(2, NOUNS.pound)).toBe('اتنين جنيه'); expect(sayCount(5, NOUNS.pound)).toBe('خمسة جنيه'); expect(sayCount(137, NOUNS.pound)).toBe('مية وسبعة وتلاتين جنيه');
    expect(countLine(3, 'butterfly').en).toBe('three butterflies'); expect(countLine(1, 'box').en).toBe('one box');
  });
  it('equations', () => {
    expect(sayEquation('72/3=24', 'ar')).toBe('اتنين وسبعين على تلاتة يساوي أربعة وعشرين');
    expect(sayEquation('3*4=12', 'en')).toBe('three times four equals twelve');
    expect(sayEquation('72/3=24', 'en')).toBe('seventy-two divided by three equals twenty-four');
    expect(sayEquation('25/4=6r1', 'en')).toBe('twenty-five divided by four equals six, remainder one');
    expect(sayEquation('17/5=3r2', 'ar')).toBe('سبعتاشر على خمسة يساوي تلاتة والباقي اتنين');
    expect(sayEquation('8+?=13', 'ar')).toBe('تمانية زائد كام يساوي تلتاشر');
    expect(sayEquation('7+5+3=15', 'en')).toBe('seven plus five plus three equals fifteen');
    for (const bad of ['8+', '8 + 5', 'x', '', '5=5']) expect(() => sayEquation(bad, 'ar')).toThrow();
    expect(solved(17, '/', 5)).toBe('17/5=3r2'); expect(() => solved(3, '-', 5)).toThrow(); expect(() => solved(3, '/', 0)).toThrow();
    expect(sayOrdinal(3, 'ar')).toBe('التالت'); expect(sayOrdinal(10, 'ar', true)).toBe('العاشرة'); expect(sayOrdinal(5, 'en')).toBe('fifth');
  });
});

describe('every number', () => {
  it('comes back from its words, up to 999 billion', () => {
    const rng = makeRng(7), seen = new Set<string>();
    const list = Array.from({ length: 12000 }, (_, i) => i).concat(Array.from({ length: 6000 }, () => Math.floor(rng() * 10 ** (4 + Math.floor(rng() * 9)))));
    for (const n of new Set(list)) {
      const ar = sayNumber(n, 'ar'), en = sayNumber(n, 'en');
      expect(readAr(ar)).toBe(n); expect(readEn(en)).toBe(n); expect(seen.has(ar)).toBe(false); seen.add(ar);
      expect(`${ar}${en}`).not.toMatch(/[0-9٠-٩۰-۹]|\band\b|\boh\b/);
    }
  });
  it('refuses what has no words', () => { for (const n of [-1, 1.5, 1e12, NaN]) expect(() => sayNumber(n, 'ar')).toThrow(); });
});

describe('counted nouns', () => {
  it('follow the Egyptian rule for every noun', () => {
    for (const [id, x] of Object.entries(NOUNS)) for (const n of [3, 7, 10, 11, 25, 60, 100, 104, 1000]) {
      const s = sayCount(n, x), r = n % 100, few = r >= 3 && r <= 10 && !('unit' in x);
      expect(s.endsWith(few ? x.many : x.one), `${id} ${n}: ${s}`).toBe(true); expect(/مية (?!و)/.test(s), s).toBe(false);
    }
  });
});

describe('recorded clips', () => {
  it('cover what questions may say, and every id gives the same words back', () => {
    expect(FACTS.filter(([, op]) => op === '+')).toHaveLength(121); expect(FACTS.filter(([, op]) => op === '/')).toHaveLength(156);
    for (const [a, op, b] of FACTS) for (const line of [eqLine(a, op, b), eqAnswerLine(a, op, b)]) {
      expect(isRecorded(line.clips[0]!)).toBe(true); expect(clipText(line.clips[0]!, 'ar')).toBe(line.ar); expect(clipText(line.clips[0]!, 'en')).toBe(line.en);
    }
    for (const n of NUMBERS) { const l = numLine(n); expect(isRecorded(l.clips[0]!)).toBe(true); expect(clipText(l.clips[0]!, 'ar')).toBe(l.ar); }
    for (const k of Object.keys(NOUNS) as NounId[]) for (const n of countsOf(k)) { const l = countLine(n, k); expect(clipText(l.clips[0]!, 'ar')).toBe(l.ar); expect(clipText(l.clips[0]!, 'en')).toBe(l.en); }
    expect(isRecorded('num-4307')).toBe(false);
  });
});

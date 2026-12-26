import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import ar from '../../src/content/lexicon/ar.json';
import en from '../../src/content/lexicon/en.json';
import { stages, stageTitle } from '../../src/content';
import { NAMES, NOUNS, sayCount, sayNumber } from '../../src/speech';
import { bare } from '../../src/speech/arabic';
import { sounds } from '../../src/speech/sounds';
import { read, speakable } from '../../src/speech/speakable';
import { verbForms } from '../../src/speech/verbs';

const plan = readFileSync(new URL('../../docs/spec/07-voice.md', import.meta.url), 'utf8');
const block = (title: string): string[][] => plan.split(title)[1]!.match(/```text\n([\s\S]*?)```/)![1]!.trim().split('\n').map((l) => l.split(' | '));
const { _: _a, ...groups } = ar; const rows = Object.values(groups).flatMap((g) => Object.entries(g as Record<string, string[]>));

describe('Arabic dictionary', () => {
  it('has the IPA of the plan for every row of its two tables', () => {
    const own = new Map(rows.map(([k, [, ipa]]) => [k, ipa])), form = new Map([['remainder', 'باقي'], ['3000', 'تلاف'], ['division', 'قسمة']]);
    for (const [what, word, ipa] of block('### القاموس العربي')) {
      if (form.has(what!)) { expect(own.has(form.get(what!)!)).toBe(true); continue; }
      const key = bare(word!); if (verbs.has(key)) { expect(verbs.get(key), key).toBe(ipa); continue; }
      expect(own.get(key) ?? own.get(`قطر`) , `${what} ${word}`).toBe(ipa);
    }
    for (const [word, ipa] of block('أسماء المحطات بنطق أهلها')) expect(own.get(word!), word).toBe(ipa);
  });
  it('spells every word fully, and the spelling says the same as the IPA', () => {
    for (const [key, [say, ipa]] of rows as [string, [string, string]][]) {
      if (bare(key).length === 1) continue;
      expect(sounds(say).replace(/^i(?=.)/, ''), `${key}: ${say}`).toBe(sounds.ofIpa(ipa).replace(/^i(?=.)/, ''));
      expect(say, key).not.toMatch(/[\u064B-\u0650](?: |$)/); expect(say, key).not.toMatch(/[ثذ]/);
    }
  });
});
const verbs = new Map((Object.entries(ar.verbs) as [string, string[]][]).map(([k, v]) => [k, v[1]!]));

describe('speakable, Arabic', () => {
  it('writes every number, counted noun and name with all its marks', () => {
    for (let n = 0; n <= 1000; n++) expect(read(sayNumber(n, 'ar'), 'ar').unknown, String(n)).toEqual([]);
    for (const n of [2005000, 11000, 300000, 987654321]) expect(read(sayNumber(n, 'ar'), 'ar').unknown).toEqual([]);
    for (const [id, noun] of Object.entries(NOUNS)) for (const n of [0, 1, 2, 3, 11, 100]) expect(read(sayCount(n, noun), 'ar').unknown, `${id} ${n}`).toEqual([]);
    for (const n of NAMES) expect(read(n.ar, 'ar').unknown, n.id).toEqual([]);
    for (const s of stages) if (s.world !== 'garden') expect(read(stageTitle(s, 'ar').place, 'ar').unknown, s.id).toEqual([]);
  });
  it.each([
    ['تلتمية وخمسة وأربعين.', 'تُلْتُمِيَّة وِخَمْسَة وِأَرْبِعِين.'],
    ['المحطة الجاية كفر الدوار، وبعدها دمنهور.', 'الْمَحَطَّة الْجَايَة كَفْر اِدَّوَّار، وِبَعْدَهَا دَمَنْهُور.'],
    ['يا رَغَد.', 'يَا رَغَد.'],
    ['القطر واقف في المحطة.', 'الْأَطْر وَاءِف فِي الْمَحَطَّة.'],
    ['ميت راكب في عشر عربيات.', 'مِيت رَاكِب فِي عَشَر عَرَبِيَّات.'],
    ['نقارن الرقم بالرقم التاني.', 'نِقَارِن الرَّقَم بِرَّقَم التَّانِي.'],
  ])('%s', (text, speak) => expect(speakable(text, 'ar').normalize('NFC')).toBe(speak.normalize('NFC')));
  it('asks when a word has two readings, and listens to one mark', () => {
    expect(read('عد الورد', 'ar').choose[0]).toMatchObject({ word: 'عد', must: true }); expect(speakable('عِد الورد', 'ar')).toBe('عِدّ الْوَرْد'); expect(speakable('عَدّ', 'ar')).toBe('عَدّ'); expect(speakable('خُد', 'ar')).toBe('خُد');
    expect(read('العد', 'ar').choose).toEqual([]); expect(read('زمخشري', 'ar').unknown).toEqual(['زمخشري']); expect(speakable('الضرب', 'ar').normalize('NFC')).toBe('الضَّرْب'.normalize('NFC'));
  });
  it('knows the forms of a verb', () => {
    const f = new Map(verbForms('نكمل', 'نِكَمِّل').map((x) => [x.key, x.say])), g = new Map(verbForms('نكتب', 'نِكْتِب').map((x) => [x.key, x.say])), h = new Map(verbForms('ناخد', 'نَاخُد').map((x) => [x.key, x.say]));
    expect(f.get('بنكمل')).toBe('بِنْكَمِّل'); expect(f.get('هيكملوا')).toBe('هَيْكَمِّلُوا'); expect(f.get('كملي')).toBe('كَمِّلِي'); expect(g.get('اكتبها')).toBe('اِكْتِبْهَا'); expect(g.get('بيكتبوا')).toBe('بِيِكْتِبُوا'); expect(h.get('ياخدوا')).toBe('يَاخْدُوا'); expect(h.get('هناخد')).toBe('هَنَاخُد');
  });
});

describe('speakable, English', () => {
  it('has the IPA of the plan for every row', () => { for (const [what, word, ipa] of block('### القاموس الإنجليزي')) { const r = (en.readings as unknown as Record<string, { ipa: string }[]>)[word!]; expect(r ? r.map((x) => x.ipa) : [(en.words as Record<string, string>)[word!]], what).toContain(ipa); } });
  it('knows every station of the map', () => { for (const s of stages) if (s.world !== 'garden') expect(en.stations, s.nameEn).toHaveProperty([stageTitle(s, 'en').place]); });
  it('marks the difficult words and picks the reading', () => {
    expect(speakable('Thirteen is not thirty.', 'en')).toBe('[Thirteen](/ˌθɜːrˈtiːn/) is not [thirty](/ˈθɜːrti/).');
    expect(speakable('Estimate first, then check your estimate.', 'en')).toBe('[Estimate](/ˈɛstɪmeɪt/) first, then check your [estimate](/ˈɛstɪmət/).');
    expect(speakable('We are at Kafr El Dawwar station.', 'en')).toContain('[Kafr El Dawwar](/kafr iddawˈwaːr/)');
  });
});

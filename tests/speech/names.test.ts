import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { matchName, nameByAr, nameClip, NAMES, TERMS } from '../../src/speech';
import { sounds } from '../../src/speech/sounds';

const plan = readFileSync(new URL('../../docs/spec/07-voice.md', import.meta.url), 'utf8');

describe('matchName', () => {
  it('passes the assertions of the plan', () => {
    expect(matchName('عمر')).toEqual(['عُمَر', 'عَمْر']); expect(matchName('رغد')).toEqual(['رَغَد']); expect(matchName('عبد الله')).toEqual(['عبدالله']);
    expect(matchName('فاطمه')).toEqual(['فاطمة']); expect(matchName('زمردة')).toEqual([]);
  });
  it('accepts marks, other spellings, English letters and long names', () => {
    expect(matchName('عُمر')).toEqual(['عُمَر']); expect(matchName('عَمر')).toEqual(['عَمْر']); expect(matchName('عمرو')).toEqual(['عَمْر']);
    for (const x of ['Youssef', 'yousef', 'YUSUF']) expect(matchName(x)).toEqual(['يوسف']);
    expect(matchName('Umar')).toEqual(['عُمَر']); expect(matchName('Abdel Rahman')).toEqual(['عبدالرحمن']); expect(matchName('عبد الرحمن')).toEqual(['عبدالرحمن']);
    expect(matchName('إسراء')).toEqual([]); expect(matchName('يوسف أحمد محمد')).toEqual(['يوسف']); expect(matchName('منة الله')).toEqual(['مِنّة']);
    expect(matchName('ليلي')).toEqual(['ليلى']); expect(matchName('جنا')).toEqual(['جَنَى']); expect(matchName('  ')).toEqual([]); expect(matchName('123')).toEqual([]); expect(matchName('Zumurruda')).toEqual([]);
  });
  it('finds every name by each of its spellings', () => {
    for (const n of NAMES) for (const s of [n.ar, n.say.replace(/ء$/, 'ق'), ...n.forms, ...(n.also ?? [])].slice(0, 1).concat(n.forms, n.also ?? [])) expect(matchName(s), `${n.id} ${s}`).toContain(n.ar);
  });
});

describe('library of names', () => {
  it('has the 120 names of the plan, in its spelling and order', () => {
    const row = (title: string) => plan.match(new RegExp(`${title}: ([^\\n]*)\\.`))![1]!.split('، ').map((s) => s.normalize('NFC'));
    expect(NAMES.map((n) => n.ar)).toEqual([...row('أسماء الأولاد'), ...row('أسماء البنات')]);
    expect(new Set(NAMES.map((n) => n.id)).size).toBe(120); expect(NAMES.filter((n) => n.boy)).toHaveLength(61);
  });
  it('has marks, IPA and 2 to 6 spellings that belong to one name only', () => {
    const owner = new Map<string, string>();
    for (const n of NAMES) {
      expect(sounds(n.say), n.id).toBe(sounds.ofIpa(n.ipa)); expect(n.forms.length, n.id).toBeGreaterThanOrEqual(2); expect(n.forms.length, n.id).toBeLessThanOrEqual(6);
      for (const f of n.forms) { expect(owner.get(f.toLowerCase()) ?? n.id, f).toBe(n.id); owner.set(f.toLowerCase(), n.id); }
      expect(nameByAr(n.ar)).toBe(n); expect(nameClip(n.id)).toBe(`name-${n.id}`);
    }
    expect(nameByAr('رَغَد')).toMatchObject({ say: 'رَغَد', ipa: 'ˈraɣad' });
  });
});

describe('terms', () => {
  it('hold every row of the plan and explain each term in short sentences', () => {
    const table = plan.split('### المصطلحات باللغتين')[1]!.match(/```text\n([\s\S]*?)```/)![1]!.trim().split('\n').map((l) => l.split(' | '));
    expect(table).toHaveLength(45);
    for (const [ar, en, fennok] of table) expect(Object.values(TERMS)).toContainEqual(expect.objectContaining({ ar, en, fennok }));
    for (const [id, t] of Object.entries(TERMS)) {
      expect(t.clips).toEqual({ word: `term-${id}`, explain: `term-${id}-explain` });
      expect(JSON.stringify(t), id).not.toMatch(/[0-9٠-٩]/); for (const s of t.explain.en.split(/[.?!]/)) expect(s.trim().split(/\s+/).length, `${id}: ${s}`).toBeLessThanOrEqual(12);
    }
  });
});

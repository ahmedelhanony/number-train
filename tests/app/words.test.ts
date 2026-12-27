import { describe, expect, it, vi } from 'vitest';
vi.mock('idb', () => import('./fake-disk'));
import { app as VOICE } from '../../src/content/voice/app';
import { app as WORDS } from '../../src/i18n/app';
import { t } from '../../src/i18n';
import { counted } from '../../src/app/words';
import { oldestFirst } from '../../src/app/offline';
import { practiceMaker, practiceSums } from '../../src/app/practice-run';
import { callLine, namesLike, readingsOf } from '../../src/profiles/names';
import { FILMS, videoId } from '../../src/ui/screens/watch';
import { opensAfter, secretIsOpen } from '../../src/ui/screens/secrets';
import { dateText } from '../../src/ui/screens/certificate-draw';
import { STAGE_IDS, type FreePractice, type SupportLevel } from '../../src/types';
import { secrets } from '../../src/content';
import { checkAnswer, factOf } from '../../src/engine';
import { child, profile } from './helpers';

const forms = (ar: string | { m: string; f: string }) => (typeof ar === 'string' ? [ar] : [ar.m, ar.f]);
const AR = { lang: 'ar', digits: 'arab', gender: 'm' } as const, EN = { lang: 'en', digits: 'latn', gender: 'm' } as const;
describe('words', () => {
  it('spoken lines: no digits, short English sentences, real boy and girl forms, no forbidden words', () => {
    for (const [id, v] of Object.entries(VOICE)) {
      expect(id).toMatch(/^app\./); for (const s of forms(v.ar)) { expect(s, id).not.toMatch(/[0-9٠-٩۰-۹]/); expect(s, id).not.toMatch(/اختبار|امتحان|غلط|شاطر/); }
      if (typeof v.ar !== 'string') expect(v.ar.m, id).not.toBe(v.ar.f);
      for (const s of v.en.split(/[.!?]/)) expect(s.trim().split(/\s+/).length, `${id}: ${s}`).toBeLessThanOrEqual(12);
      expect(v.en, id).not.toMatch(/\b(test|exam|wrong)\b/i);
    }
  });
  it('screen words: Arabic digits only, both languages, no forbidden words', () => {
    for (const [id, v] of Object.entries(WORDS)) {
      for (const s of forms(v.ar)) { expect(s, id).not.toMatch(/[۰-۹]/); expect(s, id).not.toMatch(/اختبار|امتحان|غلط/); }
      if (!/^app\.n\./.test(id)) { expect(v.en.length, id).toBeGreaterThan(0); expect(v.en, id).not.toMatch(/[٠-٩]/); } expect(v.en, id).not.toMatch(/\b(test|exam|wrong)\b/i);
      if (typeof v.ar !== 'string') expect(v.ar.m, id).not.toBe(v.ar.f);
    }
  });
  it('counts things the Egyptian way', () => { expect([0, 1, 2, 5, 11, 100].map((n) => counted(AR, 'ticket', n))).toEqual(['مفيش تذاكر', 'تذكرة', 'تذكرتين', '٥ تذاكر', '١١ تذكرة', '١٠٠ تذكرة']); expect([1, 4].map((n) => counted(EN, 'ticket', n))).toEqual(['1 ticket', '4 tickets']); expect(t({ ...AR, digits: 'latn' }, 'app.free.right', { n: 8, all: 10 })).toBe('8 من 10 صح من أول مرة'); });
  it('writes the date in the child’s language and digits', () => { const at = new Date(2027, 2, 5).getTime(); expect([dateText(at, AR), dateText(at, { ...AR, digits: 'latn' }), dateText(at, EN)]).toEqual(['٥ مارس ٢٠٢٧', '5 مارس 2027', 'March 5, 2027']); });
});
describe('calling a child', () => {
  it('by the library, by his own recording, or as a champ', () => {
    expect(readingsOf('عمر').map((n) => n.ar)).toEqual(['عُمَر', 'عَمْر']); expect(readingsOf('Yusuf Ahmed Ali')[0]!.id).toBe(readingsOf('يوسف')[0]!.id); expect(readingsOf('زمردة')).toEqual([]); expect(readingsOf('  ')).toEqual([]);
    expect(callLine(profile('c1', { name: 'يوسف', nameAudio: { kind: 'library', ref: readingsOf('يوسف')[0]!.id } })).clips[0]).toMatch(/^name-/); expect(callLine(profile('c1', { nameAudio: { kind: 'recorded', ref: 'name/c1' } })).clips).toEqual(['own-name-c1']);
    expect(callLine(profile('c1', { gender: 'f' }))).toMatchObject({ ar: 'يا بطلة', en: 'champ', clips: ['app.champ.f'] }); expect(namesLike('عب').length).toBeGreaterThan(1); expect(namesLike('').length).toBeGreaterThanOrEqual(120);
  });
});
describe('free practice questions', () => {
  const s = child('c1', { openStages: ['d-6'], passedStages: STAGE_IDS.slice(0, 33) }, { startStage: 'd-6' }), plan = (op: FreePractice['op'], numbers: FreePractice['numbers'], questions: 10 | 20 = 10): FreePractice => ({ op, numbers, questions, pinnedUntil: null });
  it('stay inside the choice, the weak facts first, no fact twice while others are left', () => {
    const seven = practiceSums({ ...s, cards: [{ id: 'mul:7x8', childId: 'c1', box: 1, dueAt: 0, lastAt: 5 }] }, plan('*', 7), 3); expect(seven).toHaveLength(10); expect(seven.every((x) => x.a === 7 || x.b === 7)).toBe(true); expect(seven.some((x) => x.a * x.b === 56)).toBe(true);
    expect(practiceSums(s, plan('+', 'to-10'), 1).every((x) => x.a + x.b <= 10)).toBe(true); expect(practiceSums(s, plan('-', 'to-20', 20), 2).every((x) => x.a > 10 && x.a <= 20)).toBe(true); expect(practiceSums(s, plan('/', 6), 2).every((x) => x.b === 6 && x.a % 6 === 0)).toBe(true);
    const keys = practiceSums(s, plan('+', 'to-20', 20), 4).map((x) => `${Math.min(x.a, x.b)}+${Math.max(x.a, x.b)}`); expect(new Set(keys).size).toBe(20);
    expect(practiceSums(s, plan('-', 'two-digit', 20), 5).every((x) => x.a > x.b && x.a < 100)).toBe(true); expect(practiceSums(s, plan('+', 'two-digit', 20), 6).every((x) => x.a + x.b < 100)).toBe(true);
  });
  it.each([plan('*', 7), plan('+', 'to-20'), plan('-', 'to-10'), plan('/', 9), plan('+', 'two-digit'), plan('column', 'two-digit', 20), plan('long-division', 'two-digit'), plan('count', 7), plan('count', 16)])('are real questions with a right answer at every level: %o', (p) => {
    for (const level of [2, 4, 6] as SupportLevel[]) { const { slots, make } = practiceMaker(s, p); expect(slots).toHaveLength(p.questions); for (let i = 0; i < p.questions; i++) { const q = make(level, []); expect(checkAnswer(q, q.answer).correct).toBe(true); if (typeof p.numbers === 'number' && p.op !== 'count') expect(factOf(q.cardId), q.cardId).not.toBeNull(); } }
  });
});
describe('helper videos, secrets, space', () => {
  it('reads the id out of any YouTube link and nothing else', () => { for (const l of ['https://www.youtube.com/watch?v=vxFTFUv0l8Y', 'https://youtu.be/vxFTFUv0l8Y?t=3', 'm.youtube.com/watch?app=x&v=vxFTFUv0l8Y&t=1', 'https://www.youtube-nocookie.com/embed/vxFTFUv0l8Y', 'https://youtube.com/shorts/vxFTFUv0l8Y']) expect(videoId(l), l).toBe('vxFTFUv0l8Y'); for (const l of ['', 'vxFTFUv0l8Y', 'https://evil.example/watch?v=vxFTFUv0l8Y', 'https://www.youtube.com/playlist?list=PLEaGEZnOHpUPgAhXALGs', 'javascript:youtu.be/vxFTFUv0l8Y']) expect(videoId(l), l).toBeNull(); });
  it('has the plan’s 71 videos, each at a real stage, none that forbids embedding', () => { expect(FILMS).toHaveLength(71); expect(new Set(FILMS.map((f) => f.id)).size).toBe(71); for (const f of FILMS) { expect(f.id).toMatch(/^[\w-]{11}$/); expect(f.stages.every((x) => STAGE_IDS.includes(x))).toBe(true); expect(['sgqlrqT4Qw4', 'x6opuEoOvl0', 'TkroAwtL9hY', 'tvYrPKg1Ieo', 'bOrsTZJNkqc', 'QXWeRmDbmZE', 'ZnBfQqcpcps', 'nnsvtxT8WMk', 'dpSWPb2LEI0']).not.toContain(f.id); } });
  it('opens each secret after its station', () => { expect(secrets.map((x) => opensAfter(x.after))).toEqual(['m-4', 'm-6', 'm-6', 'm-8', 'm-8', 'm-8', 'm-8', 'd-6']); expect(secretIsOpen(child('c1', { passedStages: ['m-4'] }), secrets[0]!.after)).toBe(true); expect(secretIsOpen(child('c1'), secrets[0]!.after)).toBe(false); });
  it('frees the stage watched longest ago, never one a child needs', () => { const k = { 'ar-arab/a-1': { at: 30, bytes: 1, whole: true }, 'ar-arab/a-2': { at: 10, bytes: 1, whole: true }, 'ar-arab/a-3': { at: 20, bytes: 1, whole: true } }; expect(oldestFirst(k, new Set(['ar-arab/a-2']))).toEqual(['ar-arab/a-3', 'ar-arab/a-1']); });
});

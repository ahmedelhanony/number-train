/** "محاكاة الأطفال": eight children are placed and play 60 days. */
import { mkdirSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { aswanOpen, factOf, groupOfFact, median, variantOf } from '../../src/engine';
import { stageNumber } from '../../src/types';
import { longestStuck, place, play, type Kid, type Result } from './sim';

const parent = (answer: number) => ({ by: 'parent' as const, answer });
const KIDS: Kid[] = [
  { who: '1: 4 years, not counting', age: 4, said: parent(1), known: 0, expect: 'g-1' },
  { who: '2: 4 years, counts to 10', age: 4, said: parent(2), known: 3, expect: 'g-4' },
  { who: '3: 6 years, adds with pictures', age: 6, said: parent(5), known: 9, expect: 'a-1' },
  { who: '4: 7 years, right but slow', age: 7, said: parent(7), known: 16, ms: { to10: 9000, add20: 9000, sub20: 9000 }, expect: 'a-1' },
  { who: '5: 8 years, slow taking away', age: 8, said: parent(7), known: 16, ms: { sub20: 8000 }, expect: 'a-4' },
  { who: '6: 9 years, English, no times', age: 9, said: parent(8), known: 21, lang: 'en', expect: 'm-1' },
  { who: '7: 10 years, no long division', age: 10, said: parent(11), known: 33, expect: 'd-5' },
  { who: '8: 11 years, self-registered', age: 11, said: { by: 'picture', answer: 6 }, known: 36, self: true, expect: 'd-7' },
];
let gapLine = '';
const results: Result[] = KIDS.map((k, i) => play(k, 100 + i));

describe('the eight children', () => {
  it.each(results)('$kid.who', ({ kid, start, state, days }) => {
    expect(start.profile.startStage).toBe(kid.expect);
    expect(days.length).toBe(60);
    for (const d of days) {
      expect(d.steps.length, `day ${d.day}`).toBeGreaterThan(1);
      expect(d.answers, `day ${d.day} ${d.steps}`).toBeGreaterThan(0);
      expect(d.reviewWeight, `day ${d.day}`).toBeLessThanOrEqual(d.limit);
    }
    expect(state.daysPlayed.length).toBe(60);
    expect(stageNumber(place(state) === 'aswan' ? 'd-7' : place(state))).toBeGreaterThanOrEqual(stageNumber(kid.expect));
  });
  it('nobody is stuck more than 3 days without the cure', () => {
    for (const r of results) expect(longestStuck(r), r.kid.who).toBeLessThanOrEqual(3);
  });
  it('the slow child: slow facts come back until fast, then skip tests take him to where he was', () => {
    const r = results[3]!;
    expect(r.start.placement).toMatchObject({ reason: 'slow', slowGroup: 'to10', frontier: 'a-8' });
    // asked again by the review or the race, both count as coming back
    const reviews = r.state.attempts.filter((a) => (a.mode === 'review' || a.mode === 'speed') && factOf(a.cardId) && groupOfFact(factOf(a.cardId)!) === 'to10');
    const slow = reviews.filter((a) => a.firstTapMs > 6000 && a.at < reviews[0]!.at + 10 * 86_400_000);
    expect(slow.length).toBeGreaterThan(5);
    for (const a of slow) expect(reviews.some((b) => b.cardId === a.cardId && b.at > a.at), a.cardId).toBe(true);
    expect(median(reviews.slice(-20).map((a) => a.firstTapMs))!).toBeLessThan(3000);
    for (const s of ['a-1', 'a-2', 'a-3', 'a-4', 'a-5', 'a-6', 'a-7']) expect(r.state.passedStages, s).toContain(s);
    expect(r.days.filter((d) => d.steps.some((s) => s.startsWith('practice:test:skip:'))).length).toBeGreaterThanOrEqual(3);
  });
  it('the English child is served in English with 123, the last child has the grand challenge open', () => {
    expect(variantOf(results[5]!.state.profile.lang, results[5]!.state.profile.digits)).toBe('en-latn');
    expect(aswanOpen(results[7]!.start)).toBe(true);
    expect(results[7]!.start.profile.registeredBy).toBe('child');
  });
  it('the gap child: knows everything to m-5 except a-11, found within three weeks', () => {
    const r = play({ who: 'gap', age: 9, said: parent(10), known: 26, gap: 'a-11', expect: 'm-6' }, 200, 30);
    expect(r.start.profile.startStage).toBe('m-6');
    expect(r.start.placement!.toCheck).toContain('a-11');
    const found = r.days.find((d) => d.steps.includes('practice:test:skip:a-11'));
    expect(found?.day).toBeLessThanOrEqual(21);
    expect([...r.state.returnStages, ...r.state.passedStages]).toContain('a-11');
    gapLine = `Gap child (knows to m-5 except a-11): start ${r.start.profile.startStage}, a-11 found on day ${found!.day}.`;
  });
  it('writes the table', () => {
    const lines = ['Eight children, 60 days each on a fake clock (tests/kids-sim).', '',
      'child                             start  reason    day60  lessons  stages passed  days  max review/limit  cures  max stuck'];
    for (const r of results) {
      const heavy = r.days.reduce((a, d) => (d.reviewWeight / d.limit > a.reviewWeight / a.limit ? d : a));
      lines.push([r.kid.who.padEnd(33), r.start.profile.startStage.padEnd(5), r.start.placement!.reason.padEnd(8), place(r.state).padEnd(5),
        String(r.state.doneLessons.length).padStart(7), String(r.state.passedStages.length - r.start.passedStages.length).padStart(13),
        String(r.days.length).padStart(4), `${heavy.reviewWeight}/${heavy.limit}`.padStart(16), String(r.days.filter((d) => d.steps.some((s) => s.includes('strengthen:'))).length).padStart(5),
        String(longestStuck(r)).padStart(9)].join('  '));
    }
    lines.push('', gapLine);
    mkdirSync('evidence/sim', { recursive: true });
    writeFileSync('evidence/sim/children.txt', lines.join('\n') + '\n');
  });
});

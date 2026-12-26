import { describe, expect, it } from 'vitest';
import { cardOf, cardStage, dayOf, dueCards, FACTS, GARDEN_CARD_IDS, lessonCardId, repeatWrong, reviewCard, seedCards, spreadPile, targetFor } from '../../src/engine';
import { placementResult } from '../../src/placement';
import type { Card } from '../../src/types';
import { attempt, child, DAY, now, s, speed } from './helpers';

const card = (id: string, o: Partial<Card> = {}): Card => ({ id, childId: 'child-1', box: 1, dueAt: now, lastAt: now - DAY, ...o });
const weight = (list: Card[]) => list.reduce((n, c) => n + (c.id.startsWith('lesson:d-5') ? 4 : 1), 0);

describe('card ids', () => {
  it('are 333 facts and 75 garden cards', () => {
    const count = (p: string) => FACTS.filter((f) => f.id.startsWith(p)).length;
    expect([count('add'), count('sub'), count('mul'), count('div'), FACTS.length, new Set(FACTS.map((f) => f.id)).size]).toEqual([55, 100, 78, 100, 333, 333]);
    expect(GARDEN_CARD_IDS.length).toBe(75);
    expect(new Set(GARDEN_CARD_IDS).size).toBe(75);
  });
  it('put the smaller number first where order does not matter', () => {
    expect([cardOf('+', 8, 5), cardOf('-', 13, 8), cardOf('*', 8, 7), cardOf('/', 56, 7)]).toEqual(['add:5+8', 'sub:13-8', 'mul:7x8', 'div:56/7']);
    expect([cardOf('+', 23, 5), cardOf('-', 30, 5), cardOf('*', 13, 2), cardOf('/', 57, 7)]).toEqual([null, null, null, null]);
    expect(cardStage('mul:7x8')).toBe('m-3');
  });
});
describe('the day', () => {
  it('gives at most 20 in the trains, a written card counting four, most overdue first', () => {
    const written = [1, 2, 3].map((i) => card(lessonCardId(`d-5-${i}`), { dueAt: now - 5 * DAY }));
    const facts = FACTS.slice(0, 30).map((f, i) => card(f.id, { dueAt: now - (i === 29 ? 3 : 0) * DAY }));
    const due = dueCards(child({}, { cards: [...facts, ...written] }), now, 'add-subtract');
    expect(weight(due)).toBe(20);
    expect(due.slice(0, 4).map((c) => c.id)).toEqual([...written.map((c) => c.id), FACTS[29]!.id]);
  });
  it('gives at most 6 in the garden and keeps worlds apart', () => {
    const cards = [...GARDEN_CARD_IDS.slice(0, 10).map((id) => card(id)), card('add:1+1')];
    expect(dueCards(child({}, { cards }), now, 'garden').length).toBe(6);
    expect(dueCards(child({}, { cards }), now, 'multiply').map((c) => c.id)).toEqual(['add:1+1']);
  });
  it('brings at most 4 new facts, also after some were met today', () => {
    const cards = FACTS.slice(0, 10).map((f) => card(f.id, { lastAt: 0 }));
    expect(dueCards(child({}, { cards }), now, 'add-subtract').length).toBe(4);
    const met = attempt({ cardId: FACTS[20]!.id, at: now - 1000 });
    expect(dueCards(child({}, { cards, attempts: [met] }), now, 'add-subtract').length).toBe(3);
  });
  it('spreads the pile of a missed week over the next days', () => {
    const cards = FACTS.slice(0, 70).map((f) => card(f.id, { dueAt: now - 6 * DAY }));
    const spread = spreadPile(cards, now, 'add-subtract');
    const perDay = new Map<number, number>();
    for (const c of spread) perDay.set(dayOf(Math.max(c.dueAt, now)), (perDay.get(dayOf(Math.max(c.dueAt, now))) ?? 0) + 1);
    expect([...perDay.values()]).toEqual([20, 20, 20, 10]);
    expect(spreadPile(spread, now, 'add-subtract')).toBe(spread);
  });
  it('is not broken by a clock that goes back', () => {
    const ahead = card('add:1+1', { lastAt: now + 90 * DAY, dueAt: now + 92 * DAY });
    const due = dueCards(child({}, { cards: [ahead] }), now, 'add-subtract');
    expect(due.length).toBe(1);
    const next = reviewCard(child({}, { cards: [ahead] }), attempt({ mode: 'review', cardId: 'add:1+1', at: now }), now)[0]!;
    expect(next.lastAt).toBe(now);
    expect(next.dueAt).toBe(now + 2 * DAY);
  });
});
describe('answers', () => {
  it('a wrong card comes back after 3 questions and again after 6', () => {
    const q = repeatWrong(['x', 'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k'], 0);
    expect(q.indexOf('x', 1)).toBe(4);
    expect(q.lastIndexOf('x')).toBe(11);
    expect(repeatWrong(q, 4)).toEqual(q);
    expect(repeatWrong(['x', 'a'], 0)).toEqual(['x', 'a', 'x', 'x']);
  });
  it('a card climbs once a day and falls at once', () => {
    let state = child({}, { cards: [card('add:5+8', { box: 3 })] });
    const answer = (correct: boolean, at: number) => { state = { ...state, cards: reviewCard(state, attempt({ mode: 'review', correct, at }), at) }; return state.cards[0]!.box; };
    expect(answer(true, now)).toBe(4);
    expect(answer(true, now + 1000)).toBe(4);
    expect(answer(false, now + 2000)).toBe(1);
    expect(answer(true, now + 3000)).toBe(1);
  });
  it('an unknown card id becomes the card of its lesson', () => {
    const cards = reviewCard(child(), attempt({ cardId: 'add:45+38', lessonId: 'a-6-2' }), now);
    expect(cards.map((c) => c.id)).toEqual(['lesson:a-6-2']);
  });
  it('has no speed goal when the race is off', () => {
    expect(targetFor(child(), 'add:5+8', 'a-3-3', now)).toBe(6000);
    expect(targetFor(child({ speedEnabled: false }), 'add:5+8', 'a-3-3', now)).toBeNull();
    const slowDays = Array.from({ length: 6 }, () => attempt({ firstTapMs: 9000, at: now - DAY }));
    expect(targetFor(child({}, { attempts: slowDays }), 'add:5+8', 'a-3-3', now)).toBe(7200);
  });
});
describe('cards after placement', () => {
  it('known facts start in box 3 over three weeks, slow ones in box 1', () => {
    const result = placementResult(s(16, 17, 9, 16, 18, 4), speed({ to10: 1800, add20: 2600, sub20: 8000 }));
    const cards = seedCards(result, [], 'child-1', now);
    const box = (id: string) => cards.find((c) => c.id === id)?.box;
    expect([box('add:5+8'), box('sub:13-8'), box('add:1+2')]).toEqual([3, 1, 3]);
    expect(Math.max(...cards.filter((c) => c.box === 3).map((c) => c.dueAt - now))).toBeLessThanOrEqual(21 * DAY);
    expect(cards.some((c) => c.id.startsWith('mul'))).toBe(false);
  });
});

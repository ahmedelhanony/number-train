/** Every assertion of "اختبارات المحرك" in docs/spec/13-order.md, word for word. */
import { describe, expect, it } from 'vitest';
import { checkAnswer, computeMetrics, currentTarget, formatEquation, formatNumber, helperTable, longDivision, moveCard, nextSupport, toDigits, variantOf } from '../../src/engine';
import { nextGate, placementResult, scoreGate, speedGroup } from '../../src/placement';
import { sayCount, sayEquation, sayNumber } from '../../src/speech';
import { box, fast, first19, now, ok, q, rider, s, slow5s, speed, wagon, withHint, wrong } from './helpers';

describe('the engine tests of the plan', () => {
  it('placement gates', () => {
    expect(scoreGate([true, true], "typed")).toBe("pass");
    expect(scoreGate([true, true], "pictures")).toBe("open");
    expect(scoreGate([true, true, true], "pictures")).toBe("pass");
    expect(scoreGate([true, false, true], "typed")).toBe("open");
    expect(scoreGate([true, false, true, true], "typed")).toBe("pass");
    expect(scoreGate([false, true, false], "typed")).toBe("fail");
  });
  it('placement search, s(lo, hi, asked, start, cap, step)', () => {
    expect(nextGate(s(0, 37, 0, 16, 18, 4))).toBe(16);
    expect(nextGate(s(16, 37, 2, 16, 18, 4))).toBe(20);
    expect(nextGate(s(16, 20, 5, 16, 18, 4))).toBe(18);
    expect(nextGate(s(16, 18, 7, 16, 18, 4))).toBe(17);
    expect(nextGate(s(16, 17, 9, 16, 18, 4))).toBeNull();
    expect(nextGate(s(0, 16, 2, 16, 18, 4))).toBe(12);
    expect(nextGate(s(0, 3, 4, 3, 12, 3))).toBe(1);
    expect(nextGate(s(3, 37, 13, 3, 12, 3))).toBeNull();   // under 6, over the cap
  });
  it('speed groups', () => {
    expect(speedGroup(9000)).toBe("slow");
    expect(speedGroup(4000)).toBe("middle");
    expect(speedGroup(2500)).toBe("fast");
    expect(speedGroup(null)).toBeNull();
  });
  it('placement result: correct but slow goes back to the right speed station', () => {
    expect(placementResult(s(16, 17, 9, 16, 18, 4), speed({ to10: 9000, add20: 9500, sub20: 11000 })))
      .toMatchObject({ startStage: "a-1", frontier: "a-8", reason: "slow", slowGroup: "to10" });
    expect(placementResult(s(16, 17, 9, 16, 18, 4), speed({ to10: 1800, add20: 2600, sub20: 8000 })))
      .toMatchObject({ startStage: "a-4", reason: "slow", slowGroup: "sub20" });
    expect(placementResult(s(16, 17, 9, 16, 18, 4), speed({ to10: 1800, add20: 2600, sub20: 4000 })))
      .toMatchObject({ startStage: "a-8", reason: "frontier", slowGroup: null });
    expect(placementResult(s(33, 34, 8, 31, 18, 4), speed({ to10: 1500, add20: 2000, sub20: 2500, key: 2000, mid: 7000, hard: 9000 })))
      .toMatchObject({ startStage: "m-3", frontier: "d-5", slowGroup: "mid" });
    expect(placementResult(s(3, 4, 8, 3, 12, 3), speed({})))
      .toMatchObject({ startStage: "g-4", reason: "frontier" });
  });
  it('names, language and digit style', () => {
    expect(variantOf("ar", "arab")).toBe("ar-arab");
    expect(variantOf("en", "arab")).toBe("en-latn"); // English always uses 123
    expect(toDigits("جدول ٧", "latn")).toBe("جدول 7");
    expect(formatNumber(7346820, "latn")).toBe("7,346,820");
    expect(formatNumber(7346820, "arab")).toBe("٧٬٣٤٦٬٨٢٠");
    expect(formatEquation(["8", "+", "5"], "arab")).toEqual({ dir: "rtl", tokens: ["٨", "+", "٥"] });
    expect(formatEquation(["8", "+", "5"], "latn")).toEqual({ dir: "ltr", tokens: ["8", "+", "5"] });
  });
  it('speech, Egyptian Arabic', () => {
    expect(sayNumber(13, "ar")).toBe("تلتاشر");
    expect(sayNumber(21, "ar")).toBe("واحد وعشرين");
    expect(sayNumber(345, "ar")).toBe("تلتمية وخمسة وأربعين");
    expect(sayNumber(2013, "ar")).toBe("ألفين وتلتاشر");
    expect(sayNumber(4307, "ar")).toBe("أربع تلاف وتلتمية وسبعة");
    expect(sayNumber(11000, "ar")).toBe("حداشر ألف");
    expect(sayNumber(105000, "ar")).toBe("مية وخمس تلاف");
    expect(sayNumber(300000, "ar")).toBe("تلتميت ألف");
    expect(sayNumber(2005000, "ar")).toBe("اتنين مليون وخمس تلاف");
    expect(sayCount(2, wagon)).toBe("عربيتين");
    expect(sayCount(3, wagon)).toBe("تلات عربيات");
    expect(sayCount(11, rider)).toBe("حداشر راكب");
    expect(sayCount(100, rider)).toBe("ميت راكب");
    expect(sayCount(103, rider)).toBe("مية وتلات ركاب");
    expect(sayEquation("72/3=24", "ar")).toBe("اتنين وسبعين على تلاتة يساوي أربعة وعشرين");
  });
  it('speech, English', () => {
    expect(sayNumber(13, "en")).toBe("thirteen");
    expect(sayNumber(105, "en")).toBe("one hundred five");
    expect(sayNumber(1305, "en")).toBe("one thousand, three hundred five");
    expect(sayEquation("3*4=12", "en")).toBe("three times four equals twelve");
    expect(sayEquation("72/3=24", "en")).toBe("seventy-two divided by three equals twenty-four");
  });
  it('answers and named mistakes', () => {
    expect(checkAnswer(q("8+5"), "١٣").correct).toBe(true);
    expect(checkAnswer(q("8+5"), "13").correct).toBe(true);
    expect(checkAnswer(q("368+257"), "515").errorType).toBe("forgot-carry");
    expect(checkAnswer(q("42-18"), "36").errorType).toBe("smaller-from-larger");
    expect(checkAnswer(q("10+3"), "31").errorType).toBe("reversed-digits");
    expect(checkAnswer(q("23*14"), "212").errorType).toBe("missing-parts");
    expect(checkAnswer(q("612/6"), "12").errorType).toBe("lost-zero");
  });
  it('support ladder', () => {
    expect(nextSupport(4, [ok, ok])).toBe(5);
    expect(nextSupport(4, [ok, wrong])).toBe(4);
    expect(nextSupport(6, [wrong, wrong])).toBe(5);
    expect(nextSupport(7, [ok, ok])).toBe(7);
  });
  it('personal target: slow child gets a near goal, never below the final time', () => {
    expect(currentTarget(3000, 9000)).toBe(7200);
    expect(currentTarget(3000, 3200)).toBe(3000);
    expect(currentTarget(3000, null)).toBe(6000);
  });
  it('review cards, target 3000 ms', () => {
    expect(moveCard(box(3), fast, 3000, now).box).toBe(4);     // due in 8 days
    expect(moveCard(box(3), slow5s, 3000, now).box).toBe(3);
    expect(moveCard(box(3), withHint, 3000, now).box).toBe(2);
    expect(moveCard(box(5), wrong, 3000, now).box).toBe(1);
    expect(moveCard(box(3), slow5s, null, now).box).toBe(4);   // no speed goal
  });
  it('long division, every round is one share-out in the picture', () => {
    expect(longDivision(72, 3)).toMatchObject({ quotient: 24, remainder: 0, rounds: [
      { partial: 7, digit: 2, product: 6, left: 1 }, { partial: 12, digit: 4, product: 12, left: 0 }] });
    expect(longDivision(612, 6)).toMatchObject({ quotient: 102, remainder: 0 });
    expect(longDivision(245, 7).rounds[0]).toEqual({ partial: 24, digit: 3, product: 21, left: 3 });
    expect(longDivision(795, 25)).toMatchObject({ quotient: 31, remainder: 20 });
    expect(longDivision(2564, 29)).toMatchObject({ quotient: 88, remainder: 12 });
    expect(helperTable(23)).toEqual([23, 46, 115, 230]);
  });
  it('metrics: nothing is shown before 20 answers', () => {
    expect(computeMetrics(first19, 900).thinkingMs).toBeNull();
  });
});

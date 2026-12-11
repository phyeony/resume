import { describe, expect, it } from 'vitest';
import { ALL_KEYS, DATASETS, QUESTIONS, SECTIONS, isCorrect, parseNumber } from './daa';

const card = DATASETS.find((d) => d.key === 'card')!.rows as [string, number, number, number, number][];
const q = (key: string) => QUESTIONS.find((x) => x.key === key)!;

describe('OA practice set', () => {
  it('uses each key once and only known sections and datasets', () => {
    expect(new Set(ALL_KEYS).size).toBe(ALL_KEYS.length);
    const sections = new Set(SECTIONS.map((s) => s.key));
    const data = new Set(DATASETS.map((d) => d.key));
    for (const x of QUESTIONS) {
      expect(sections).toContain(x.section);
      for (const d of x.data ?? []) expect(data).toContain(d);
      if (x.choices) expect(x.answer).toBeLessThan(x.choices.length);
      else expect(x.tol).toBeDefined();
    }
  });

  it('has answers that match the tables', () => {
    const [jan, , , apr, , jun] = card;
    expect(((jun[2] - jan[2]) / jan[2]) * 100).toBeCloseTo(q('t-growth').answer, 1);
    expect((jun[2] * 1e6) / (jun[1] * 1e3)).toBeCloseTo(q('t-per-account').answer, 6);
    const rates = card.map((r) => r[4] / r[1]);
    expect(card[rates.indexOf(Math.max(...rates))][0]).toBe(q('t-delinq').choices![q('t-delinq').answer]);
    expect(((apr[2] + card[4][2] + jun[2]) * 0.18)).toBeCloseTo(q('t-dining').answer, 1);
    const mom = card.slice(1).map((r, i) => r[2] / card[i][2] - 1);
    expect(card[1 + mom.indexOf(Math.max(...mom))][0]).toBe(q('t-mom').choices![q('t-mom').answer]);
    expect(2000 * 1.02 ** 3 - 2000).toBeCloseTo(q('m-interest').answer, 2);
    expect((0.9 * 100) / (0.9 * 100 + 0.05 * 9900) * 100).toBeCloseTo(q('s-bayes').answer, 1);
  });

  it('reads typed numbers', () => {
    expect(parseNumber('37.1%')).toBe(37.1);
    expect(parseNumber('$1,176')).toBe(1176);
    expect(parseNumber('−0.5')).toBe(-0.5);
    expect(parseNumber('0 pp')).toBe(0);
    expect(parseNumber('abc')).toBeNull();
  });

  it('checks answers within tolerance', () => {
    expect(isCorrect(q('t-growth'), '37.14')).toBe(true);
    expect(isCorrect(q('t-growth'), '27.1')).toBe(false);
    expect(isCorrect(q('t-mom'), '0')).toBe(true);
    expect(isCorrect(q('t-mom'), '3')).toBe(false);
  });
});

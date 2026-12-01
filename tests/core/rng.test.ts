import { describe, expect, it } from 'vitest';
import { int, makeStream, next, pick, weighted } from '../../src/core/rng';

describe('rng', () => {
  it('같은 시드 = 같은 수열', () => {
    const a = makeStream(42, 'x');
    const b = makeStream(42, 'x');
    for (let i = 0; i < 100; i++) expect(next(a)).toBe(next(b));
  });
  it('라벨이 다르면 다른 수열', () => {
    const a = makeStream(42, 'x');
    const b = makeStream(42, 'y');
    const sa = Array.from({ length: 5 }, () => next(a));
    const sb = Array.from({ length: 5 }, () => next(b));
    expect(sa).not.toEqual(sb);
  });
  it('[0,1) 범위와 대략 균등 분포', () => {
    const r = makeStream(1);
    const buckets = new Array(10).fill(0);
    for (let i = 0; i < 20000; i++) {
      const v = next(r);
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
      buckets[Math.floor(v * 10)]++;
    }
    for (const c of buckets) expect(c).toBeGreaterThan(1700);
  });
  it('int / pick / weighted', () => {
    const r = makeStream(9);
    for (let i = 0; i < 1000; i++) {
      const v = int(r, 3);
      expect([0, 1, 2]).toContain(v);
    }
    expect(['a']).toContain(pick(r, ['a']));
    let heavy = 0;
    for (let i = 0; i < 1000; i++) if (weighted(r, ['a', 'b'], (x) => (x === 'a' ? 9 : 1)) === 'a') heavy++;
    expect(heavy).toBeGreaterThan(850);
  });
});

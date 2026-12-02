import { describe, expect, it } from 'vitest';
import { createGame, legalActions, newRun, stateHash, step, type Game, type RunState } from '../src/core/index';
import { baseContent } from '../src/content/base';
import { makeAgency } from '../src/systems/agency';
import { ALL_SYSTEMS } from '../src/systems/index';

const plain: Game = createGame(baseContent, [makeAgency()]);
const withSys: Game = createGame(baseContent, ALL_SYSTEMS);
const play = (g: Game, s: RunState): RunState => {
  while (s.phase === 'prep') {
    const acts = legalActions(g, s);
    step(g, s, acts.find((a) => a.type === 'fight') ?? acts[0]!);
  }
  return s;
};
const holdCount = (a: object): number => {
  const h = (a as { hold?: unknown }).hold;
  const m = typeof h === 'number' ? h & 7 : 0;
  return (m & 1) + ((m >> 1) & 1) + ((m >> 2) & 1);
};

describe('mode.hard', () => {
  it('flag off 면 미등록과 결과 해시 동일', () => {
    for (let seed = 1; seed <= 8; seed++) {
      const f = { base: true, 'sys.agency': true };
      expect(stateHash(play(withSys, newRun(withSys, seed, f)))).toBe(stateHash(play(plain, newRun(plain, seed, f))));
    }
  });
  it('홀드는 합법이 아니다 (무홀드 스핀만)', () => {
    const off = newRun(withSys, 5, { base: true, 'sys.agency': true });
    const on = newRun(withSys, 5, { base: true, 'sys.agency': true, 'mode.hard': true });
    for (const s of [off, on]) step(withSys, s, { type: 'spin' });
    expect(legalActions(withSys, off).some((a) => holdCount(a) >= 2)).toBe(true);
    const acts = legalActions(withSys, on);
    expect(acts.some((a) => a.type === 'spin')).toBe(true);
    expect(acts.some((a) => holdCount(a) >= 1)).toBe(false);
  });
});

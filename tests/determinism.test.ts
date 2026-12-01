// 절대조건: 같은 시드 = 같은 결과(해시 일치)
import { describe, expect, it } from 'vitest';
import { cloneForRollout, createGame, legalActions, newRun, stateHash, step, type Game, type RunState } from '../src/core/index';
import { baseContent } from '../src/content/base';

const game: Game = createGame(baseContent);

function playFirst(g: Game, s: RunState): RunState {
  while (s.phase === 'prep') step(g, s, legalActions(g, s)[0]!);
  return s;
}

describe('determinism', () => {
  it('같은 시드 = 같은 해시 (30 시드)', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const a = playFirst(game, newRun(game, seed));
      const b = playFirst(game, newRun(game, seed));
      expect(stateHash(a)).toBe(stateHash(b));
    }
  });

  it('다른 시드는 (대부분) 다른 결과', () => {
    const hashes = new Set<string>();
    for (let seed = 1; seed <= 20; seed++) hashes.add(stateHash(playFirst(game, newRun(game, seed))));
    expect(hashes.size).toBeGreaterThan(15);
  });

  it('롤아웃 복제는 원본을 바꾸지 않고, 같은 롤아웃 시드면 같은 결과', () => {
    const s = newRun(game, 11);
    step(game, s, { type: 'spin' });
    step(game, s, { type: 'fight' });
    const before = stateHash(s);
    const r1 = playFirst(game, cloneForRollout(s, 99));
    const r2 = playFirst(game, cloneForRollout(s, 99));
    expect(stateHash(s)).toBe(before);
    expect(stateHash(r1)).toBe(stateHash(r2));
  });

  it('롤아웃은 실제 미래와 다른 시드를 쓴다 (미래 엿보기 방지)', () => {
    const s = newRun(game, 12);
    const real = playFirst(game, structuredClone(s));
    const ro = playFirst(game, cloneForRollout(s, 12345));
    expect(stateHash(ro)).not.toBe(stateHash(real));
  });
});

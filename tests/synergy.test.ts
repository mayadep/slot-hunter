import { describe, expect, it } from 'vitest';
import { beginWave, createGame, legalActions, newRun, stateHash, step, type Game, type RunState } from '../src/core/index';
import { baseContent } from '../src/content/base';
import { ALL_SYSTEMS } from '../src/systems/index';
import { SYNERGY_FLAG } from '../src/systems/synergy';

const plain: Game = createGame(baseContent);
const withSys: Game = createGame(baseContent, ALL_SYSTEMS);

function play(g: Game, s: RunState): RunState {
  while (s.phase === 'prep') step(g, s, legalActions(g, s)[0]!);
  return s;
}

describe('sys.synergy', () => {
  it('flag off 면 시스템 미등록과 결과 해시가 동일 (20 시드)', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const a = play(plain, newRun(plain, seed, { base: true }));
      const b = play(withSys, newRun(withSys, seed, { base: true }));
      expect(stateHash(b)).toBe(stateHash(a));
    }
  });

  it('flag on 은 결정론적', () => {
    for (let seed = 1; seed <= 10; seed++) {
      const f = { base: true, [SYNERGY_FLAG]: true };
      expect(stateHash(play(withSys, newRun(withSys, seed, f)))).toBe(stateHash(play(withSys, newRun(withSys, seed, f))));
    }
  });

  it('같은 줄 엘프 2기 궁수는 관통, 방패병은 시너지로 바뀌지 않는다', () => {
    const s = newRun(withSys, 1, { base: true, [SYNERGY_FLAG]: true });
    s.board[0] = { unit: 'archer', level: 1 };
    s.board[1] = { unit: 'archer', level: 1 };
    s.board[3] = { unit: 'shield', level: 1 };
    s.board[4] = { unit: 'blade', level: 1 };
    s.board[8] = { unit: 'shield', level: 1 };
    const b = beginWave(withSys, s);
    const at = (c: number) => b.units.find((u) => u.cell === c)!;
    expect(at(0).fx.pierce).toBe(1);
    expect(at(1).fx.pierce).toBe(1);
    expect(at(3).fx.stunEvery).toBeUndefined();
    expect(at(8).fx.stunEvery).toBeUndefined();
  });
});

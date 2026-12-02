import { describe, expect, it } from 'vitest';
import { beginWave, createGame, legalActions, newRun, stateHash, step, type Game, type RunState } from '../src/core/index';
import { baseContent } from '../src/content/base';
import { ALL_SYSTEMS } from '../src/systems/index';
import { EVOLUTION_FLAG } from '../src/systems/evolution';

const plain: Game = createGame(baseContent);
const withSys: Game = createGame(baseContent, ALL_SYSTEMS);
const play = (g: Game, s: RunState): RunState => {
  while (s.phase === 'prep') step(g, s, legalActions(g, s)[0]!);
  return s;
};

describe('sys.evolution', () => {
  it('flag off 면 시스템 미등록과 해시 동일', () => {
    for (let seed = 1; seed <= 10; seed++) {
      expect(stateHash(play(withSys, newRun(withSys, seed, { base: true })))).toBe(stateHash(play(plain, newRun(plain, seed, { base: true }))));
    }
  });
  it('Lv4 칸만 전직 가능, 선택한 분기 fx 가 전투에 반영', () => {
    const s = newRun(withSys, 1, { base: true, [EVOLUTION_FLAG]: true });
    s.board[0] = { unit: 'archer', level: 2 };
    s.board[3] = { unit: 'shield', level: 4 };
    const acts = legalActions(withSys, s).filter((a) => a.type === 'evolve');
    expect(acts.map((a) => (a as unknown as { cell: number }).cell)).toEqual([3, 3]);
    step(withSys, s, { type: 'evolve', cell: 3, branch: 'bastion' });
    expect(legalActions(withSys, s).some((a) => a.type === 'evolve')).toBe(false);
    const b = beginWave(withSys, s);
    expect(b.units.find((u) => u.cell === 3)!.fx).toMatchObject({ stunEvery: 2, cdAdd: 12 });
  });
});

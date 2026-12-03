import { describe, expect, it } from 'vitest';
import { beginWave, cloneState, createGame, legalActions, newRun, stateHash, step, type Game, type RunState } from '../src/core/index';
import { baseContent } from '../src/content/base';
import { makeAgency } from '../src/systems/agency';
import { ALL_SYSTEMS } from '../src/systems/index';

const plain: Game = createGame(baseContent, [makeAgency()]);
const withSys: Game = createGame(baseContent, ALL_SYSTEMS);

function play(g: Game, s: RunState): RunState {
  while (s.phase === 'prep') step(g, s, legalActions(g, s)[0]!);
  return s;
}

describe('sys.meta', () => {
  it('flag off 면 미등록과 결과 해시 동일', () => {
    for (let seed = 1; seed <= 10; seed++) {
      const f = { base: true, 'sys.agency': true };
      expect(stateHash(play(withSys, newRun(withSys, seed, f)))).toBe(stateHash(play(plain, newRun(plain, seed, f))));
    }
  });
  it('해금 단계별 서약 선택지 (0단계는 없음)', () => {
    const n = (lv: Record<string, boolean>) =>
      legalActions(withSys, newRun(withSys, 1, { base: true, 'sys.agency': true, 'sys.meta': true, ...lv })).filter((a) => a.type === 'vow').length;
    expect(n({})).toBe(0);
    expect(n({ 'meta.1': true })).toBe(1);
    expect(n({ 'meta.2': true })).toBe(2);
  });
  it('수호 서약은 아이템이 준 더 짧은 기절 주기를 덮어쓰지 않는다', () => {
    const s = newRun(withSys, 5, { base: true, 'sys.agency': true, 'sys.items': true, 'sys.meta': true, 'meta.2': true });
    s.board[2] = { unit: 'shield', level: 1 };
    step(withSys, s, { type: 'vow', vow: 'guard_vow' });
    const guard = (): Record<string, number> | undefined => beginWave(withSys, cloneState(s)).units.find((u) => u.cell === 2)?.fx;
    expect(guard()).toEqual({ stunEvery: 3, cdAdd: 8 });
    (s.sys.items as { owned: string[] }).owned = ['bulwark'];
    expect(guard()).toEqual({ stunEvery: 2, cdAdd: 8 });
  });
  it('서약은 1회만, 결정론적', () => {
    const f = { base: true, 'sys.agency': true, 'sys.meta': true, 'meta.2': true };
    const s = newRun(withSys, 5, f);
    step(withSys, s, { type: 'vow', vow: 'guard_vow' });
    expect(legalActions(withSys, s).some((a) => a.type === 'vow')).toBe(false);
    expect(stateHash(play(withSys, newRun(withSys, 5, f)))).toBe(stateHash(play(withSys, newRun(withSys, 5, f))));
  });
});

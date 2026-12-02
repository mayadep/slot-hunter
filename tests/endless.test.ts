import { describe, expect, it } from 'vitest';
import { createGame, legalActions, newRun, spinLimit, stateHash, step, type Game, type RunState } from '../src/core/index';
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

describe('mode.endless', () => {
  it('flag off 면 미등록과 결과 해시 동일', () => {
    for (let seed = 1; seed <= 8; seed++) {
      const f = { base: true, 'sys.agency': true };
      expect(stateHash(play(withSys, newRun(withSys, seed, f)))).toBe(stateHash(play(plain, newRun(plain, seed, f))));
    }
  });
  it('최종 웨이브 이후 스핀 한도가 줄어든다 (하한 1)', () => {
    const f = { base: true, 'sys.agency': true, 'mode.endless': true };
    const base = spinLimit(withSys, newRun(withSys, 3, f));
    const s = newRun(withSys, 3, f);
    s.wave = baseContent.rules.acts * baseContent.rules.wavesPerAct;
    expect(spinLimit(withSys, s)).toBe(base);
    s.wave += 30;
    expect(spinLimit(withSys, s)).toBe(Math.max(1, base - 10));
  });
  it('엔드리스는 결국 종료되고 결정론적', () => {
    const f = { base: true, 'sys.agency': true, 'mode.endless': true };
    const a = play(withSys, newRun(withSys, 4, f));
    expect(a.phase).not.toBe('prep');
    expect(stateHash(a)).toBe(stateHash(play(withSys, newRun(withSys, 4, f))));
  });
});

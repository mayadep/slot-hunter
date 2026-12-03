import { describe, expect, it } from 'vitest';
import { createGame, findLines, legalActions, newRun, stateHash, step, type Game, type RunState } from '../src/core/index';
import { baseContent } from '../src/content/base';
import { ITEMS } from '../src/content/items';
import { contentStats } from '../src/sim/setup';
import { makeAgency } from '../src/systems/agency';
import { ALL_SYSTEMS } from '../src/systems/index';
import { ITEMS_FLAG, type ItemsState } from '../src/systems/items';

const plain: Game = createGame(baseContent, [makeAgency()]);
const withSys: Game = createGame(baseContent, ALL_SYSTEMS);
const flags = { base: true, 'sys.agency': true, [ITEMS_FLAG]: true };

function play(g: Game, s: RunState): RunState {
  while (s.phase === 'prep') step(g, s, legalActions(g, s)[0]!);
  return s;
}

describe('sys.items', () => {
  it('flag off 면 미등록과 결과 해시 동일', () => {
    for (let seed = 1; seed <= 10; seed++) {
      const f = { base: true, 'sys.agency': true };
      expect(stateHash(play(withSys, newRun(withSys, seed, f)))).toBe(stateHash(play(plain, newRun(plain, seed, f))));
    }
  });

  it('복잡도 예산 판정용 콘텐츠 규모는 켜진 아이템 수를 센다', () => {
    expect(contentStats(flags).items).toBe(ITEMS.length);
    expect(contentStats({ base: true }).items).toBe(0);
  });

  it('flag on 은 결정론적', () => {
    for (let seed = 1; seed <= 10; seed++) {
      expect(stateHash(play(withSys, newRun(withSys, seed, flags)))).toBe(stateHash(play(withSys, newRun(withSys, seed, flags))));
    }
  });

  it('와일드 칸은 라인 판정에서 어떤 유닛으로도 취급', () => {
    const none = ['archer', 'blank', 'blade', 'blank', 'blank', 'blank', 'blank', 'blank', 'archer'];
    expect(findLines(baseContent, none).length).toBe(0);
    const diag = ['archer', 'blank', 'blank', 'blank', 'blank', 'blank', 'blank', 'blank', 'archer'];
    expect(findLines(baseContent, diag).length).toBe(0);
    expect(findLines(baseContent, diag, [4]).map((l) => l.kind)).toEqual(['diag']);
  });

  it('구매: 코인 차감, 슬롯/코인 제한, 진열에서 제거', () => {
    const s = newRun(withSys, 3, flags);
    (s.sys.items as ItemsState).coins = 3;
    step(withSys, s, { type: 'spin' });
    const buys = legalActions(withSys, s).filter((a) => a.type === 'buy');
    expect(buys.length).toBe(3);
    step(withSys, s, buys[0]!);
    const it = s.sys.items as ItemsState;
    expect(it.coins).toBe(0);
    expect(it.owned.length).toBe(1);
    expect(legalActions(withSys, s).some((a) => a.type === 'buy')).toBe(false);
  });

  it('교환: 슬롯이 차면 정수를 써서 보유 아이템을 진열품으로 갈아끼운다', () => {
    const s = newRun(withSys, 3, flags);
    const it = s.sys.items as ItemsState;
    it.coins = 3;
    step(withSys, s, { type: 'spin' });
    step(withSys, s, legalActions(withSys, s).find((a) => a.type === 'buy')!);
    s.essence = 5;
    expect(legalActions(withSys, s).some((a) => a.type === 'exchange')).toBe(false);
    s.essence = 6;
    const old = it.owned[0];
    const swaps = legalActions(withSys, s).filter((a) => a.type === 'exchange');
    expect(swaps.length).toBe(it.shop.length);
    step(withSys, s, swaps[0]!);
    expect(s.essence).toBe(0);
    expect(it.owned.length).toBe(1);
    expect(it.owned[0]).not.toBe(old);
  });
});

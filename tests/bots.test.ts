import { describe, expect, it } from 'vitest';
import { createGame, legalActions, makeStream, newRun, next, step, type GameSystem } from '../src/core/index';
import { baseContent } from '../src/content/base';
import { botByName } from '../src/bots/index';
import type { BotContext } from '../src/bots/types';
import { runOne } from '../src/sim/runner';

// 테스트 전용 시스템: 웨이브당 추가 스핀 2회 (선택지 생성)
const extraSpins: GameSystem = {
  id: 'test-extra',
  flag: 'test.extra',
  legalActions(_db, s, actions) {
    if (s.spinsUsed >= 1 && s.spinsUsed < 3) return [...actions, { type: 'spin' }];
    return actions;
  },
};
const game = createGame(baseContent, [extraSpins]);
const flags = { base: true, 'test.extra': true };

const ctxOf = (seed: number): BotContext => {
  const r = makeStream(seed, 'bot');
  return { rand: () => next(r), decisions: [] };
};

describe('bots', () => {
  it('세 봇 모두 합법 행동만 고른다', () => {
    for (const name of ['random', 'greedy', 'optimal']) {
      const bot = botByName(name, { rollouts: 2, depth: 1 });
      const s = newRun(game, 3, flags);
      const ctx = ctxOf(1);
      for (let i = 0; i < 12 && s.phase === 'prep'; i++) {
        const a = bot.choose(game, s, ctx);
        const keys = legalActions(game, s).map((x) => x.type);
        expect(keys).toContain(a.type);
        step(game, s, a);
      }
    }
  });

  it('optimal 은 선택지 2개 이상일 때 decision 샘플을 남긴다', () => {
    const bot = botByName('optimal', { rollouts: 2, depth: 1 });
    const s = newRun(game, 4, flags);
    const ctx = ctxOf(2);
    step(game, s, bot.choose(game, s, ctx)); // 첫 스핀 (선택지 1개 → 샘플 없음)
    expect(ctx.decisions.length).toBe(0);
    step(game, s, bot.choose(game, s, ctx));
    expect(ctx.decisions.length).toBe(1);
    expect(ctx.decisions[0]?.n).toBe(2);
    expect(ctx.decisions[0]?.spread).toBeGreaterThanOrEqual(0);
  });

  it('봇 런은 같은 시드면 같은 결과 (봇 난수 포함 결정론)', () => {
    for (const name of ['random', 'greedy', 'optimal']) {
      const a = runOne(game, { bot: name, seed: 77, flags, botParams: { rollouts: 2, depth: 1 } });
      const b = runOne(game, { bot: name, seed: 77, flags, botParams: { rollouts: 2, depth: 1 } });
      expect(a.hash).toBe(b.hash);
      expect(a.crashed).toBe(false);
    }
  });
});

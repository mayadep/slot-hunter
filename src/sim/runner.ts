// 단일 런 실행 (워커/메인 공용)
import { hash32, makeStream, next, newRun, step, totalWaves, type Game } from '../core/index';
import { botByName } from '../bots/index';
import type { BotContext } from '../bots/types';
import { makeRecord, type RunRecord } from './record';

export interface RunSpec {
  bot: string;
  seed: number;
  flags: Record<string, boolean>;
  botParams?: Record<string, number>;
}

/** 고정 시드 세트: baseSeed 와 런 번호로 런 시드를 만든다 (반복 간 공정 비교) */
export function runSeed(baseSeed: number, i: number): number {
  return hash32(baseSeed >>> 0, i + 1);
}

const MAX_ACTIONS = 100000;

export function runOne(game: Game, spec: RunSpec): RunRecord {
  const bot = botByName(spec.bot, spec.botParams);
  const botRng = makeStream(spec.seed, `bot:${spec.bot}`);
  const ctx: BotContext = { rand: () => next(botRng), decisions: [] };
  const t0 = performance.now();
  const s = newRun(game, spec.seed, spec.flags);
  let error: string | undefined;
  try {
    let n = 0;
    while (s.phase === 'prep') {
      if (n++ > MAX_ACTIONS) throw new Error('action limit exceeded (infinite decision loop)');
      step(game, s, bot.choose(game, s, ctx));
    }
  } catch (e) {
    error = e instanceof Error ? `${e.message}\n${e.stack ?? ''}`.slice(0, 2000) : String(e);
  }
  const ms = performance.now() - t0;
  return makeRecord(spec.bot, spec.seed, s, totalWaves(game.db), ctx.decisions, ms, error);
}

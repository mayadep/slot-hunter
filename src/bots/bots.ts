// 봇 3종: random / greedy / optimal (몬테카를로 롤아웃).
import { actionKey, cloneForRollout, legalActions, observe, step, type Action, type Game, type RunState } from '../core/index';
import { boardPower, stateValue } from './heuristic';
import type { Bot, BotContext } from './types';

const seedFrom = (ctx: BotContext): number => Math.floor(ctx.rand() * 0x7fffffff);

/** 모든 결정을 무작위 */
export const randomBot: Bot = {
  name: 'random',
  choose(game, state, ctx) {
    const acts = legalActions(game, state);
    if (acts.length === 0) throw new Error('no legal actions');
    return acts[Math.floor(ctx.rand() * acts.length)] as Action;
  },
};

export interface GreedyOptions {
  samples: number; // 즉시 결과 표본 수 (스핀 결과는 랜덤이므로 기대값)
}

/** 즉시 평가값(행동 직후 진형 점수)이 가장 높은 선택 */
export function makeGreedy(opts: GreedyOptions = { samples: 3 }): Bot {
  return {
    name: 'greedy',
    choose(game, state, ctx) {
      return greedyChoose(game, state, ctx, opts.samples);
    },
  };
}

function immediateScore(game: Game, s: RunState, a: Action): number {
  // 전투 시작은 현재 진형 그대로 싸우는 것 → 현재 진형 점수
  if (a.type !== 'fight') step(game, s, a);
  return boardPower(game, observe(game, s));
}

function greedyChoose(game: Game, state: RunState, ctx: BotContext, samples: number): Action {
  const acts = legalActions(game, state);
  if (acts.length === 0) throw new Error('no legal actions');
  if (acts.length === 1) return acts[0] as Action;
  let best = acts[0] as Action;
  let bestScore = -Infinity;
  for (const a of acts) {
    let total = 0;
    const n = a.type === 'fight' ? 1 : samples;
    for (let k = 0; k < n; k++) total += immediateScore(game, cloneForRollout(state, seedFrom(ctx)), a);
    const score = total / n;
    if (score > bestScore) {
      bestScore = score;
      best = a;
    }
  }
  return best;
}

export interface OptimalOptions {
  rollouts: number; // 선택지당 K
  depthWaves: number; // 롤아웃 깊이 D (웨이브 수). Infinity 면 런 끝까지
  rolloutSamples: number; // 롤아웃 정책(greedy)의 표본 수
}

export const DEFAULT_OPTIMAL: OptimalOptions = { rollouts: 8, depthWaves: 3, rolloutSamples: 1 };

/** 몬테카를로 롤아웃: 선택지별 K회 (greedy 정책으로 D웨이브) 굴려 평균 가치 최대 선택 */
export function makeOptimal(opts: OptimalOptions = DEFAULT_OPTIMAL): Bot {
  return {
    name: 'optimal',
    choose(game, state, ctx) {
      const acts = legalActions(game, state);
      if (acts.length === 0) throw new Error('no legal actions');
      if (acts.length === 1) return acts[0] as Action;
      const values: number[] = [];
      for (const a of acts) {
        let total = 0;
        for (let k = 0; k < opts.rollouts; k++) {
          const sim = cloneForRollout(state, seedFrom(ctx));
          step(game, sim, a);
          total += rollout(game, sim, state.wave + opts.depthWaves, ctx, opts.rolloutSamples);
        }
        values.push(total / opts.rollouts);
      }
      let bi = 0;
      for (let i = 1; i < values.length; i++) if ((values[i] ?? 0) > (values[bi] ?? 0)) bi = i;
      const best = acts[bi] as Action;
      ctx.decisions.push({
        wave: state.wave,
        n: acts.length,
        spread: Math.max(...values) - Math.min(...values),
        best: actionKey(best),
        bestType: best.type,
      });
      return best;
    },
  };
}

function rollout(game: Game, s: RunState, untilWave: number, ctx: BotContext, samples: number): number {
  let guard = 0;
  while (s.phase === 'prep' && s.wave < untilWave && guard++ < 10000) {
    step(game, s, greedyChoose(game, s, ctx, samples));
  }
  return stateValue(game, s);
}

export function botByName(name: string, params: Record<string, number> = {}): Bot {
  switch (name) {
    case 'random':
      return randomBot;
    case 'greedy':
      return makeGreedy({ samples: params.samples ?? 3 });
    case 'optimal':
      return makeOptimal({
        rollouts: params.rollouts ?? DEFAULT_OPTIMAL.rollouts,
        depthWaves: params.depth ?? DEFAULT_OPTIMAL.depthWaves,
        rolloutSamples: params.rolloutSamples ?? DEFAULT_OPTIMAL.rolloutSamples,
      });
    default:
      throw new Error(`unknown bot ${name}`);
  }
}

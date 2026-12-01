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
  // 동점이면 전투 시작을 선호 (이득 없는 스핀에 골드를 쓰지 않는다)
  const ordered = [...acts.filter((a) => a.type === 'fight'), ...acts.filter((a) => a.type !== 'fight')];
  let best = ordered[0] as Action;
  let bestScore = -Infinity;
  for (const a of ordered) {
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
  maxCandidates: number; // 롤아웃 대상 후보 상한 (초과 시 즉시 점수 상위만)
}

export const DEFAULT_OPTIMAL: OptimalOptions = { rollouts: 8, depthWaves: 3, rolloutSamples: 1, maxCandidates: 8 };

/** 몬테카를로 롤아웃: 선택지별 K회 (greedy 정책으로 D웨이브) 굴려 평균 가치 최대 선택 */
export function makeOptimal(opts: OptimalOptions = DEFAULT_OPTIMAL): Bot {
  return {
    name: 'optimal',
    choose(game, state, ctx) {
      const all = legalActions(game, state);
      if (all.length === 0) throw new Error('no legal actions');
      if (all.length === 1) return all[0] as Action;
      const acts = prune(game, state, all, ctx, opts.maxCandidates);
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
        n: all.length,
        spread: Math.max(...values) - Math.min(...values),
        best: actionKey(best),
        bestType: best.type,
      });
      return best;
    },
  };
}

/** 후보가 많으면 즉시 점수 상위만 남긴다 (전투 시작·무홀드 스핀은 항상 유지) */
function prune(game: Game, state: RunState, acts: Action[], ctx: BotContext, max: number): Action[] {
  if (acts.length <= max) return acts;
  const must: Action[] = [];
  const rest: { a: Action; score: number }[] = [];
  for (const a of acts) {
    if (a.type === 'fight' || (a.type === 'spin' && (a as { hold?: unknown }).hold === undefined)) {
      must.push(a);
      continue;
    }
    const n = a.type === 'spin' ? 2 : 1;
    let total = 0;
    for (let k = 0; k < n; k++) total += immediateScore(game, cloneForRollout(state, seedFrom(ctx)), a);
    rest.push({ a, score: total / n });
  }
  rest.sort((x, y) => y.score - x.score);
  return [...must, ...rest.slice(0, Math.max(0, max - must.length)).map((r) => r.a)];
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
        maxCandidates: params.maxCandidates ?? DEFAULT_OPTIMAL.maxCandidates,
      });
    default:
      throw new Error(`unknown bot ${name}`);
  }
}

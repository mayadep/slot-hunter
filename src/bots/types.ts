import type { Action, Game, RunState } from '../core/index';

/** 선택지가 2개 이상인 결정 시점 기록 (decision_spread 측정용, optimal 봇만 채움) */
export interface DecisionSample {
  wave: number;
  n: number; // 선택지 수
  spread: number; // 선택지별 롤아웃 가치 max - min
  best: string; // 최고 선택지 actionKey
  bestType: string; // 최고 선택지 action.type
}

export interface BotContext {
  /** 봇 전용 결정론적 난수 (core RNG 와 분리) */
  rand(): number;
  decisions: DecisionSample[];
}

export interface Bot {
  name: string;
  /** 봇은 공개 API(observe / legalActions / step / cloneForRollout)만 사용한다 */
  choose(game: Game, state: RunState, ctx: BotContext): Action;
}

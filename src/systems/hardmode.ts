// 고난이도 모드(difficulty_modes v1): 수치 배수 없이 규칙 변경만. flag: mode.hard
// 규칙: 릴을 홀드할 수 없다 (홀드 최대 0릴; 최대 1릴은 greedy .380→.373 로 효과 없어 강화). 등록 순서상 agency 뒤에서 합법 행동을 걸러낸다.
import type { Action, GameSystem } from '../core/index';

export const HARD_ID = 'hardmode';
export const HARD_FLAG = 'mode.hard';
export const HARD_MAX_HOLD_REELS = 0;

const reels = (a: Action): number => {
  const h = (a as { hold?: unknown }).hold;
  const m = typeof h === 'number' ? h & 7 : 0;
  return (m & 1) + ((m >> 1) & 1) + ((m >> 2) & 1);
};

export function makeHardMode(): GameSystem {
  return {
    id: HARD_ID,
    flag: HARD_FLAG,
    legalActions(_db, _s, actions) {
      return actions.filter((a) => a.type !== 'spin' || reels(a) <= HARD_MAX_HOLD_REELS);
    },
  };
}

// 엔드리스: 최종 보스 처치 후 런을 이어간다. flag: mode.endless
// 수치 배수 추가 금지 규칙 준수: 난이도는 규칙 변경(스핀 횟수 감소)으로만 올린다.
// 최종 웨이브 이후 ENDLESS_STEP 웨이브마다 웨이브당 스핀 -1 (스핀 한도 하한 1은 core 가 보장).
import { totalWaves, type ContentDB, type GameSystem, type RunState } from '../core/index';

export const ENDLESS_ID = 'endless';
export const ENDLESS_FLAG = 'mode.endless';
export const ENDLESS_STEP = 3;
export const ENDLESS_MAX_EXTRA_WAVES = 30;

export function endlessDepth(db: ContentDB, s: RunState): number {
  return Math.max(0, s.wave - totalWaves(db));
}

export function makeEndless(): GameSystem {
  return {
    id: ENDLESS_ID,
    flag: ENDLESS_FLAG,
    extraSpins(db, s) {
      return -Math.floor(endlessDepth(db, s) / ENDLESS_STEP);
    },
    continueAfterFinal(db, s) {
      return s.wave < totalWaves(db) + ENDLESS_MAX_EXTRA_WAVES;
    },
  };
}

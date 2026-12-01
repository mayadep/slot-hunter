// 시스템 플러그인 인터페이스. 시스템은 core 이벤트 훅으로만 통신한다 (시스템 간 직접 참조 금지).
// 각 시스템은 feature flag 로 on/off 되며, flag off 면 어떤 훅도 호출되지 않는다.
import type { Action, BattleState, ContentDB, RunState, SpinResult, WaveRecord } from './types';

export interface SpinContext {
  /** true 인 릴은 이번 스핀에서 굴리지 않고 유지 */
  held: [boolean, boolean, boolean];
}

export interface GameSystem {
  id: string;
  /** RunState.flags 키. 이 값이 true 일 때만 활성 */
  flag: string;
  /** 런 생성 직후 (state.sys[id] 초기화) */
  init?(db: ContentDB, state: RunState): void;
  /** 준비 단계 합법 행동 목록 수정 (추가/제거) */
  legalActions?(db: ContentDB, state: RunState, actions: Action[]): Action[];
  /** 시스템 소유 행동 처리. 처리했으면 true */
  applyAction?(db: ContentDB, state: RunState, action: Action): boolean;
  beforeSpin?(db: ContentDB, state: RunState, ctx: SpinContext): void;
  afterSpin?(db: ContentDB, state: RunState, result: SpinResult): void;
  onWaveStart?(db: ContentDB, state: RunState, battle: BattleState): void;
  onWaveEnd?(db: ContentDB, state: RunState, record: WaveRecord): void;
}

export function activeSystems(systems: readonly GameSystem[], state: RunState): GameSystem[] {
  return systems.filter((s) => state.flags[s.flag] === true);
}

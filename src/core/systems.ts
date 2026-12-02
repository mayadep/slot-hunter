// 시스템 플러그인 인터페이스. 시스템은 core 이벤트 훅으로만 통신한다 (시스템 간 직접 참조 금지).
// 각 시스템은 feature flag 로 on/off 되며, flag off 면 어떤 훅도 호출되지 않는다.
import type { Action, BattleState, ContentDB, RunState, SpinResult, WaveRecord } from './types';

export interface SpinContext {
  /** true 인 릴은 이번 스핀에서 굴리지 않고 유지 */
  held: [boolean, boolean, boolean];
  /** 이번 스핀을 요청한 행동 (시스템이 추가 필드를 읽는다. 예: 홀드 마스크) */
  request: Action;
  /** 이 레벨 이상 유닛은 다른 심볼로 교체되지 않는다 (기본 Infinity = 항상 교체) */
  protectLevel: number;
  /** 라인 판정에서 와일드로 취급하는 칸 (규칙 아이템) */
  wild: number[];
  /** true 면 만렙 칸에 같은 심볼이 떨어진 것을 overflow 로 센다 (무소득이 아니게 된다) */
  overflowSink: boolean;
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
  /** 웨이브당 추가 스핀 수 (합산) */
  extraSpins?(db: ContentDB, state: RunState): number;
  beforeSpin?(db: ContentDB, state: RunState, ctx: SpinContext): void;
  afterSpin?(db: ContentDB, state: RunState, result: SpinResult): void;
  onWaveStart?(db: ContentDB, state: RunState, battle: BattleState): void;
  onWaveEnd?(db: ContentDB, state: RunState, record: WaveRecord): void;
  /** 마지막 웨이브 클리어 시 true 를 반환하면 승리 대신 런을 이어간다 (엔드리스) */
  continueAfterFinal?(db: ContentDB, state: RunState): boolean;
}

export function activeSystems(systems: readonly GameSystem[], state: RunState): GameSystem[] {
  return systems.filter((s) => state.flags[s.flag] === true);
}

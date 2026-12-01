// 시스템 레지스트리. spec/system-roadmap.yaml 순서대로 투입된다.
// S1_base 는 core 자체 (flag: base, 항상 on). 이후 시스템은 여기 등록하고 각자 flag 로 on/off.
import type { GameSystem } from '../core/index';

export const ALL_SYSTEMS: readonly GameSystem[] = [];

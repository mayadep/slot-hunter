// 시스템 레지스트리. 로드맵 순서대로 투입된다.
// S1_base 는 core 자체 (flag: base, 항상 on). 이후 시스템은 여기 등록하고 각자 flag 로 on/off.
import type { GameSystem } from '../core/index';
import { makeAgency } from './agency';
import { makeEndless } from './endless';
import { makeHardMode } from './hardmode';
import { makeEvolution } from './evolution';
import { makeItems } from './items';
import { makeMeta } from './meta';
import { makeSynergy } from './synergy';

export const ALL_SYSTEMS: readonly GameSystem[] = [
  makeAgency(),
  makeSynergy(),
  makeItems(),
  makeEvolution(),
  makeMeta(),
  makeEndless(),
  makeHardMode(),
];

// 시뮬레이션용 게임 조립: 콘텐츠 + 시스템 레지스트리 + flag.
import { createGame, type Game, type GameSystem } from '../core/index';
import { baseContent } from '../content/base';
import { ITEMS } from '../content/items';
import { ALL_SYSTEMS } from '../systems/index';
import { ITEMS_FLAG } from '../systems/items';

/** 기본 flag. base 는 항상 on. 로드맵 시스템 flag 는 투입 시 여기서 기본값을 켠다 */
export const DEFAULT_FLAGS: Record<string, boolean> = { base: true, 'sys.agency': true, 'sys.synergy': true, 'sys.items': true, 'sys.evolution': true, 'sys.meta': true, 'meta.2': true };

export function makeGame(systems: readonly GameSystem[] = ALL_SYSTEMS): Game {
  return createGame(baseContent, systems);
}

/** 복잡도 예산 판정용 콘텐츠 규모 (eval 이 meta.content 로 읽는다) */
export interface ContentStats {
  unitTypes: number;
  enemyBehaviors: number;
  items: number;
  activeSystems: number;
}

export function contentStats(flags: Record<string, boolean>, systems: readonly GameSystem[] = ALL_SYSTEMS): ContentStats {
  const behaviors = new Set(Object.values(baseContent.enemies).map((e) => e.behavior));
  return {
    unitTypes: Object.keys(baseContent.units).length,
    enemyBehaviors: behaviors.size,
    items: flags[ITEMS_FLAG] === true ? ITEMS.length : 0,
    // S1_base(flag base) 도 로드맵 시스템 1개로 센다
    activeSystems: (flags.base ? 1 : 0) + systems.filter((s) => flags[s.flag] === true).length,
  };
}

/** "a,b,-c" → {a:true,b:true,c:false} 를 기본값 위에 덮어쓴다 */
export function parseFlags(spec: string | undefined): Record<string, boolean> {
  const flags = { ...DEFAULT_FLAGS };
  if (!spec) return flags;
  for (const raw of spec.split(',').map((x) => x.trim()).filter(Boolean)) {
    if (raw.startsWith('-')) flags[raw.slice(1)] = false;
    else flags[raw] = true;
  }
  return flags;
}

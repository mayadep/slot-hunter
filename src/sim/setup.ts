// 시뮬레이션용 게임 조립: 콘텐츠 + 시스템 레지스트리 + flag.
import { createGame, type Game, type GameSystem } from '../core/index';
import { baseContent } from '../content/base';
import { ALL_SYSTEMS } from '../systems/index';

/** 기본 flag. base 는 항상 on. 로드맵 시스템 flag 는 투입 시 여기서 기본값을 켠다 */
export const DEFAULT_FLAGS: Record<string, boolean> = { base: true };

export function makeGame(systems: readonly GameSystem[] = ALL_SYSTEMS): Game {
  return createGame(baseContent, systems);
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

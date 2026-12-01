// 런 레코드 = sim → eval 계약. eval 은 이 JSON 스키마만 읽는다 (schema 버전 고정).
// 필드를 추가하는 것은 가능하지만, 기존 필드의 의미/이름을 바꾸면 안 된다 (eval 잠금 이후 깨짐).
import { stateHash, type RunState, type WaveRecord } from '../core/index';
import type { DecisionSample } from '../bots/types';

export const RECORD_SCHEMA = 1;

export interface RunRecord {
  schema: 1;
  bot: string;
  seed: number;
  won: boolean;
  crashed: boolean;
  error?: string;
  wavesCleared: number;
  totalWaves: number;
  lives: number;
  battleTicks: number;
  spinPhases: number;
  waves: WaveRecord[];
  /** 스핀별 소득 여부 (true = 배치/레벨업/라인 중 하나 이상) */
  spinGains: boolean[];
  magnitudeMax: number;
  /** 빌드 시그니처: 최종 진형의 총 레벨 상위 2 유닛 (+ 시스템이 기여하는 태그) */
  build: string;
  /** 채택 콘텐츠: 최종 진형에 있는 유닛 id (+ 아이템 등 시스템이 보고하는 id) */
  picks: string[];
  decisions: DecisionSample[];
  hash: string;
  ms: number;
}

export function buildSignature(s: RunState): string {
  const total: Record<string, number> = {};
  for (const c of s.board) if (c) total[c.unit] = (total[c.unit] ?? 0) + c.level;
  const top = Object.entries(total)
    .sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))
    .slice(0, 2)
    .map(([k]) => k)
    .sort();
  return top.length ? top.join('+') : '(empty)';
}

export function picksOf(s: RunState): string[] {
  const set = new Set<string>();
  for (const c of s.board) if (c) set.add(c.unit);
  return [...set].sort();
}

export function makeRecord(
  bot: string,
  seed: number,
  s: RunState,
  totalWaves: number,
  decisions: DecisionSample[],
  ms: number,
  error?: string,
): RunRecord {
  return {
    schema: 1,
    bot,
    seed,
    won: s.phase === 'won',
    crashed: error !== undefined,
    ...(error !== undefined ? { error } : {}),
    wavesCleared: s.phase === 'won' ? totalWaves : s.wave,
    totalWaves,
    lives: s.lives,
    battleTicks: s.stats.battleTicks,
    spinPhases: s.stats.spinPhases,
    waves: s.stats.waves,
    spinGains: s.stats.spins.map((x) => x.gain),
    magnitudeMax: s.stats.magnitudeMax,
    build: buildSignature(s),
    picks: picksOf(s),
    decisions,
    hash: stateHash(s),
    ms,
  };
}

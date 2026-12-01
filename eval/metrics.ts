// 메트릭 계산 (순수 함수). 정의는 docs/LOOP.md 2장 + spec/target-spec.yaml, 상세는 eval/METRICS.md.
import type { RunRec } from './types';

export function wilson(successes: number, n: number, z = 1.96): [number, number] {
  if (n === 0) return [0, 1];
  const p = successes / n;
  const z2 = z * z;
  const denom = 1 + z2 / n;
  const center = (p + z2 / (2 * n)) / denom;
  const half = (z * Math.sqrt((p * (1 - p)) / n + z2 / (4 * n * n))) / denom;
  return [Math.max(0, center - half), Math.min(1, center + half)];
}

export function quantile(xs: readonly number[], q: number): number {
  if (xs.length === 0) return NaN;
  const s = [...xs].sort((a, b) => a - b);
  // 최근접 순위(nearest-rank) 방식: ceil(q * n) 번째 값
  const rank = Math.max(1, Math.ceil(q * s.length));
  return s[Math.min(s.length, rank) - 1] as number;
}

export function median(xs: readonly number[]): number {
  if (xs.length === 0) return NaN;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? (s[m] as number) : ((s[m - 1] as number) + (s[m] as number)) / 2;
}

export interface WinrateResult {
  n: number;
  wins: number;
  rate: number;
  ci: [number, number];
}

export function winrate(runs: readonly RunRec[]): WinrateResult {
  const wins = runs.filter((r) => r.won).length;
  return { n: runs.length, wins, rate: runs.length ? wins / runs.length : NaN, ci: wilson(wins, runs.length) };
}

/** 런 1회의 실제 플레이 시간(분) = (전투 틱 / tps + 스핀 페이즈 수 × 페이즈당 초) / 60 */
export function runMinutes(r: RunRec, tps: number, secondsPerSpinPhase: number): number {
  return (r.battleTicks / tps + r.spinPhases * secondsPerSpinPhase) / 60;
}

/** 웨이브별 power_threat_ratio = (아군 기대 DPS × 위협 시간) / 적 총 HP. 웨이브 index 별 중앙값 */
export interface PtrPoint {
  wave: number;
  boss: boolean;
  n: number;
  median: number;
}

export function powerThreatCurve(runs: readonly RunRec[]): PtrPoint[] {
  const by = new Map<number, { boss: boolean; xs: number[] }>();
  for (const r of runs) {
    for (const w of r.waves) {
      if (w.enemyHp <= 0) continue;
      const ratio = (w.allyDps * w.threatSeconds) / w.enemyHp;
      const e = by.get(w.index) ?? { boss: w.boss, xs: [] };
      e.xs.push(ratio);
      by.set(w.index, e);
    }
  }
  return [...by.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([wave, e]) => ({ wave, boss: e.boss, n: e.xs.length, median: median(e.xs) }));
}

/** 런별 최장 무소득 연속 스핀 수 */
export function maxDryStreak(gains: readonly boolean[]): number {
  let best = 0;
  let cur = 0;
  for (const g of gains) {
    if (g) cur = 0;
    else best = Math.max(best, ++cur);
  }
  return best;
}

/** 1막 1~3웨이브(index 0..2) 안에서 패배한 런 비율 */
export function earlyDeathRate(runs: readonly RunRec[], earlyWaves = 3): number {
  if (runs.length === 0) return NaN;
  return runs.filter((r) => !r.won && !r.crashed && r.wavesCleared < earlyWaves).length / runs.length;
}

/** Shannon 엔트로피 (bits) */
export function entropy(labels: readonly string[]): number {
  if (labels.length === 0) return 0;
  const c = new Map<string, number>();
  for (const l of labels) c.set(l, (c.get(l) ?? 0) + 1);
  let h = 0;
  for (const v of c.values()) {
    const p = v / labels.length;
    h -= p * Math.log2(p);
  }
  return h;
}

export function topShare(labels: readonly string[]): { label: string | null; share: number } {
  if (labels.length === 0) return { label: null, share: NaN };
  const c = new Map<string, number>();
  for (const l of labels) c.set(l, (c.get(l) ?? 0) + 1);
  let best: string | null = null;
  let bv = 0;
  for (const [k, v] of [...c.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1))) {
    if (v > bv) {
      bv = v;
      best = k;
    }
  }
  return { label: best, share: bv / labels.length };
}

/** 콘텐츠 채택 시 승률 − 전체 승률. 채택 런 수가 minN 미만이거나 전 런 채택이면 제외 */
export function skillWinrateDelta(runs: readonly RunRec[], minN = 30): Record<string, { n: number; delta: number }> {
  const overall = winrate(runs).rate;
  const ids = new Set<string>();
  for (const r of runs) for (const p of r.picks) ids.add(p);
  const out: Record<string, { n: number; delta: number }> = {};
  for (const id of [...ids].sort()) {
    const withIt = runs.filter((r) => r.picks.includes(id));
    if (withIt.length < minN || withIt.length === runs.length) continue;
    out[id] = { n: withIt.length, delta: winrate(withIt).rate - overall };
  }
  return out;
}

export interface DecisionSpreadResult {
  n: number;
  medianSpread: number;
  meaninglessShare: number;
  dominantKey: string | null;
  dominantShare: number;
}

export function decisionSpread(runs: readonly RunRec[], meaninglessBelow: number): DecisionSpreadResult {
  const ds = runs.flatMap((r) => r.decisions);
  if (ds.length === 0) return { n: 0, medianSpread: NaN, meaninglessShare: NaN, dominantKey: null, dominantShare: NaN };
  const top = topShare(ds.map((d) => d.best));
  return {
    n: ds.length,
    medianSpread: median(ds.map((d) => d.spread)),
    meaninglessShare: ds.filter((d) => d.spread < meaninglessBelow).length / ds.length,
    dominantKey: top.label,
    dominantShare: top.share,
  };
}

export function magnitudeMax(runs: readonly RunRec[]): number {
  let m = 0;
  for (const r of runs) m = Math.max(m, r.magnitudeMax);
  return m;
}

export function infiniteLoops(runs: readonly RunRec[], maxTicksPerWave: number): number {
  let n = 0;
  for (const r of runs) for (const w of r.waves) if (w.hitTickCap || w.ticks > maxTicksPerWave) n++;
  return n;
}

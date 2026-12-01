// spec 대조 판정. 입력: spec(파싱된 YAML), 봇별 런 레코드, 하네스 점검 결과.
import {
  decisionSpread,
  earlyDeathRate,
  entropy,
  infiniteLoops,
  magnitudeMax,
  maxDryStreak,
  median,
  powerThreatCurve,
  quantile,
  runMinutes,
  skillWinrateDelta,
  topShare,
  winrate,
  type PtrPoint,
} from './metrics';
import type { Range, RunRec, SimFile, Status, Verdict } from './types';

/* eslint-disable @typescript-eslint/no-explicit-any */
export type Spec = any;

export const BOTS = ['random', 'greedy', 'optimal'] as const;
export type BotName = (typeof BOTS)[number];

/** spec 주석 "보스 웨이브는 예외 허용 [0.6, 1.0]". spec 에 power_threat_ratio_boss 키가 생기면 그 값을 쓴다 */
export const BOSS_PTR_FALLBACK: Range = [0.6, 1.0];
/** PTR 판정: 표본이 이 수 이상인 웨이브만 대상 */
export const PTR_MIN_SAMPLES = 20;
/** PTR 판정: 대상 웨이브 중 이 비율 이상이 범위 안 + 비보스 웨이브 전체 중앙값이 범위 안이어야 통과 */
export const PTR_PASS_SHARE = 0.8;
/** top_build_share 판정에 필요한 최소 승리 런 수 */
export const MIN_WINS_FOR_BUILD = 20;

export interface HarnessChecks {
  determinism: { ok: boolean; compared: number; mismatches: number } | null;
  tests: { ok: boolean; summary: string } | null;
  perfRandomMsPerRun: number | null;
}

export interface EvalInput {
  spec: Spec;
  sims: Partial<Record<BotName, SimFile>>;
  checks: HarnessChecks;
  exclude: string[];
  official: boolean;
}

export interface Metrics {
  winrate: Record<string, { n: number; wins: number; rate: number; ci: [number, number] }>;
  skill_gap: number | null;
  run_minutes_median: Record<string, number>;
  run_minutes_max: number;
  ptr: PtrPoint[];
  ptr_in_band_share: number | null;
  ptr_nonboss_median: number | null;
  skill_winrate_delta: Record<string, { n: number; delta: number }>;
  build_entropy: number | null;
  build_entropy_source: string;
  top_build: { label: string | null; share: number; wins: number; source: string };
  early_death_rate: number | null;
  dry_streak_p90: Record<string, number>;
  decision_spread: ReturnType<typeof decisionSpread>;
  magnitude_max: number;
  crashes: number;
  infinite_loops: number;
  avg_waves: Record<string, number>;
  content: SimFile['meta']['content'] | null;
}

const fmt = (x: number | null | undefined, d = 3): string =>
  x === null || x === undefined || Number.isNaN(x) ? 'n/a' : Number(x).toFixed(d);
const inRange = (x: number, r: Range): boolean => x >= r[0] && x <= r[1];

export function computeMetrics(spec: Spec, sims: EvalInput['sims']): Metrics {
  const tps = Number(spec.sim?.ticks_per_second ?? 20);
  const sps = Number(spec.sim?.play_seconds_per_spin_phase ?? 20);
  const maxTicks = Number(spec.hard_constraints?.max_ticks_per_wave ?? 2400);
  const meaningless = Number(spec.target_band?.decision_spread?.meaningless_below ?? 0.02);
  const recs = (b: BotName): RunRec[] => sims[b]?.records ?? [];
  const all = BOTS.flatMap((b) => recs(b));

  const wr: Metrics['winrate'] = {};
  const rmm: Record<string, number> = {};
  const dry: Record<string, number> = {};
  const avgWaves: Record<string, number> = {};
  for (const b of BOTS) {
    if (!sims[b]) continue;
    wr[b] = winrate(recs(b));
    rmm[b] = median(recs(b).map((r) => runMinutes(r, tps, sps)));
    dry[b] = quantile(recs(b).map((r) => maxDryStreak(r.spinGains)), 0.9);
    avgWaves[b] = recs(b).reduce((a, r) => a + r.wavesCleared, 0) / Math.max(1, recs(b).length);
  }

  // PTR: greedy 기준 (표본 수가 많고 초보 플레이어 대리)
  const ptrSrc = recs('greedy').length ? recs('greedy') : all;
  const ptr = powerThreatCurve(ptrSrc);
  const ptrBand = (spec.target_band?.power_threat_ratio ?? [0.8, 1.25]) as Range;
  const bossBand = (spec.target_band?.power_threat_ratio_boss ?? BOSS_PTR_FALLBACK) as Range;
  const eligible = ptr.filter((p) => p.n >= PTR_MIN_SAMPLES);
  const ptrShare = eligible.length
    ? eligible.filter((p) => inRange(p.median, p.boss ? bossBand : ptrBand)).length / eligible.length
    : null;
  const nonBoss = eligible.filter((p) => !p.boss).map((p) => p.median);
  const ptrNonBossMedian = nonBoss.length ? median(nonBoss) : null;

  // 빌드 다양성: optimal 승리 런 우선, 부족하면 전체 봇 승리 런
  const optWins = recs('optimal').filter((r) => r.won);
  const allWins = all.filter((r) => r.won);
  const buildSrc = optWins.length >= MIN_WINS_FOR_BUILD ? optWins : allWins;
  const buildSrcName = optWins.length >= MIN_WINS_FOR_BUILD ? 'optimal wins' : 'all-bot wins';
  const tb = topShare(buildSrc.map((r) => r.build));

  const gap = wr.optimal && wr.greedy ? wr.optimal.rate - wr.greedy.rate : null;
  const content = BOTS.map((b) => sims[b]?.meta.content).find((c) => c !== undefined) ?? null;

  return {
    winrate: wr,
    skill_gap: gap,
    run_minutes_median: rmm,
    run_minutes_max: all.reduce((m, r) => Math.max(m, runMinutes(r, tps, sps)), 0),
    ptr,
    ptr_in_band_share: ptrShare,
    ptr_nonboss_median: ptrNonBossMedian,
    skill_winrate_delta: skillWinrateDelta(recs('greedy').length ? recs('greedy') : all),
    build_entropy: buildSrc.length ? entropy(buildSrc.map((r) => r.build)) : null,
    build_entropy_source: buildSrcName,
    top_build: { label: tb.label, share: tb.share, wins: buildSrc.length, source: buildSrcName },
    early_death_rate: recs('greedy').length ? earlyDeathRate(recs('greedy')) : null,
    dry_streak_p90: dry,
    decision_spread: decisionSpread(recs('optimal'), meaningless),
    magnitude_max: magnitudeMax(all),
    crashes: all.filter((r) => r.crashed).length,
    infinite_loops: infiniteLoops(all, maxTicks),
    avg_waves: avgWaves,
    content,
  };
}

export function judge(input: EvalInput, m: Metrics): Verdict[] {
  const { spec, checks } = input;
  const hc = spec.hard_constraints ?? {};
  const tb = spec.target_band ?? {};
  const pb = spec.pressure_band ?? {};
  const out: Verdict[] = [];
  const add = (v: Verdict): void => {
    if (input.exclude.includes(v.id)) out.push({ ...v, status: 'waived', note: `${v.note ? v.note + ' / ' : ''}WAIVERS 로 판정 제외` });
    else out.push(v);
  };
  const st = (ok: boolean | null): Status => (ok === null ? 'na' : ok ? 'pass' : 'fail');

  // ---- 절대조건 ----
  add({
    id: 'determinism',
    group: 'hard',
    value: checks.determinism ? `${checks.determinism.mismatches} mismatch / ${checks.determinism.compared}` : null,
    expect: 'same seed = same hash',
    status: st(checks.determinism ? checks.determinism.ok && checks.determinism.compared > 0 : null),
  });
  add({ id: 'crash', group: 'hard', value: m.crashes, expect: `<= ${hc.crash ?? 0}`, status: st(m.crashes <= Number(hc.crash ?? 0)) });
  add({
    id: 'infinite_loop',
    group: 'hard',
    value: m.infinite_loops,
    expect: `<= ${hc.infinite_loop ?? 0} (waves hitting ${hc.max_ticks_per_wave} ticks)`,
    status: st(m.infinite_loops <= Number(hc.infinite_loop ?? 0)),
  });
  add({
    id: 'run_minutes_max',
    group: 'hard',
    value: Number(fmt(m.run_minutes_max, 2)),
    expect: `<= ${hc.run_minutes_max}`,
    status: st(m.run_minutes_max <= Number(hc.run_minutes_max ?? Infinity)),
  });
  add({
    id: 'magnitude_max',
    group: 'hard',
    value: Number(fmt(m.magnitude_max, 1)),
    expect: `<= ${hc.magnitude_max}`,
    status: st(m.magnitude_max <= Number(hc.magnitude_max ?? Infinity)),
  });
  add({
    id: 'regression_tests',
    group: 'hard',
    value: checks.tests ? checks.tests.summary : null,
    expect: 'all_pass',
    status: st(checks.tests ? checks.tests.ok : null),
    ...(checks.tests ? {} : { note: '--skip-tests: 비공식 측정' }),
  });
  add({
    id: 'perf_random_bot_ms_per_run',
    group: 'hard',
    value: checks.perfRandomMsPerRun === null ? null : Number(fmt(checks.perfRandomMsPerRun, 2)),
    expect: `<= ${hc.perf_random_bot_ms_per_run_max} (single thread)`,
    status: st(checks.perfRandomMsPerRun === null ? null : checks.perfRandomMsPerRun <= Number(hc.perf_random_bot_ms_per_run_max ?? Infinity)),
  });

  // ---- target band ----
  for (const b of BOTS) {
    const r = tb.winrate?.[b] as Range | undefined;
    const w = m.winrate[b];
    if (!r) continue;
    add({
      id: `winrate.${b}`,
      group: 'target',
      value: w ? Number(fmt(w.rate)) : null,
      expect: `[${r[0]}, ${r[1]}]`,
      status: st(w ? inRange(w.rate, r) : null),
      ...(w ? { note: `n=${w.n}, 95% CI [${fmt(w.ci[0])}, ${fmt(w.ci[1])}]` } : {}),
    });
  }
  const rmRange = tb.run_minutes_median as Range | undefined;
  const rmOpt = m.run_minutes_median.optimal;
  if (rmRange)
    add({
      id: 'run_minutes_median',
      group: 'target',
      value: rmOpt === undefined ? null : Number(fmt(rmOpt, 2)),
      expect: `[${rmRange[0]}, ${rmRange[1]}] (optimal 봇 전체 런 중앙값)`,
      status: st(rmOpt === undefined || Number.isNaN(rmOpt) ? null : inRange(rmOpt, rmRange)),
    });
  const ptrRange = tb.power_threat_ratio as Range | undefined;
  if (ptrRange)
    add({
      id: 'power_threat_ratio',
      group: 'target',
      value: m.ptr_in_band_share === null ? null : Number(fmt(m.ptr_in_band_share)),
      expect: `웨이브별 중앙값 ${PTR_PASS_SHARE * 100}% 이상이 [${ptrRange[0]}, ${ptrRange[1]}] (보스 [${(tb.power_threat_ratio_boss ?? BOSS_PTR_FALLBACK).join(', ')}]) + 비보스 중앙값이 범위 안`,
      status: st(
        m.ptr_in_band_share === null || m.ptr_nonboss_median === null
          ? null
          : m.ptr_in_band_share >= PTR_PASS_SHARE && inRange(m.ptr_nonboss_median, ptrRange),
      ),
      note: `비보스 중앙값 ${fmt(m.ptr_nonboss_median)}, 대상 웨이브 ${m.ptr.filter((p) => p.n >= PTR_MIN_SAMPLES).length}개 (greedy)`,
    });
  const swd = tb.skill_winrate_delta as Range | undefined;
  if (swd) {
    const entries = Object.entries(m.skill_winrate_delta);
    const worst = entries.reduce<[string, number] | null>(
      (acc, [k, v]) => (acc === null || Math.abs(v.delta) > Math.abs(acc[1]) ? [k, v.delta] : acc),
      null,
    );
    add({
      id: 'skill_winrate_delta',
      group: 'target',
      value: worst ? Number(fmt(worst[1])) : null,
      expect: `모든 콘텐츠 [${swd[0]}, ${swd[1]}] (greedy, 채택 런 30+)`,
      status: st(entries.length === 0 ? null : entries.every(([, v]) => inRange(v.delta, swd))),
      ...(worst ? { note: `최대 이탈: ${worst[0]}` } : {}),
    });
  }
  if (tb.top_build_share_max !== undefined)
    add({
      id: 'top_build_share',
      group: 'target',
      value: Number.isNaN(m.top_build.share) ? null : Number(fmt(m.top_build.share)),
      expect: `<= ${tb.top_build_share_max} (승리 런 ${MIN_WINS_FOR_BUILD}+ 필요)`,
      status: st(m.top_build.wins < MIN_WINS_FOR_BUILD ? null : m.top_build.share <= Number(tb.top_build_share_max)),
      note: `${m.top_build.source}, wins=${m.top_build.wins}, top=${m.top_build.label ?? '-'}`,
    });
  if (tb.early_death_rate_max !== undefined)
    add({
      id: 'early_death_rate',
      group: 'target',
      value: m.early_death_rate === null ? null : Number(fmt(m.early_death_rate)),
      expect: `<= ${tb.early_death_rate_max} (greedy, 웨이브 1~3)`,
      status: st(m.early_death_rate === null ? null : m.early_death_rate <= Number(tb.early_death_rate_max)),
    });
  if (tb.dry_streak_p90_max !== undefined) {
    const v = m.dry_streak_p90.greedy;
    add({
      id: 'dry_streak_p90',
      group: 'target',
      value: v === undefined ? null : v,
      expect: `<= ${tb.dry_streak_p90_max} (greedy, 런별 최장 무소득 연속 스핀의 p90)`,
      status: st(v === undefined || Number.isNaN(v) ? null : v <= Number(tb.dry_streak_p90_max)),
    });
  }
  const dsSpec = tb.decision_spread;
  if (dsSpec) {
    const d = m.decision_spread;
    add({
      id: 'decision_spread.meaningless',
      group: 'target',
      value: d.n ? Number(fmt(d.medianSpread, 4)) : null,
      expect: `중앙값 >= ${dsSpec.meaningless_below} (optimal 결정 시점)`,
      status: st(d.n ? d.medianSpread >= Number(dsSpec.meaningless_below) : null),
      note: d.n ? `n=${d.n}, spread<${dsSpec.meaningless_below} 비율 ${fmt(d.meaninglessShare)}` : '선택지 2개 이상인 결정 시점 없음',
    });
    add({
      id: 'decision_spread.dominant',
      group: 'target',
      value: d.n ? Number(fmt(d.dominantShare)) : null,
      expect: `<= ${dsSpec.dominant_share_max}`,
      status: st(d.n ? d.dominantShare <= Number(dsSpec.dominant_share_max) : null),
      ...(d.n ? { note: `최빈 최선택: ${d.dominantKey}` } : {}),
    });
  }

  // ---- pressure band ----
  const po = pb.winrate?.optimal as Range | undefined;
  if (po) {
    const w = m.winrate.optimal;
    add({
      id: 'pressure.winrate.optimal',
      group: 'pressure',
      value: w ? Number(fmt(w.rate)) : null,
      expect: `[${po[0]}, ${po[1]}] (압박 단계에서만 목표)`,
      status: st(w ? inRange(w.rate, po) : null),
    });
  }

  // ---- 개선 방향 (판정 없음, 기록) ----
  add({ id: 'build_entropy', group: 'optimize', value: m.build_entropy === null ? null : Number(fmt(m.build_entropy)), expect: 'maximize', status: 'na', note: m.build_entropy_source });
  add({ id: 'skill_gap', group: 'optimize', value: m.skill_gap === null ? null : Number(fmt(m.skill_gap)), expect: 'maximize', status: 'na' });

  // ---- 복잡도 예산 ----
  const cb = spec.complexity_budget ?? {};
  if (m.content) {
    const pairs: [string, number, unknown][] = [
      ['unit_types', m.content.unitTypes, cb.unit_types_max],
      ['enemy_behaviors', m.content.enemyBehaviors, cb.enemy_behaviors_max],
      ['items', m.content.items, cb.items_max],
      ['active_systems', m.content.activeSystems, cb.active_systems_max],
    ];
    for (const [id, v, max] of pairs) {
      if (max === undefined) continue;
      add({ id: `budget.${id}`, group: 'budget', value: v, expect: `<= ${max}`, status: st(v <= Number(max)) });
    }
  }

  if (!input.official) {
    for (const v of out) v.note = `${v.note ? v.note + ' / ' : ''}비공식(축소/옵션) 측정`;
  }
  return out;
}

export function summarize(verdicts: Verdict[]): { hardPass: boolean; targetPass: number; targetFail: number; targetNa: number } {
  const hard = verdicts.filter((v) => v.group === 'hard');
  const target = verdicts.filter((v) => v.group === 'target');
  return {
    hardPass: hard.every((v) => v.status === 'pass' || v.status === 'waived'),
    targetPass: target.filter((v) => v.status === 'pass').length,
    targetFail: target.filter((v) => v.status === 'fail').length,
    targetNa: target.filter((v) => v.status === 'na').length,
  };
}

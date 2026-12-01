// 손으로 계산 가능한 고정 픽스처로 메트릭 정의를 검증한다 (eval 자가 감사 1단계).
import { describe, expect, it } from 'vitest';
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
  wilson,
  winrate,
} from '../metrics';
import { computeMetrics, judge, summarize, type HarnessChecks } from '../judge';
import type { RunRec, SimFile, WaveRec } from '../types';

const wave = (index: number, o: Partial<WaveRec> = {}): WaveRec => ({
  index,
  boss: false,
  ticks: 600,
  allyDps: 10,
  enemyHp: 100,
  threatSeconds: 10,
  leaked: 0,
  hitTickCap: false,
  livesAfter: 20,
  ...o,
});

const run = (o: Partial<RunRec> = {}): RunRec => ({
  schema: 1,
  bot: 'greedy',
  seed: 1,
  won: false,
  crashed: false,
  wavesCleared: 0,
  totalWaves: 30,
  battleTicks: 0,
  spinPhases: 0,
  waves: [],
  spinGains: [],
  magnitudeMax: 0,
  build: 'a+b',
  picks: [],
  decisions: [],
  hash: '0',
  ms: 1,
  ...o,
});

describe('기초 통계', () => {
  it('median / quantile(nearest-rank)', () => {
    expect(median([3, 1, 2])).toBe(2);
    expect(median([4, 1, 2, 3])).toBe(2.5);
    expect(quantile([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 0.9)).toBe(9);
    expect(quantile([5], 0.9)).toBe(5);
    expect(Number.isNaN(quantile([], 0.5))).toBe(true);
  });
  it('wilson 95% CI: 50/100 → 약 [0.404, 0.596]', () => {
    const [lo, hi] = wilson(50, 100);
    expect(lo).toBeCloseTo(0.4038, 3);
    expect(hi).toBeCloseTo(0.5962, 3);
  });
  it('entropy: 균등 4종 = 2bits, 단일 = 0', () => {
    expect(entropy(['a', 'b', 'c', 'd'])).toBeCloseTo(2, 10);
    expect(entropy(['a', 'a'])).toBe(0);
  });
  it('topShare', () => {
    expect(topShare(['a', 'b', 'a', 'c'])).toEqual({ label: 'a', share: 0.5 });
  });
});

describe('메트릭 정의', () => {
  it('winrate', () => {
    const w = winrate([run({ won: true }), run(), run(), run({ won: true })]);
    expect(w.rate).toBe(0.5);
    expect(w.n).toBe(4);
  });
  it('run_minutes = (틱/tps + 스핀페이즈×초)/60', () => {
    // 24000틱/20 = 1200초 + 30×20 = 600초 → 1800초 = 30분
    expect(runMinutes(run({ battleTicks: 24000, spinPhases: 30 }), 20, 20)).toBe(30);
  });
  it('power_threat_ratio = DPS × 위협시간 / 적HP, 웨이브별 중앙값', () => {
    const curve = powerThreatCurve([
      run({ waves: [wave(0, { allyDps: 10, threatSeconds: 10, enemyHp: 100 }), wave(1, { boss: true, allyDps: 5, threatSeconds: 10, enemyHp: 100 })] }),
      run({ waves: [wave(0, { allyDps: 20, threatSeconds: 10, enemyHp: 100 })] }),
      run({ waves: [wave(0, { allyDps: 30, threatSeconds: 10, enemyHp: 100 })] }),
    ]);
    expect(curve).toEqual([
      { wave: 0, boss: false, n: 3, median: 2 },
      { wave: 1, boss: true, n: 1, median: 0.5 },
    ]);
  });
  it('dry streak: 런별 최장 무소득 연속', () => {
    expect(maxDryStreak([true, false, false, true, false, false, false, true])).toBe(3);
    expect(maxDryStreak([])).toBe(0);
  });
  it('early_death_rate: 웨이브 3 이전 패배 비율 (승리/크래시 제외)', () => {
    const rs = [run({ wavesCleared: 0 }), run({ wavesCleared: 2 }), run({ wavesCleared: 3 }), run({ won: true, wavesCleared: 30 })];
    expect(earlyDeathRate(rs)).toBe(0.5);
  });
  it('skill_winrate_delta: 채택 시 승률 − 전체 승률, 표본 부족/전원 채택 제외', () => {
    // 전체 4/8 = 0.5. x 채택 4런 중 3승 = 0.75 → +0.25. y 는 전원 채택 → 제외
    const rs: RunRec[] = [];
    for (let i = 0; i < 8; i++) rs.push(run({ won: i < 4, picks: i < 3 || i === 5 ? ['x', 'y'] : ['y'] }));
    const d = skillWinrateDelta(rs, 4);
    expect(Object.keys(d)).toEqual(['x']);
    expect(d.x?.delta).toBeCloseTo(0.25, 10);
    expect(skillWinrateDelta(rs, 5)).toEqual({});
  });
  it('decision_spread: 중앙값, 무의미 비율, 지배 선택지 비율', () => {
    const rs = [
      run({ decisions: [{ wave: 0, n: 2, spread: 0.01, best: 'fight', bestType: 'fight' }, { wave: 1, n: 2, spread: 0.1, best: 'spin', bestType: 'spin' }] }),
      run({ decisions: [{ wave: 0, n: 2, spread: 0.3, best: 'fight', bestType: 'fight' }] }),
    ];
    const d = decisionSpread(rs, 0.02);
    expect(d.n).toBe(3);
    expect(d.medianSpread).toBe(0.1);
    expect(d.meaninglessShare).toBeCloseTo(1 / 3, 10);
    expect(d.dominantKey).toBe('fight');
    expect(d.dominantShare).toBeCloseTo(2 / 3, 10);
  });
  it('magnitude / infinite loop', () => {
    const rs = [run({ magnitudeMax: 5, waves: [wave(0, { hitTickCap: true }), wave(1, { ticks: 2500 })] }), run({ magnitudeMax: 9 })];
    expect(magnitudeMax(rs)).toBe(9);
    expect(infiniteLoops(rs, 2400)).toBe(2);
  });
});

describe('판정', () => {
  const spec = {
    sim: { ticks_per_second: 20, play_seconds_per_spin_phase: 20 },
    hard_constraints: { crash: 0, infinite_loop: 0, max_ticks_per_wave: 2400, run_minutes_max: 45, magnitude_max: 1000, perf_random_bot_ms_per_run_max: 50 },
    target_band: { winrate: { random: [0, 0.05], greedy: [0.2, 0.35], optimal: [0.6, 0.8] } },
    pressure_band: { winrate: { optimal: [0.1, 0.3] } },
  };
  const file = (bot: string, records: RunRec[]): SimFile => ({ meta: { schema: 1, bot, runs: records.length, baseSeed: 1, flags: {} }, records });
  const okChecks: HarnessChecks = { determinism: { ok: true, compared: 10, mismatches: 0 }, tests: { ok: true, summary: 'ok' }, perfRandomMsPerRun: 3 };
  const sims = {
    random: file('random', [run(), run(), run(), run()]),
    greedy: file('greedy', [run({ won: true }), run(), run(), run()]),
    optimal: file('optimal', [run({ won: true }), run({ won: true }), run({ won: true }), run()]),
  };

  it('봇별 승률 band 판정과 skill_gap', () => {
    const m = computeMetrics(spec, sims);
    expect(m.skill_gap).toBe(0.5);
    const v = judge({ spec, sims, checks: okChecks, exclude: [], official: true }, m);
    const get = (id: string) => v.find((x) => x.id === id)?.status;
    expect(get('winrate.random')).toBe('pass');
    expect(get('winrate.greedy')).toBe('pass'); // 0.25
    expect(get('winrate.optimal')).toBe('pass'); // 0.75
    expect(get('pressure.winrate.optimal')).toBe('fail');
    expect(summarize(v).hardPass).toBe(true);
  });

  it('테스트 생략/결정론 불일치/크래시는 절대조건 실패', () => {
    const m = computeMetrics(spec, sims);
    expect(summarize(judge({ spec, sims, checks: { ...okChecks, tests: null }, exclude: [], official: false }, m)).hardPass).toBe(false);
    expect(summarize(judge({ spec, sims, checks: { ...okChecks, determinism: { ok: false, compared: 10, mismatches: 1 } }, exclude: [], official: true }, m)).hardPass).toBe(false);
    const crashed = { ...sims, random: file('random', [run({ crashed: true })]) };
    expect(summarize(judge({ spec, sims: crashed, checks: okChecks, exclude: [], official: true }, computeMetrics(spec, crashed))).hardPass).toBe(false);
  });

  it('magnitude 초과는 절대조건 실패', () => {
    const big = { ...sims, greedy: file('greedy', [run({ magnitudeMax: 1001 })]) };
    const v = judge({ spec, sims: big, checks: okChecks, exclude: [], official: true }, computeMetrics(spec, big));
    expect(v.find((x) => x.id === 'magnitude_max')?.status).toBe('fail');
  });

  it('power_threat_ratio 판정: 표본 20+ 웨이브의 80% 이상이 범위 안 + 비보스 중앙값 범위 안', () => {
    const ptrSpec = { ...spec, target_band: { ...spec.target_band, power_threat_ratio: [0.8, 1.25] } };
    // 웨이브 0~3 비보스 PTR 1.0, 웨이브 4 보스 PTR 0.8 (보스 범위 [0.6,1]) → 5/5 범위 안
    const mk = (bossPtr: number, w0: number): RunRec =>
      run({
        waves: [
          wave(0, { allyDps: w0 }),
          wave(1),
          wave(2),
          wave(3),
          wave(4, { boss: true, allyDps: bossPtr * 10 }),
        ],
      });
    const ok = { ...sims, greedy: file('greedy', Array.from({ length: 20 }, () => mk(0.8, 10))) };
    const m1 = computeMetrics(ptrSpec, ok);
    expect(m1.ptr_in_band_share).toBe(1);
    expect(m1.ptr_nonboss_median).toBe(1);
    expect(judge({ spec: ptrSpec, sims: ok, checks: okChecks, exclude: [], official: true }, m1).find((x) => x.id === 'power_threat_ratio')?.status).toBe('pass');
    // 웨이브 0 이 PTR 3.0, 보스가 1.2 → 3/5 = 0.6 < 0.8 → fail
    const bad = { ...sims, greedy: file('greedy', Array.from({ length: 20 }, () => mk(1.2, 30))) };
    const m2 = computeMetrics(ptrSpec, bad);
    expect(m2.ptr_in_band_share).toBeCloseTo(0.6, 10);
    expect(judge({ spec: ptrSpec, sims: bad, checks: okChecks, exclude: [], official: true }, m2).find((x) => x.id === 'power_threat_ratio')?.status).toBe('fail');
    // 표본 20 미만 웨이브만 있으면 n/a
    const few = { ...sims, greedy: file('greedy', [mk(0.8, 10)]) };
    expect(computeMetrics(ptrSpec, few).ptr_in_band_share).toBeNull();
  });

  it('빌드 다양성: optimal 승리 20+ 면 optimal 승리 런, 아니면 전체 봇 승리 런 기준', () => {
    const bSpec = { ...spec, target_band: { ...spec.target_band, top_build_share_max: 0.15 } };
    const wins = (bot: string, labels: string[]): RunRec[] => labels.map((b) => run({ bot, won: true, build: b }));
    const optLabels = Array.from({ length: 20 }, (_, i) => `b${i % 10}`); // 10종 균등 → top 0.1, entropy log2(10)
    const s1 = { ...sims, optimal: file('optimal', wins('optimal', optLabels)), greedy: file('greedy', wins('greedy', ['z', 'z'])) };
    const m1 = computeMetrics(bSpec, s1);
    expect(m1.build_entropy_source).toBe('optimal wins');
    expect(m1.top_build.share).toBeCloseTo(0.1, 10);
    expect(m1.build_entropy).toBeCloseTo(Math.log2(10), 10);
    expect(judge({ spec: bSpec, sims: s1, checks: okChecks, exclude: [], official: true }, m1).find((x) => x.id === 'top_build_share')?.status).toBe('pass');
    // optimal 승리 3 + greedy 승리 2 = 5 < 20 → 전체 봇 기준, 판정 n/a
    const s2 = { ...sims, optimal: file('optimal', wins('optimal', ['a', 'a', 'b'])), greedy: file('greedy', wins('greedy', ['a', 'c'])) };
    const m2 = computeMetrics(bSpec, s2);
    expect(m2.build_entropy_source).toBe('all-bot wins');
    expect(m2.top_build).toMatchObject({ label: 'a', share: 0.6, wins: 5 });
    expect(judge({ spec: bSpec, sims: s2, checks: okChecks, exclude: [], official: true }, m2).find((x) => x.id === 'top_build_share')?.status).toBe('na');
  });

  it('exclude 된 항목은 waived', () => {
    const m = computeMetrics(spec, sims);
    const v = judge({ spec, sims, checks: okChecks, exclude: ['winrate.greedy'], official: true }, m);
    expect(v.find((x) => x.id === 'winrate.greedy')?.status).toBe('waived');
  });
});

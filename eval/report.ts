// 판정 결과 → 마크다운 리포트
import type { Metrics, summarize } from './judge';
import type { Verdict } from './types';

export interface EvalResult {
  label: string;
  official: boolean;
  scale: number;
  seed: number;
  flags: string;
  exclude: string[];
  summary: ReturnType<typeof summarize>;
  verdicts: Verdict[];
  metrics: Metrics;
}

const n = (x: unknown, d = 3): string => (typeof x === 'number' ? (Number.isNaN(x) ? 'n/a' : x.toFixed(d)) : x === null || x === undefined ? 'n/a' : String(x));
const icon = (s: string): string => ({ pass: 'PASS', fail: 'FAIL', na: 'n/a', waived: 'WAIVED' })[s] ?? s;

export function renderMarkdown(r: EvalResult, prev: { label: string; verdicts: Verdict[]; metrics: Metrics } | null): string {
  const L: string[] = [];
  L.push(`# Eval — ${r.label}`);
  L.push('');
  L.push(`- 측정: ${r.official ? '**공식**' : '비공식'} (scale=${r.scale}, seed=${r.seed}, flags=${r.flags || '(default)'})`);
  L.push(`- 절대조건: **${r.summary.hardPass ? 'PASS' : 'FAIL'}** / target band: pass ${r.summary.targetPass}, fail ${r.summary.targetFail}, n/a ${r.summary.targetNa}`);
  if (r.exclude.length) L.push(`- 판정 제외(WAIVERS): ${r.exclude.join(', ')}`);
  L.push('');
  L.push('## 판정');
  L.push('');
  L.push('| 그룹 | 항목 | 값 | 기대 | 판정 | 비고 |');
  L.push('|---|---|---|---|---|---|');
  for (const v of r.verdicts) L.push(`| ${v.group} | ${v.id} | ${n(v.value)} | ${v.expect} | ${icon(v.status)} | ${v.note ?? ''} |`);
  L.push('');
  L.push('## 봇별');
  L.push('');
  L.push('| 봇 | 런 | 승률 | 95% CI | 평균 클리어 웨이브 | run_minutes 중앙값 | dry_streak p90 |');
  L.push('|---|---|---|---|---|---|---|');
  for (const [b, w] of Object.entries(r.metrics.winrate)) {
    L.push(
      `| ${b} | ${w.n} | ${n(w.rate)} | [${n(w.ci[0])}, ${n(w.ci[1])}] | ${n(r.metrics.avg_waves[b], 2)} | ${n(r.metrics.run_minutes_median[b], 2)} | ${n(r.metrics.dry_streak_p90[b], 0)} |`,
    );
  }
  L.push('');
  L.push('## power_threat_ratio 곡선 (greedy, 웨이브별 중앙값)');
  L.push('');
  L.push('| 웨이브 | 보스 | n | 중앙값 |');
  L.push('|---|---|---|---|');
  for (const p of r.metrics.ptr) L.push(`| ${p.wave + 1} | ${p.boss ? 'B' : ''} | ${p.n} | ${n(p.median, 2)} |`);
  L.push('');
  L.push('## skill_winrate_delta (greedy)');
  L.push('');
  const swd = Object.entries(r.metrics.skill_winrate_delta);
  if (swd.length === 0) L.push('(대상 없음)');
  else {
    L.push('| 콘텐츠 | 채택 런 | 델타 |');
    L.push('|---|---|---|');
    for (const [k, v] of swd) L.push(`| ${k} | ${v.n} | ${n(v.delta)} |`);
  }
  L.push('');
  L.push('## 기타');
  L.push('');
  L.push(`- build_entropy: ${n(r.metrics.build_entropy)} bits (${r.metrics.build_entropy_source}), top build: ${r.metrics.top_build.label ?? '-'} ${n(r.metrics.top_build.share)}`);
  const d = r.metrics.decision_spread;
  L.push(`- decision_spread: n=${d.n}, median=${n(d.medianSpread, 4)}, meaningless share=${n(d.meaninglessShare)}, dominant=${d.dominantKey ?? '-'} ${n(d.dominantShare)}`);
  L.push(`- magnitude_max: ${n(r.metrics.magnitude_max, 1)}, crashes: ${r.metrics.crashes}, infinite_loops: ${r.metrics.infinite_loops}`);
  if (r.metrics.content) L.push(`- content: ${JSON.stringify(r.metrics.content)}`);

  if (prev) {
    L.push('');
    L.push(`## 비교: ${prev.label} → ${r.label}`);
    L.push('');
    L.push('| 항목 | 이전 | 현재 | 이전 판정 | 현재 판정 |');
    L.push('|---|---|---|---|---|');
    for (const v of r.verdicts) {
      const p = prev.verdicts.find((x) => x.id === v.id);
      const changed = !p || p.status !== v.status || p.value !== v.value;
      if (changed) L.push(`| ${v.id} | ${n(p?.value)} | ${n(v.value)} | ${icon(p?.status ?? 'na')} | ${icon(v.status)} |`);
    }
  }
  L.push('');
  return L.join('\n');
}

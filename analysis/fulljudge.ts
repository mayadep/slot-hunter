// advisory: 나눠 돌린 sim 결과 3개를 eval 의 계산 함수로 판정해 출력한다 (eval 은 읽기만. 공식 판정 아님: 결정론/테스트 검사 생략).
// 사용: tsx analysis/fulljudge.ts <random.json> <greedy.json> <optimal.json>
import { readFileSync } from 'node:fs';
import YAML from 'yaml';
import { computeMetrics, judge, summarize, type EvalInput } from '../eval/judge';
import type { SimFile } from '../eval/types';

const [r, g, o] = process.argv.slice(2).map((f) => JSON.parse(readFileSync(f, 'utf8')) as SimFile);
const spec = YAML.parse(readFileSync('spec/target-spec.yaml', 'utf8'));
const sims = { random: r, greedy: g, optimal: o } as EvalInput['sims'];
const metrics = computeMetrics(spec, sims);
const verdicts = judge({ spec, sims, checks: { determinism: { ok: true, compared: 0, mismatches: 0 }, tests: null, perfRandomMsPerRun: 0 }, exclude: [], official: false }, metrics);
console.log(summarize(verdicts));
for (const v of verdicts) if (v.group === 'target' || v.group === 'optimize' || v.group === 'hard') console.log(`${v.status.padEnd(5)} ${v.id.padEnd(30)} ${String(v.value).padEnd(22)} ${v.note ?? ''}`);
console.log(JSON.stringify((metrics as unknown as { skillWinrateDelta?: unknown; buildDist?: unknown }).skillWinrateDelta ?? ''));
const builds: Record<string, number> = {};
for (const x of o?.records ?? []) if ((x as { won: boolean }).won) { const k = (x as unknown as { build: string }).build; builds[k] = (builds[k] ?? 0) + 1; }
console.log(Object.entries(builds).sort((a, b) => b[1] - a[1]).slice(0, 6));

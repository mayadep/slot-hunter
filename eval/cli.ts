// npm run eval [-- --scale=0.1] [--flags=a,b] [--label=x] [--exclude=id,..] [--compare=reports/x.json]
//                [--seed=S] [--skip-tests] [--bots=random,greedy,optimal] [--bot-params=optimal:k=v;greedy:k=v]
// spec/target-spec.yaml 을 읽어 봇별 시뮬레이션(sim CLI)을 돌리고, 메트릭 계산 + spec 대조 판정 결과를
// reports/eval-<label>.{md,json} 과 reports/latest.{md,json} 에 쓴다.
// 공식 측정 = scale 1, 고정 시드, 테스트 포함, 봇 3종, 옵션 없음.
import { spawnSync, type SpawnSyncReturns } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';
import { BOTS, computeMetrics, judge, summarize, type BotName, type EvalInput, type HarnessChecks, type Metrics } from './judge';
import { renderMarkdown } from './report';
import type { SimFile, Verdict } from './types';

const ROOT = process.cwd();
const DEFAULT_SEED = 20261202;
const DETERMINISM_RUNS = 200;

function parseArgs(argv: string[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const a of argv) {
    const m = /^--([\w-]+)(?:=(.*))?$/.exec(a);
    if (m && m[1]) out[m[1]] = m[2] ?? 'true';
  }
  return out;
}

/** node_modules 의 JS 진입점을 현재 node 로 직접 실행 (shell 미사용) */
function nodeScript(rel: string, args: string[]): SpawnSyncReturns<string> {
  const entry = path.join(ROOT, 'node_modules', ...rel.split('/'));
  if (!existsSync(entry)) throw new Error(`missing ${entry}`);
  return spawnSync(process.execPath, [entry, ...args], { cwd: ROOT, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
}

function runSim(bot: string, runs: number, seed: number, out: string, extra: string[]): SimFile {
  const args = ['src/sim/cli.ts', `--bot=${bot}`, `--runs=${runs}`, `--seed=${seed}`, `--out=${out}`, '--quiet', ...extra];
  const r = nodeScript('tsx/dist/cli.mjs', args);
  if (r.status !== 0) throw new Error(`sim failed (${bot}): ${r.stderr || r.stdout}`);
  process.stdout.write(r.stdout);
  return JSON.parse(readFileSync(out, 'utf8')) as SimFile;
}

function runTests(): HarnessChecks['tests'] {
  const r = nodeScript('vitest/vitest.mjs', ['run']);
  const text = `${r.stdout}\n${r.stderr}`.replace(new RegExp(`${String.fromCharCode(27)}\\[[0-9;]*m`, 'g'), '');
  const line = text.split('\n').find((l) => /^\s*Tests\s+/.test(l))?.trim() ?? `exit ${r.status}`;
  return { ok: r.status === 0, summary: line };
}

function parseBotParams(s: string | undefined): Record<string, string> {
  // "optimal:rollouts=4,depth=2;greedy:samples=2" → { optimal: 'rollouts=4,depth=2', greedy: 'samples=2' }
  const out: Record<string, string> = {};
  if (!s) return out;
  for (const part of s.split(';')) {
    const [bot, kv] = part.split(':');
    if (bot && kv) out[bot] = kv;
  }
  return out;
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  const spec = YAML.parse(readFileSync(path.join(ROOT, 'spec', 'target-spec.yaml'), 'utf8'));
  const scale = Number(args.scale ?? 1);
  const seed = Number(args.seed ?? DEFAULT_SEED);
  const bots = (args.bots ? args.bots.split(',') : [...BOTS]).filter((b): b is BotName => (BOTS as readonly string[]).includes(b));
  const botParams = parseBotParams(args['bot-params']);
  const exclude = (args.exclude ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  const label = args.label ?? new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const official = scale === 1 && seed === DEFAULT_SEED && !args['skip-tests'] && bots.length === BOTS.length && !args['bot-params'];
  const flagArgs = args.flags ? [`--flags=${args.flags}`] : [];
  const simDir = path.join(ROOT, 'reports', 'sim');
  mkdirSync(simDir, { recursive: true });

  const sims: EvalInput['sims'] = {};
  for (const bot of bots) {
    const runs = Math.max(1, Math.round(Number(spec.sim?.runs_per_bot?.[bot] ?? 100) * scale));
    const extra = [...flagArgs, ...(botParams[bot] ? [`--bot-params=${botParams[bot]}`] : [])];
    sims[bot] = runSim(bot, runs, seed, path.join(simDir, `eval-${bot}.json`), extra);
  }

  // 결정론 + 성능: random 봇을 단일 스레드로 같은 시드 세트에서 다시 돌려 해시 비교 + 런당 ms 측정
  const detRuns = Math.min(DETERMINISM_RUNS, Math.max(1, Math.round(Number(spec.sim?.runs_per_bot?.random ?? 200) * scale)));
  const det = runSim('random', detRuns, seed, path.join(simDir, 'eval-determinism.json'), [...flagArgs, '--workers=1']);
  const base = sims.random?.records ?? runSim('random', detRuns, seed, path.join(simDir, 'eval-determinism-b.json'), flagArgs).records;
  let mismatches = 0;
  const compared = Math.min(det.records.length, base.length);
  for (let i = 0; i < compared; i++) if (det.records[i]?.hash !== base[i]?.hash) mismatches++;
  const perf = det.records.reduce((a, r) => a + r.ms, 0) / Math.max(1, det.records.length);

  const checks: HarnessChecks = {
    determinism: { ok: mismatches === 0, compared, mismatches },
    tests: args['skip-tests'] ? null : runTests(),
    perfRandomMsPerRun: perf,
  };

  const input: EvalInput = { spec, sims, checks, exclude, official };
  const metrics: Metrics = computeMetrics(spec, sims);
  const verdicts: Verdict[] = judge(input, metrics);
  const summary = summarize(verdicts);

  let compare: { label: string; verdicts: Verdict[]; metrics: Metrics } | null = null;
  if (args.compare) {
    const prev = JSON.parse(readFileSync(args.compare, 'utf8')) as { label: string; verdicts: Verdict[]; metrics: Metrics };
    compare = prev;
  }

  const result = {
    label,
    official,
    scale,
    seed,
    flags: args.flags ?? '',
    exclude,
    summary,
    verdicts,
    metrics,
    checks,
  };
  const outDir = path.join(ROOT, 'reports');
  const md = renderMarkdown(result, compare);
  writeFileSync(path.join(outDir, `eval-${label}.json`), JSON.stringify(result, null, 2));
  writeFileSync(path.join(outDir, `eval-${label}.md`), md);
  writeFileSync(path.join(outDir, 'latest.json'), JSON.stringify(result, null, 2));
  writeFileSync(path.join(outDir, 'latest.md'), md);

  console.log(`\n[eval] ${official ? 'OFFICIAL' : 'UNOFFICIAL'} label=${label} hard=${summary.hardPass ? 'PASS' : 'FAIL'} target pass=${summary.targetPass} fail=${summary.targetFail} n/a=${summary.targetNa}`);
  for (const v of verdicts) {
    if (v.group === 'optimize' || v.group === 'info') continue;
    console.log(`  ${v.status.padEnd(6)} ${v.group.padEnd(8)} ${v.id.padEnd(30)} ${String(v.value).padEnd(24)} ${v.expect}`);
  }
  console.log(`[eval] -> reports/eval-${label}.md`);
  if (!summary.hardPass) process.exitCode = 2;
}

main().catch((e: unknown) => {
  console.error(e);
  process.exit(1);
});

// npm run sim -- --bot=<random|greedy|optimal> --runs=<N> --seed=<S> [--flags=a,b,-c] [--workers=N] [--out=path] [--bot-params=k=v,...]
// 출력: JSON { meta, records: RunRecord[] }  (기본 경로 reports/sim/<bot>-<seed>-<runs>.json)
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { runBatch } from './batch';
import { contentStats, parseFlags } from './setup';
import { RECORD_SCHEMA } from './record';

function parseArgs(argv: string[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const a of argv) {
    const m = /^--([\w-]+)(?:=(.*))?$/.exec(a);
    if (m && m[1]) out[m[1]] = m[2] ?? 'true';
  }
  return out;
}

function parseParams(s: string | undefined): Record<string, number> | undefined {
  if (!s) return undefined;
  const out: Record<string, number> = {};
  for (const kv of s.split(',')) {
    const [k, v] = kv.split('=');
    if (k && v !== undefined) out[k] = Number(v);
  }
  return out;
}

export const DEFAULT_BASE_SEED = 20261202;

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  const bot = args.bot ?? 'random';
  const runs = Number(args.runs ?? 100);
  const baseSeed = Number(args.seed ?? DEFAULT_BASE_SEED);
  const flags = parseFlags(args.flags);
  const botParams = parseParams(args['bot-params']);
  const workers = args.workers !== undefined ? Number(args.workers) : undefined;
  const out = args.out ?? path.join('reports', 'sim', `${bot}-${baseSeed}-${runs}.json`);
  const quiet = args.quiet === 'true';

  const t0 = performance.now();
  let lastPct = -1;
  const records = await runBatch({
    bot,
    runs,
    baseSeed,
    flags,
    ...(botParams ? { botParams } : {}),
    ...(workers !== undefined ? { workers } : {}),
    onProgress: (d, n) => {
      const pct = Math.floor((d / n) * 10);
      if (!quiet && pct !== lastPct) {
        lastPct = pct;
        process.stderr.write(`\r[sim] ${bot} ${d}/${n}`);
      }
    },
  });
  if (!quiet) process.stderr.write('\n');
  const elapsed = performance.now() - t0;
  mkdirSync(path.dirname(out), { recursive: true });
  writeFileSync(
    out,
    JSON.stringify({
      meta: { schema: RECORD_SCHEMA, bot, runs, baseSeed, flags, botParams: botParams ?? {}, elapsedMs: elapsed, content: contentStats(flags) },
      records,
    }),
  );
  const wins = records.filter((r) => r.won).length;
  const crashes = records.filter((r) => r.crashed).length;
  const avgWaves = records.reduce((a, r) => a + r.wavesCleared, 0) / Math.max(1, records.length);
  const avgMs = records.reduce((a, r) => a + r.ms, 0) / Math.max(1, records.length);
  console.log(
    `[sim] bot=${bot} runs=${runs} seed=${baseSeed} win=${(wins / Math.max(1, runs)).toFixed(3)} avgWaves=${avgWaves.toFixed(2)} crashes=${crashes} ms/run=${avgMs.toFixed(2)} total=${(elapsed / 1000).toFixed(1)}s -> ${out}`,
  );
}

main().catch((e: unknown) => {
  console.error(e);
  process.exit(1);
});

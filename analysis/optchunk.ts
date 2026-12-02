// advisory: 고정 시드 세트의 일부 구간만 병렬 실행 (포그라운드 시간 제한 안에서 대량 측정을 나눠 돌리기 위함).
// 사용: tsx analysis/optchunk.ts <bot> <start> <end> <out.json>
// merge: tsx analysis/optchunk.ts merge <out.json> <part.json>...
import { readFileSync, writeFileSync } from 'node:fs';
import { cpus } from 'node:os';
import { Worker } from 'node:worker_threads';
import { DEFAULT_FLAGS, contentStats } from '../src/sim/setup';
import { runSeed } from '../src/sim/runner';
import { RECORD_SCHEMA, type RunRecord } from '../src/sim/record';

const SEED = 20261202;
const [a, b, c, ...rest] = process.argv.slice(2);

function save(out: string, bot: string, records: RunRecord[]): void {
  const meta = { schema: RECORD_SCHEMA, bot, runs: records.length, baseSeed: SEED, flags: DEFAULT_FLAGS, botParams: {}, elapsedMs: 0, content: contentStats(DEFAULT_FLAGS) };
  writeFileSync(out, JSON.stringify({ meta, records }));
  const wins = records.filter((r) => r.won).length;
  console.log(`bot=${bot} n=${records.length} win=${(wins / records.length).toFixed(3)} crashes=${records.filter((r) => r.crashed).length} -> ${out}`);
}

async function chunk(bot: string, start: number, end: number, out: string): Promise<void> {
  const items = Array.from({ length: end - start }, (_, k) => ({ idx: k, run: { bot, seed: runSeed(SEED, start + k), flags: DEFAULT_FLAGS } }));
  const n = Math.min(cpus().length - 1, items.length);
  const results: RunRecord[] = new Array<RunRecord>(items.length);
  await Promise.all(
    Array.from({ length: n }, (_, w) => new Promise<void>((resolve, reject) => {
      const worker = new Worker(new URL('../src/sim/worker.ts', import.meta.url), { workerData: { items: items.filter((_, i) => i % n === w) }, execArgv: process.execArgv });
      worker.on('message', (m: { type: string; idx: number; record: RunRecord }) => {
        if (m.type === 'record') results[m.idx] = m.record;
        else { void worker.terminate(); resolve(); }
      });
      worker.on('error', reject);
    })),
  );
  save(out, bot, results);
}

if (a === 'merge') {
  const parts = [c as string, ...rest].map((f) => JSON.parse(readFileSync(f, 'utf8')) as { meta: { bot: string }; records: RunRecord[] });
  save(b as string, parts[0]?.meta.bot ?? 'optimal', parts.flatMap((p) => p.records));
} else {
  void chunk(a as string, Number(b), Number(c), rest[0] as string);
}

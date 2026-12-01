// 병렬 배치 실행 (worker_threads). 결과는 런 번호 순으로 정렬되어 결정론적이다.
import { cpus } from 'node:os';
import { Worker } from 'node:worker_threads';
import { makeGame } from './setup';
import { runOne, runSeed, type RunSpec } from './runner';
import type { RunRecord } from './record';

export interface BatchOptions {
  bot: string;
  runs: number;
  baseSeed: number;
  flags: Record<string, boolean>;
  botParams?: Record<string, number>;
  workers?: number; // 1 이면 메인 스레드
  onProgress?: (done: number, total: number) => void;
}

export async function runBatch(opts: BatchOptions): Promise<RunRecord[]> {
  const runs: RunSpec[] = Array.from({ length: opts.runs }, (_, i) => ({
    bot: opts.bot,
    seed: runSeed(opts.baseSeed, i),
    flags: opts.flags,
    ...(opts.botParams ? { botParams: opts.botParams } : {}),
  }));
  const nWorkers = Math.max(1, Math.min(opts.workers ?? Math.max(1, cpus().length - 1), runs.length));
  if (nWorkers <= 1 || runs.length < 8) {
    const game = makeGame();
    const out: RunRecord[] = [];
    for (const r of runs) {
      out.push(runOne(game, r));
      opts.onProgress?.(out.length, runs.length);
    }
    return out;
  }
  // 라운드로빈 분배, 결과는 런 index 로 되돌려 놓는다
  const chunks: { idx: number; run: RunSpec }[][] = Array.from({ length: nWorkers }, () => []);
  runs.forEach((run, idx) => chunks[idx % nWorkers]?.push({ idx, run }));
  const results: (RunRecord | undefined)[] = new Array<RunRecord | undefined>(runs.length);
  let done = 0;
  await Promise.all(
    chunks.map(
      (chunk) =>
        new Promise<void>((resolve, reject) => {
          const w = new Worker(new URL('./worker.ts', import.meta.url), {
            workerData: { items: chunk },
            execArgv: process.execArgv,
          });
          w.on('message', (m: { type: string; idx?: number; record?: RunRecord }) => {
            if (m.type === 'record' && m.record && m.idx !== undefined) {
              results[m.idx] = m.record;
              opts.onProgress?.(++done, runs.length);
            } else if (m.type === 'done') {
              void w.terminate();
              resolve();
            }
          });
          w.on('error', reject);
          w.on('exit', (code) => {
            if (code !== 0 && code !== 1) reject(new Error(`worker exit ${code}`));
          });
        }),
    ),
  );
  return results.map((r, i) => {
    if (!r) throw new Error(`missing record for run ${i}`);
    return r;
  });
}

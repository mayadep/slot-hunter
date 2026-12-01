import { parentPort, workerData } from 'node:worker_threads';
import { makeGame } from './setup';
import { runOne, type RunSpec } from './runner';

interface Job {
  items: { idx: number; run: RunSpec }[];
}

const game = makeGame();
const job = workerData as Job;
for (const { idx, run } of job.items) {
  parentPort?.postMessage({ type: 'record', idx, record: runOne(game, run) });
}
parentPort?.postMessage({ type: 'done' });

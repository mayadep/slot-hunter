// advisory: skill_winrate_delta 의 생존 편향 확인. picks 는 최종 진형이라 오래 산 런일수록 희귀 유닛을 담을 기회가 많다.
// 도달 웨이브가 같은 하한 이상인 런끼리만 비교해 편차가 얼마나 줄어드는지 본다.
// 사용: tsx analysis/survivor.ts <greedy.json> [id]
import { readFileSync } from 'node:fs';
import type { RunRecord } from '../src/sim/record';

const runs = (JSON.parse(readFileSync(process.argv[2] as string, 'utf8')) as { records: RunRecord[] }).records;
const id = process.argv[3] ?? 'bomber';

for (const min of [0, 10, 20, 25]) {
  const pool = runs.filter((r) => r.wavesCleared >= min);
  const withIt = pool.filter((r) => r.picks.includes(id));
  const wr = (x: RunRecord[]): number => x.filter((r) => r.won).length / Math.max(1, x.length);
  console.log(
    `waves>=${String(min).padStart(2)} n=${pool.length} share=${(withIt.length / Math.max(1, pool.length)).toFixed(3)} ` +
      `win=${wr(pool).toFixed(3)} with=${wr(withIt).toFixed(3)} delta=${(wr(withIt) - wr(pool)).toFixed(3)}`,
  );
}

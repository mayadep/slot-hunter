// advisory: optimal 결정 시점에서 최선으로 고른 행동 유형 분포 (서약/전직 선택 쏠림 진단)
import { readFileSync } from 'node:fs';

const f = JSON.parse(readFileSync(process.argv[2] as string, 'utf8')) as { records: { decisions: { bestType: string; best: string }[] }[] };
const types: Record<string, number> = {};
const picks: Record<string, number> = {};
for (const r of f.records) {
  for (const d of r.decisions) {
    types[d.bestType] = (types[d.bestType] ?? 0) + 1;
    if (d.bestType === 'vow' || d.bestType === 'evolve') picks[d.best] = (picks[d.best] ?? 0) + 1;
  }
}
console.log(types);
console.log(picks);

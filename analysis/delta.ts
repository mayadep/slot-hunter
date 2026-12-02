// advisory: greedy sim 결과에서 콘텐츠별 승률 편차, 최다 승리 빌드 비율을 빠르게 본다.
import { readFileSync } from 'node:fs';

interface R { won: boolean; picks: string[]; build: string }
const rs = (JSON.parse(readFileSync(process.argv[2] as string, 'utf8')) as { records: R[] }).records;
const wr = (x: R[]): number => x.filter((r) => r.won).length / Math.max(1, x.length);
const overall = wr(rs);
console.log('win', overall.toFixed(3));
for (const id of [...new Set(rs.flatMap((r) => r.picks))].sort()) {
  const w = rs.filter((r) => r.picks.includes(id));
  console.log(id.padEnd(8), 'share', (w.length / rs.length).toFixed(3), 'delta', (wr(w) - overall).toFixed(3));
}
const builds: Record<string, number> = {};
const wins = rs.filter((r) => r.won);
for (const r of wins) builds[r.build] = (builds[r.build] ?? 0) + 1;
console.log(Object.entries(builds).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, v]) => `${k} ${(v / wins.length).toFixed(3)}`).join(', '));

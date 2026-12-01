// advisory: sim 결과 파일에서 승률/dry_streak p90/평균 웨이브 요약 (판정에 쓰지 않음)
import { readFileSync } from 'node:fs';

interface Rec {
  spinGains: boolean[];
  won?: boolean;
  win?: boolean;
}
const f = JSON.parse(readFileSync(process.argv[2] as string, 'utf8')) as { runs?: Rec[]; records?: Rec[] } | Rec[];
const recs: Rec[] = Array.isArray(f) ? f : (f.runs ?? f.records ?? []);
const mx = (g: boolean[]): number => {
  let m = 0;
  let c = 0;
  for (const x of g) {
    c = x ? 0 : c + 1;
    m = Math.max(m, c);
  }
  return m;
};
const d = recs.map((r) => mx(r.spinGains)).sort((a, b) => a - b);
const win = recs.filter((r) => r.won ?? r.win).length / recs.length;
const total = recs.reduce((a, r) => a + r.spinGains.length, 0);
const gains = recs.reduce((a, r) => a + r.spinGains.filter(Boolean).length, 0);
console.log({ n: recs.length, win, p50: d[Math.floor(d.length * 0.5)], p90: d[Math.floor(d.length * 0.9)], gainRate: gains / total });

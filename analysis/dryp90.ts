// advisory: 런별 최대 무소득 연속 스핀의 p90 (eval 의 dry_streak 근사)
import { readFileSync } from 'node:fs';

interface Rec {
  spinGains: boolean[];
}
const f = JSON.parse(readFileSync(process.argv[2] as string, 'utf8')) as { records: Rec[] };
const m = f.records.map((r) => {
  let c = 0;
  let mx = 0;
  for (const x of r.spinGains) {
    c = x ? 0 : c + 1;
    mx = Math.max(mx, c);
  }
  return mx;
});
m.sort((a, b) => a - b);
console.log('maxstreak p50', m[Math.floor(m.length * 0.5)], 'p90', m[Math.floor(m.length * 0.9)]);

// advisory: sim 결과 요약 (승률, 평균 웨이브, dry p90)
import { readFileSync } from 'node:fs';
const f = JSON.parse(readFileSync(process.argv[2] as string, 'utf8')) as { records: Record<string, unknown>[] };
const rs = f.records;
const keys = Object.keys(rs[0] ?? {});
const win = rs.filter((r) => r.won === true || r.victory === true).length;
console.log('keys', keys.join(','));
console.log('n', rs.length, 'win', win, (win / rs.length).toFixed(3));
const m = rs.map((r) => { let c = 0, mx = 0; for (const x of r.spinGains as boolean[]) { c = x ? 0 : c + 1; mx = Math.max(mx, c); } return mx; }).sort((a, b) => a - b);
console.log('dry p90', m[Math.floor(m.length * 0.9)]);

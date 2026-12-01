// advisory: 긴 무소득 구간이 런의 어느 지점(비율)에서 끝나는지 분포
import { readFileSync } from 'node:fs';

interface Rec {
  spinGains: boolean[];
  won?: boolean;
}
const f = JSON.parse(readFileSync(process.argv[2] as string, 'utf8')) as { runs?: Rec[]; records?: Rec[] } | Rec[];
const recs: Rec[] = Array.isArray(f) ? f : (f.runs ?? f.records ?? []);
const hist: Record<string, number> = {};
for (const r of recs) {
  const g = r.spinGains;
  let c = 0;
  let m = 0;
  let end = 0;
  g.forEach((x, i) => {
    c = x ? 0 : c + 1;
    if (c > m) {
      m = c;
      end = i;
    }
  });
  if (m >= 15) {
    const k = `len${m >= 25 ? '25+' : '15-24'} endFrac=${(end / g.length).toFixed(1)} won=${String(r.won)}`;
    hist[k] = (hist[k] ?? 0) + 1;
  }
}
console.log(hist);

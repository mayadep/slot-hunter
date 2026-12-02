// advisory: optimal 결정의 spread 를 웨이브 구간·최선 행동 종류·승패별로 쪼개 본다 (decision_spread 진단용).
// 사용: tsx analysis/spread.ts <optimal.json>...
import { readFileSync } from 'node:fs';
import type { RunRecord } from '../src/sim/record';

const runs = process.argv.slice(2).flatMap((f) => (JSON.parse(readFileSync(f, 'utf8')) as { records: RunRecord[] }).records);

interface Row { spread: number; band: string; type: string; boss: string; won: string }
const rows: Row[] = runs.flatMap((r) =>
  r.decisions.map((d) => ({
    spread: d.spread,
    band: `wave ${Math.floor(d.wave / 5) * 5 + 1}-${Math.floor(d.wave / 5) * 5 + 5}`,
    type: d.bestType,
    boss: d.wave % 10 >= 7 ? '보스 전 3웨이브 이내' : '그 외',
    won: r.won ? '승리 런' : '패배 런',
  })),
);

function table(key: 'band' | 'type' | 'boss' | 'won'): void {
  const by = new Map<string, number[]>();
  for (const r of rows) by.set(r[key], [...(by.get(r[key]) ?? []), r.spread]);
  console.log(`--- ${key}`);
  for (const [k, xs] of [...by.entries()].sort((a, b) => a[0].localeCompare(b[0], 'ko', { numeric: true }))) {
    xs.sort((a, b) => a - b);
    const q = (p: number): string => (xs[Math.floor((xs.length - 1) * p)] ?? 0).toFixed(4);
    const big = xs.filter((x) => x >= 0.02).length / xs.length;
    console.log(`${k.padEnd(20)} n=${String(xs.length).padStart(5)} p50=${q(0.5)} p90=${q(0.9)} >=.02: ${big.toFixed(3)}`);
  }
}

console.log(`runs=${runs.length} decisions=${rows.length}`);
table('band');
table('type');
table('boss');
table('won');

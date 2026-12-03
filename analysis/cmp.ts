// advisory: 같은 시드 세트의 sim 결과 두 개를 런 단위로 비교한다 (승수, 결과가 달라진 런 수).
// 사용: tsx analysis/cmp.ts <base.json> <new.json>
import { readFileSync } from 'node:fs';
import type { RunRecord } from '../src/sim/record';

const [a = [], b = []] = process.argv.slice(2).map((f) => (JSON.parse(readFileSync(f, 'utf8')) as { records: RunRecord[] }).records);
const base = new Map(a.map((r) => [r.seed, r]));
const pairs = b.flatMap((r) => {
  const o = base.get(r.seed);
  return o ? [{ o, r }] : [];
});
const count = (f: (p: (typeof pairs)[number]) => boolean): number => pairs.filter(f).length;
console.log(
  `paired=${pairs.length} baseWins=${count((p) => p.o.won)} newWins=${count((p) => p.r.won)} differ=${count((p) => p.o.hash !== p.r.hash)} lostToWon=${count((p) => !p.o.won && p.r.won)} wonToLost=${count((p) => p.o.won && !p.r.won)}`,
);

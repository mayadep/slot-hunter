// advisory: greedy sim 결과로 power_threat 통과 비율/비보스 중앙값과 요약 지표를 본다 (eval 계산 함수를 읽기만).
// 사용: tsx analysis/ptr.ts <greedy.json> [random.json]
import { readFileSync } from 'node:fs';
import { earlyDeathRate, maxDryStreak, median, powerThreatCurve, quantile, skillWinrateDelta, winrate } from '../eval/metrics';
import type { RunRec } from '../eval/types';

const load = (f: string): RunRec[] => (JSON.parse(readFileSync(f, 'utf8')) as { records: RunRec[] }).records;
const g = load(process.argv[2] as string);
const eligible = powerThreatCurve(g).filter((p) => p.n >= 20);
const inBand = eligible.filter((p) => p.median >= (p.boss ? 0.6 : 0.8) && p.median <= (p.boss ? 1 : 1.25));
console.log('greedy win', winrate(g).rate, 'early_death', earlyDeathRate(g), 'dry p90', quantile(g.map((r) => maxDryStreak(r.spinGains)), 0.9));
console.log('ptr share', (inBand.length / eligible.length).toFixed(3), 'nonboss median', median(eligible.filter((p) => !p.boss).map((p) => p.median)).toFixed(3));
console.log(eligible.map((p) => `${p.wave + 1}:${p.median.toFixed(2)}`).join(' '));
console.log(JSON.stringify(skillWinrateDelta(g)));
if (process.argv[3]) console.log('random win', winrate(load(process.argv[3])).rate);

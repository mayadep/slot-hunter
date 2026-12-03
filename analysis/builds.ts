// advisory: optimal 부분 측정들의 승률과 최다 승리 빌드 비율.
// 사용: tsx analysis/builds.ts <part.json>...
import { readFileSync } from 'node:fs';
import { entropy, topShare } from '../eval/metrics';
import type { RunRec } from '../eval/types';

const rs = process.argv.slice(2).flatMap((f) => (JSON.parse(readFileSync(f, 'utf8')) as { records: RunRec[] }).records);
const wins = rs.filter((r) => r.won).map((r) => r.build);
const top = topShare(wins);
console.log('n', rs.length, 'win', (wins.length / rs.length).toFixed(3), 'top', top.label, top.share.toFixed(3), 'entropy', entropy(wins).toFixed(2));

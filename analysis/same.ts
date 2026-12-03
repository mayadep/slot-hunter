// advisory: 두 sim 결과의 런 기록이 실행 시간(ms)을 빼고 완전히 같은지 확인 (순수 정리 변경의 검증용)
// 사용: tsx analysis/same.ts <before.json> <after.json>
import { readFileSync } from 'node:fs';

const load = (f: string): string[] =>
  (JSON.parse(readFileSync(f, 'utf8')) as { records: Record<string, unknown>[] }).records.map((r) => JSON.stringify(r, (k, v: unknown) => (k === 'ms' ? undefined : v)));
const a = load(process.argv[2] as string);
const b = load(process.argv[3] as string);
const diff = a.filter((x, i) => x !== b[i]).length;
console.log(`before=${a.length} after=${b.length} different=${diff}`);

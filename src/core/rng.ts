// 시드 기반 RNG. core 의 모든 랜덤은 이 모듈을 통과한다.
// 상태는 plain object 라서 structuredClone / JSON 직렬화가 가능하다.

export interface RngStream {
  s: number; // uint32 내부 상태
}

/** 32비트 정수 해시 (splitmix32 변형). 시드 파생에 사용. */
export function hash32(a: number, b = 0): number {
  let h = (a ^ Math.imul(b + 0x9e3779b9, 0x85ebca6b)) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x7feb352d) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 0x846ca68b) >>> 0;
  h = (h ^ (h >>> 16)) >>> 0;
  return h;
}

/** 문자열 → uint32 (FNV-1a). 스트림 라벨 파생용. */
export function hashString(str: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

export function makeStream(seed: number, label = ''): RngStream {
  return { s: hash32(seed >>> 0, hashString(label)) };
}

/** mulberry32. [0, 1) */
export function next(r: RngStream): number {
  r.s = (r.s + 0x6d2b79f5) | 0;
  let t = r.s;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/** [0, n) 정수 */
export function int(r: RngStream, n: number): number {
  return Math.floor(next(r) * n);
}

export function chance(r: RngStream, p: number): boolean {
  return next(r) < p;
}

export function pick<T>(r: RngStream, arr: readonly T[]): T {
  if (arr.length === 0) throw new Error('rng.pick: empty array');
  return arr[int(r, arr.length)] as T;
}

/** 가중치 선택. 가중치 합이 0 이하면 첫 원소. */
export function weighted<T>(r: RngStream, items: readonly T[], weight: (t: T) => number): T {
  let total = 0;
  for (const it of items) total += Math.max(0, weight(it));
  if (items.length === 0) throw new Error('rng.weighted: empty array');
  if (total <= 0) return items[0] as T;
  let x = next(r) * total;
  for (const it of items) {
    x -= Math.max(0, weight(it));
    if (x < 0) return it;
  }
  return items[items.length - 1] as T;
}

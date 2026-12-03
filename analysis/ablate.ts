// 아이템 ablation (진단 전용, 판정에 쓰지 않음): 아이템 하나를 상점 풀에서 뺀 게임을 같은 시드로 돌린다.
// npx tsx analysis/ablate.ts <아이템 id | none> [runs]
// 한계: 풀이 줄면 상점 진열도 같이 바뀌므로 "그 아이템의 효과"만 떼어낸 값은 아니다.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { ITEMS } from '../src/content/items';
import { runOne, runSeed } from '../src/sim/runner';
import { DEFAULT_FLAGS, makeGame } from '../src/sim/setup';
import { ALL_SYSTEMS } from '../src/systems/index';
import { ITEMS_ID, ITEMS_PARAMS, makeItems } from '../src/systems/items';

const BASE_SEED = 20261202; // sim 의 기본 시드와 같다
const drop = process.argv[2] ?? 'none';
const runs = Number(process.argv[3] ?? 600);
if (drop !== 'none' && !ITEMS.some((i) => i.id === drop)) throw new Error(`unknown item ${drop}`);
const pool = ITEMS.filter((i) => i.id !== drop);
const game = makeGame(ALL_SYSTEMS.map((s) => (s.id === ITEMS_ID ? makeItems({ ...ITEMS_PARAMS, pool }) : s)));

const records = Array.from({ length: runs }, (_, i) => runOne(game, { bot: 'greedy', seed: runSeed(BASE_SEED, i), flags: DEFAULT_FLAGS }));
const won = records.map((r) => (r.won ? 1 : 0));
const mean = (xs: number[]): number => xs.reduce((a, b) => a + b, 0) / xs.length;
writeFileSync(`scratch/ablate-${drop}.json`, JSON.stringify({ drop, won, waves: records.map((r) => r.wavesCleared) }));
console.log(`drop=${drop} runs=${runs} win=${mean(won).toFixed(3)} avgWaves=${mean(records.map((r) => r.wavesCleared)).toFixed(2)} crashes=${records.filter((r) => r.crashed).length}`);
// 먼저 돌려 둔 none 결과가 있으면 시드별로 짝지어 비교한다
if (drop !== 'none' && existsSync('scratch/ablate-none.json')) {
  const base = (JSON.parse(readFileSync('scratch/ablate-none.json', 'utf8')) as { won: number[] }).won;
  if (base.length === won.length) {
    const lost = won.filter((w, i) => !w && base[i]).length;
    const gained = won.filter((w, i) => w && !base[i]).length;
    console.log(`  none 대비: 승→패 ${lost}, 패→승 ${gained}, 차이 ${((gained - lost) / runs).toFixed(3)} ± ${((1.96 * Math.sqrt(gained + lost)) / runs).toFixed(3)}`);
  }
}

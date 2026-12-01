// 웨이브 생성. 런 시드 + 웨이브 index 만으로 결정된다 (플레이어 행동과 무관 → 미리보기/예고 가능, 공정 비교).
import { hash32, int, makeStream, weighted } from './rng';
import type { ContentDB, EnemyDef, SpawnEntry, WavePlan } from './types';

export function totalWaves(db: ContentDB): number {
  return db.rules.acts * db.rules.wavesPerAct;
}

export function isBossWave(db: ContentDB, wave: number): boolean {
  return wave % db.rules.wavesPerAct === db.rules.wavesPerAct - 1;
}

export function planWave(db: ContentDB, runSeed: number, wave: number): WavePlan {
  const rng = makeStream(hash32(runSeed, wave + 1), 'wave');
  const w = db.waves;
  const boss = isBossWave(db, wave);
  const act = Math.floor(wave / db.rules.wavesPerAct);
  const pool: EnemyDef[] = Object.values(db.enemies)
    .filter((e) => !e.boss && e.minWave <= wave)
    .sort((a, b) => (a.id < b.id ? -1 : 1));
  let budget = w.budgetBase + w.budgetPerWave * wave;
  const list: string[] = [];
  if (boss) {
    const bosses = Object.values(db.enemies)
      .filter((e) => e.boss)
      .sort((a, b) => (a.id < b.id ? -1 : 1));
    const b = bosses[act % Math.max(1, bosses.length)];
    if (b) list.push(b.id);
    budget = Math.floor(budget * w.bossEscort);
  }
  // 예산 소진까지 무작위 구성. 비싼 적일수록 덜 나오게 1/cost 가중
  let guard = 0;
  while (budget > 0 && guard++ < 500) {
    const affordable = pool.filter((e) => e.cost <= budget);
    if (affordable.length === 0) break;
    const e = weighted(rng, affordable, (x) => 1 / x.cost);
    list.push(e.id);
    budget -= e.cost;
  }
  const window = w.spawnWindowBase + w.spawnWindowPerWave * wave;
  const spawns: SpawnEntry[] = list.map((enemy, i) => {
    const def = db.enemies[enemy];
    // 보스는 첫 틱 이후 중앙 레인에서 등장 (예측 가능한 위협)
    if (def?.boss) return { enemy, lane: 1, tick: Math.floor(window / 3) };
    return { enemy, lane: int(rng, 3), tick: i === 0 ? 0 : int(rng, window) };
  });
  spawns.sort((a, b) => a.tick - b.tick || a.lane - b.lane || (a.enemy < b.enemy ? -1 : a.enemy > b.enemy ? 1 : 0));
  return {
    index: wave,
    boss,
    spawns,
    hpMult: 1 + w.hpGrowthPerWave * wave,
    atkMult: 1 + w.atkGrowthPerWave * wave,
  };
}

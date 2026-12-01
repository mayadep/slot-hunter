// 봇 공용 휴리스틱. 관측(공개 정보)과 콘텐츠 데이터(공개)만 사용한다.
import { levelMult, observe, type Game, type Observation, type RunState } from '../core/index';

/** 다음 웨이브 적 총 HP 추정 (공개 정보: 다음 웨이브 구성 + 콘텐츠 수치) */
export function nextWaveHp(game: Game, obs: Observation): number {
  const db = game.db;
  const mult = 1 + db.waves.hpGrowthPerWave * obs.nextWave.index;
  let hp = 0;
  for (const [id, n] of Object.entries(obs.nextWave.enemies)) hp += (db.enemies[id]?.hp ?? 0) * n * mult;
  return hp;
}

/** 진형 점수: 유닛 전투력 + 레인 커버리지(각 레인에 막는 유닛이 있는가) */
export function boardPower(game: Game, obs: Observation): number {
  const db = game.db;
  let power = 0;
  const laneHasBlocker = [false, false, false];
  const laneUnits = [0, 0, 0];
  for (let i = 0; i < obs.board.length; i++) {
    const cell = obs.board[i];
    if (!cell) continue;
    const def = db.units[cell.unit];
    if (!def) continue;
    const m = levelMult(db, cell.level);
    const row = Math.floor(i / 3);
    const col = i % 3;
    laneUnits[row] = (laneUnits[row] ?? 0) + 1;
    const dps = def.atk / (def.cooldown / db.rules.ticksPerSecond); // heal 이면 초당 회복량
    // 전열 적합 역할이 전열에 있으면 가산, 후열 적합 역할이 후열에 있으면 가산
    let fit = 1;
    if ((def.role === 'tank' || def.role === 'melee') && col === 2) fit = 1.3;
    if ((def.role === 'ranged' || def.role === 'support') && col === 0) fit = 1.2;
    power += m * fit * (def.hp / 10 + dps);
    if (def.role === 'tank' || def.role === 'melee') laneHasBlocker[row] = true;
  }
  let coverage = 0;
  for (let r = 0; r < 3; r++) {
    if ((laneUnits[r] ?? 0) > 0) coverage += 1;
    if (laneHasBlocker[r]) coverage += 1;
  }
  return power * (0.5 + coverage / 6);
}

/** 상태 가치 추정 [0,1]: 승리 1, 패배 0, 그 외 진행도·라이프·전력 대비 위협 */
export function stateValue(game: Game, s: RunState): number {
  if (s.phase === 'won') return 1;
  if (s.phase === 'lost') return 0;
  const obs = observe(game, s);
  const progress = obs.wave / obs.totalWaves;
  const life = obs.lives / game.db.rules.lives;
  const threat = nextWaveHp(game, obs);
  const ratio = boardPower(game, obs) / Math.max(1, threat / 10);
  const strength = ratio / (1 + ratio);
  return Math.min(0.99, 0.15 + 0.35 * progress + 0.2 * life + 0.3 * strength);
}

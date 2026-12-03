// 틱 기반 오토배틀. 레인 = board row, 유닛 x = 열 위치. 적은 x=laneLength 에서 왼쪽(기지, x=0)으로 진군.
// 결정론: 모든 랜덤은 BattleState.rng 를 통과. 반복 순서는 배열 순서로 고정.
import { int, type RngStream } from './rng';
import type {
  BattleEvent,
  BattleState,
  Board,
  ContentDB,
  EnemyDef,
  EnemyEntity,
  UnitEntity,
  WavePlan,
} from './types';

export interface BattleOptions {
  recordEvents?: boolean;
  /** 남은 라이프. 누수가 이 값에 도달하면 전투 즉시 종료 */
  lives: number;
}

export const levelMult = (db: ContentDB, level: number): number => 1 + (level - 1) * db.rules.levelScale;

export function createBattle(db: ContentDB, board: Board, plan: WavePlan, rng: RngStream, opts: BattleOptions): BattleState {
  const units: UnitEntity[] = [];
  let magnitudeMax = 0;
  for (let i = 0; i < board.length; i++) {
    const cell = board[i];
    if (!cell) continue;
    const def = db.units[cell.unit];
    if (!def) throw new Error(`unknown unit ${cell.unit}`);
    const m = levelMult(db, cell.level);
    const row = Math.floor(i / 3);
    const col = i % 3;
    const u: UnitEntity = {
      cell: i,
      row,
      col,
      def: def.id,
      level: cell.level,
      x: db.rules.columnX[col as 0 | 1 | 2],
      hp: def.hp * m,
      maxHp: def.hp * m,
      atk: def.atk * m,
      cd: 0,
      alive: true,
      counter: 0,
      fx: {},
    };
    magnitudeMax = Math.max(magnitudeMax, u.maxHp, u.atk);
    units.push(u);
  }
  return {
    plan,
    tick: 0,
    units,
    enemies: [],
    nextSpawn: 0,
    nextEnemyId: 1,
    leaked: 0,
    done: false,
    hitTickCap: false,
    rng,
    events: [],
    recordEvents: opts.recordEvents ?? false,
    magnitudeMax,
    livesAtStart: opts.lives,
  };
}

function emit(b: BattleState, ev: BattleEvent): void {
  if (b.recordEvents) b.events.push(ev);
}

function spawnEnemy(db: ContentDB, b: BattleState, defId: string, lane: number, x: number, summon: boolean): EnemyEntity {
  const def = db.enemies[defId];
  if (!def) throw new Error(`unknown enemy ${defId}`);
  const hp = def.hp * b.plan.hpMult;
  const e: EnemyEntity = {
    id: b.nextEnemyId++,
    def: defId,
    lane,
    x,
    hp,
    maxHp: hp,
    atk: def.atk * b.plan.atkMult,
    cd: 0,
    alive: true,
    slowTicks: 0,
    slowFactor: 1,
    stunTicks: 0,
    leapt: false,
    ammo: def.params.ammo ?? 0,
    timerA: 0,
    timerB: 0,
    summoned: 0,
    shield: 0,
  };
  b.magnitudeMax = Math.max(b.magnitudeMax, e.maxHp, e.atk);
  b.enemies.push(e);
  emit(b, { t: summon ? 'summon' : 'spawn', tick: b.tick, enemy: e.id });
  return e;
}

/** 레인에서 적보다 왼쪽(기지 쪽)에 있는 가장 앞 유닛 */
function findBlocker(b: BattleState, lane: number, x: number): UnitEntity | null {
  let best: UnitEntity | null = null;
  for (const u of b.units) {
    if (!u.alive || u.row !== lane || u.x >= x) continue;
    if (!best || u.x > best.x) best = u;
  }
  return best;
}

function damageUnit(db: ContentDB, b: BattleState, u: UnitEntity, amount: number): void {
  const def = db.units[u.def];
  const armor = def?.params.armor ?? 1;
  const dmg = amount * armor;
  u.hp -= dmg;
  emit(b, { t: 'hit', tick: b.tick, from: 'enemy', target: u.cell, amount: dmg, lane: u.row, x: u.x });
  if (u.hp <= 0 && u.alive) {
    u.alive = false;
    u.hp = 0;
    emit(b, { t: 'death', tick: b.tick, side: 'unit', id: u.cell });
  }
}

function damageEnemy(b: BattleState, e: EnemyEntity, amount: number): void {
  if (!e.alive) return;
  if (e.shield > 0) {
    const absorbed = Math.min(e.shield, amount);
    e.shield -= absorbed;
    amount -= absorbed;
  }
  e.hp -= amount;
  emit(b, { t: 'hit', tick: b.tick, from: 'unit', target: e.id, amount, lane: e.lane, x: e.x });
  if (e.hp <= 0) {
    e.alive = false;
    e.hp = 0;
    emit(b, { t: 'death', tick: b.tick, side: 'enemy', id: e.id });
  }
}

function leak(b: BattleState, e: EnemyEntity, def: EnemyDef): void {
  e.alive = false;
  b.leaked += def.leak;
  emit(b, { t: 'leak', tick: b.tick, enemy: e.id, amount: def.leak, def: def.id, lane: e.lane });
}

// ---------------- 적 행동 ----------------

function enemyAct(db: ContentDB, b: BattleState, e: EnemyEntity, overtime: boolean): void {
  const def = db.enemies[e.def] as EnemyDef;
  if (e.stunTicks > 0) {
    e.stunTicks--;
    return;
  }
  if (e.cd > 0) e.cd--;
  let speed = def.speed;
  if (e.slowTicks > 0) {
    e.slowTicks--;
    if (!overtime) speed *= e.slowFactor;
  }

  if (def.behavior === 'warlord') warlordExtras(db, b, e, def);
  if (def.behavior === 'warder') warderExtras(b, e, def);

  const reach = db.rules.meleeReach;
  const blocker = overtime ? null : findBlocker(b, e.lane, e.x);

  if (blocker) {
    const dist = e.x - blocker.x;
    // 원거리: 탄약이 남아 있으면 사거리에서 멈추고 사격
    if (def.behavior === 'spitter' && e.ammo > 0 && dist <= def.range) {
      if (e.cd === 0) {
        // 곡사: 저지 유닛 바로 뒤에 유닛이 있으면 그쪽을 맞힌다
        damageUnit(db, b, findBlocker(b, e.lane, blocker.x) ?? blocker, e.atk);
        e.ammo--;
        e.cd = def.cooldown;
      }
      return;
    }
    if (dist <= reach) {
      // 도약: 처음 만난 저지 유닛을 한 번 뛰어넘는다
      if (def.behavior === 'leaper' && !e.leapt) {
        e.x = blocker.x - 1;
        e.leapt = true;
        return;
      }
      if (e.cd === 0) {
        damageUnit(db, b, blocker, e.atk);
        if (def.behavior === 'smasher') {
          // 강타: 같은 열의 인접 레인 유닛에게 파급 피해
          const splash = def.params.splash ?? 0;
          for (const u of b.units) {
            if (u.alive && u.col === blocker.col && Math.abs(u.row - blocker.row) === 1) damageUnit(db, b, u, e.atk * splash);
          }
        }
        e.cd = def.cooldown;
      }
      return;
    }
  }
  e.x -= speed;
  if (blocker && e.x < blocker.x + reach) e.x = blocker.x + reach;
  if (e.x <= 0) leak(b, e, def);
}

/** 방벽병: 일정 주기마다 사거리 안 같은 레인 아군(자신 제외) 중 방벽이 가장 적은 적에게 방벽 부여 */
function warderExtras(b: BattleState, e: EnemyEntity, def: EnemyDef): void {
  const p = def.params;
  e.timerA++;
  if (e.timerA < (p.shieldEvery ?? 0)) return;
  let t: EnemyEntity | null = null;
  for (const a of b.enemies) {
    if (!a.alive || a === e || a.lane !== e.lane || Math.abs(a.x - e.x) > (p.shieldRange ?? 0)) continue;
    if (!t || a.shield < t.shield) t = a;
  }
  if (!t) return;
  e.timerA = 0;
  t.shield = Math.min(t.maxHp * (p.shieldCap ?? 1), t.shield + (p.shieldAmount ?? 0) * b.plan.hpMult);
}

function warlordExtras(db: ContentDB, b: BattleState, e: EnemyEntity, def: EnemyDef): void {
  const p = def.params;
  e.timerA++;
  e.timerB++;
  const summonEvery = p.summonEvery ?? 0;
  if (summonEvery > 0 && e.timerA >= summonEvery && e.summoned < (p.summonMax ?? 0)) {
    e.timerA = 0;
    const minion = Object.values(db.enemies).find((x) => x.behavior === 'melee' && !x.boss);
    if (minion) {
      for (let k = 0; k < (p.summonCount ?? 1); k++) {
        const lane = int(b.rng, 3);
        spawnEnemy(db, b, minion.id, lane, Math.min(db.rules.laneLength, e.x + 6), true);
        e.summoned++;
      }
    }
  }
  const switchEvery = p.switchEvery ?? 0;
  if (switchEvery > 0 && e.timerB >= switchEvery) {
    e.timerB = 0;
    // 살아있는 유닛이 가장 적은 레인으로 이동 (약한 레인을 노린다)
    const count = [0, 0, 0];
    for (const u of b.units) if (u.alive && u.x < e.x) count[u.row] = (count[u.row] ?? 0) + 1;
    let best = e.lane;
    for (let l = 0; l < 3; l++) if ((count[l] ?? 0) < (count[best] ?? 0)) best = l;
    if (best !== e.lane) {
      e.lane = best;
      emit(b, { t: 'lane', tick: b.tick, enemy: e.id, lane: best });
    }
  }
}

// ---------------- 유닛 행동 ----------------

function unitAct(db: ContentDB, b: BattleState, u: UnitEntity, overtime: boolean): void {
  if (u.cd > 0) {
    u.cd--;
    return;
  }
  const def = db.units[u.def];
  if (!def) return;
  const p = def.params;
  switch (def.behavior) {
    case 'guard': {
      // 방패: 같은 레인 근접 적 타격, N번째 타격마다 기절
      const t = nearestInLane(b, u, def.range);
      if (!t) return;
      damageEnemy(b, t, u.atk);
      u.counter++;
      const every = u.fx.stunEvery ?? p.stunEvery ?? 0;
      if (every > 0 && u.counter % every === 0 && t.alive) t.stunTicks = Math.max(t.stunTicks, p.stunTicks ?? 0);
      u.cd = Math.max(1, def.cooldown + (u.fx.cdAdd ?? 0));
      return;
    }
    case 'cleave': {
      // 근접: 사거리 안 같은 레인 적 전부 (뒤로 넘어온 적 포함)
      let hit = false;
      for (const e of b.enemies) {
        if (e.alive && e.lane === u.row && Math.abs(e.x - u.x) <= def.range) {
          damageEnemy(b, e, u.atk);
          hit = true;
        }
      }
      if (hit) u.cd = Math.max(1, def.cooldown + (u.fx.cdAdd ?? 0));
      return;
    }
    case 'shoot': {
      // 원거리: 같은 레인 가장 앞(기지에 가까운) 적
      const t = frontmostInLane(b, u, def.range);
      if (!t) return;
      damageEnemy(b, t, u.atk);
      if ((u.fx.pierce ?? 0) > 0) {
        // 관통: 같은 레인에서 맞춘 적 바로 뒤(더 먼 쪽) 적 1체에게도 피해
        let second: EnemyEntity | null = null;
        for (const e of b.enemies) {
          if (!e.alive || e === t || e.lane !== u.row || e.x < t.x || e.x - u.x > def.range) continue;
          if (!second || e.x < second.x) second = e;
        }
        if (second) damageEnemy(b, second, u.atk);
      }
      u.cd = Math.max(1, def.cooldown + (u.fx.cdAdd ?? 0));
      return;
    }
    case 'bombard': {
      // 포격: 모든 레인 중 가장 앞 적을 노리고 범위 피해 (레인 경계 무시).
      // 사각지대: minRange 보다 가까운 적은 조준할 수 없다 (저지 유닛보다 뒤에 두어야 한다)
      const minDx = p.minRange ?? -2;
      let t: EnemyEntity | null = null;
      for (const e of b.enemies) {
        if (!e.alive || e.x - u.x < minDx || e.x - u.x > def.range) continue;
        if (!t || e.x < t.x) t = e;
      }
      if (!t) return;
      const r = p.radius ?? 0;
      const gap = db.rules.laneGap;
      const tx = t.x;
      const tl = t.lane;
      for (const e of b.enemies) {
        if (!e.alive) continue;
        const dx = e.x - tx;
        const dl = (e.lane - tl) * gap;
        if (dx * dx + dl * dl <= r * r) damageEnemy(b, e, u.atk);
      }
      u.cd = Math.max(1, def.cooldown + (u.fx.cdAdd ?? 0));
      return;
    }
    case 'heal': {
      // 회복: 자신/인접 레인 아군 중 체력 비율 최저. 연장전(overtime)에는 상처로 회복 불가
      if (overtime) return;
      let t: UnitEntity | null = null;
      let tr = 1;
      for (const a of b.units) {
        if (!a.alive || Math.abs(a.row - u.row) > 1 || a.hp >= a.maxHp) continue;
        const ratio = a.hp / a.maxHp;
        if (ratio < tr) {
          tr = ratio;
          t = a;
        }
      }
      if (!t) return;
      const amt = Math.min(u.atk, t.maxHp - t.hp);
      t.hp += amt;
      emit(b, { t: 'heal', tick: b.tick, target: t.cell, amount: amt });
      u.cd = Math.max(1, def.cooldown + (u.fx.cdAdd ?? 0));
      return;
    }
    case 'chill': {
      // 냉기: 같은 레인 사거리 내 적 전부에게 약한 피해 + 감속
      let hit = false;
      for (const e of b.enemies) {
        if (!e.alive || e.lane !== u.row || e.x < u.x - 2 || e.x - u.x > def.range) continue;
        damageEnemy(b, e, u.atk);
        const f = p.slowFactor ?? 1;
        e.slowFactor = e.slowTicks > 0 ? Math.min(e.slowFactor, f) : f;
        e.slowTicks = Math.max(e.slowTicks, p.slowTicks ?? 0);
        hit = true;
      }
      if (hit) u.cd = Math.max(1, def.cooldown + (u.fx.cdAdd ?? 0));
      return;
    }
  }
}

function nearestInLane(b: BattleState, u: UnitEntity, range: number): EnemyEntity | null {
  let t: EnemyEntity | null = null;
  let best = Infinity;
  for (const e of b.enemies) {
    if (!e.alive || e.lane !== u.row) continue;
    const d = Math.abs(e.x - u.x);
    if (d <= range && d < best) {
      best = d;
      t = e;
    }
  }
  return t;
}

function frontmostInLane(b: BattleState, u: UnitEntity, range: number): EnemyEntity | null {
  let t: EnemyEntity | null = null;
  for (const e of b.enemies) {
    if (!e.alive || e.lane !== u.row || e.x < u.x - 2 || e.x - u.x > range) continue;
    if (!t || e.x < t.x) t = e;
  }
  return t;
}

/** 1틱 진행. 전투가 끝났으면 true */
export function tickBattle(db: ContentDB, b: BattleState): boolean {
  if (b.done) return true;
  const spawns = b.plan.spawns;
  while (b.nextSpawn < spawns.length && (spawns[b.nextSpawn]?.tick ?? Infinity) <= b.tick) {
    const s = spawns[b.nextSpawn++];
    if (s) spawnEnemy(db, b, s.enemy, s.lane, db.rules.laneLength, false);
  }
  const overtime = b.tick >= db.rules.overtimeTick;
  // 반복 중 소환으로 배열이 늘어날 수 있으므로 시작 길이까지만 행동
  const n = b.enemies.length;
  for (let i = 0; i < n; i++) {
    const e = b.enemies[i];
    if (e && e.alive) enemyAct(db, b, e, overtime);
  }
  for (const u of b.units) if (u.alive) unitAct(db, b, u, overtime);

  b.tick++;
  if ((b.tick & 31) === 0) b.enemies = b.enemies.filter((e) => e.alive);

  const allSpawned = b.nextSpawn >= spawns.length;
  let anyAlive = false;
  for (const e of b.enemies) {
    if (e.alive) {
      anyAlive = true;
      break;
    }
  }
  if (b.leaked >= b.livesAtStart) b.done = true;
  else if (allSpawned && !anyAlive) b.done = true;
  else if (b.tick >= db.rules.maxTicksPerWave) {
    // 틱 상한 = 무한루프 취급. 남은 적은 전부 누수 처리
    b.hitTickCap = true;
    for (const e of b.enemies) if (e.alive) leak(b, e, db.enemies[e.def] as EnemyDef);
    b.done = true;
  }
  if (b.done) b.enemies = b.enemies.filter((e) => e.alive);
  return b.done;
}

/** 웨이브 시작 시점 아군 기대 DPS (power_threat_ratio 계산용). 회복은 0 */
export function allyDps(db: ContentDB, board: Board): number {
  let dps = 0;
  for (const cell of board) {
    if (!cell) continue;
    const def = db.units[cell.unit];
    if (!def || def.behavior === 'heal') continue;
    dps += (def.atk * levelMult(db, cell.level)) / (def.cooldown / db.rules.ticksPerSecond);
  }
  return dps;
}

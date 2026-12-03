// 런 엔진: 공개 API (관측 + 행동). 봇과 렌더러는 이 모듈의 함수만 사용한다.
import { allyDps, createBattle, tickBattle } from './battle';
import { hash32, hashString, makeStream } from './rng';
import { applySpin, emptyBoard, rollReels } from './slot';
import { activeSystems, type GameSystem, type SpinContext } from './systems';
import type { Action, BattleState, Board, ContentDB, RunState, SpinResult, WavePlan, WaveRecord } from './types';
import { isBossWave, planWave, totalWaves } from './waves';

export interface Game {
  db: ContentDB;
  systems: readonly GameSystem[];
}

export function createGame(db: ContentDB, systems: readonly GameSystem[] = []): Game {
  return { db, systems };
}

export function newRun(game: Game, seed: number, flags: Record<string, boolean> = {}): RunState {
  const s: RunState = {
    version: 1,
    seed: seed >>> 0,
    flags: { ...flags },
    wave: 0,
    lives: game.db.rules.lives,
    phase: 'prep',
    board: emptyBoard(),
    spinsUsed: 0,
    lastSpin: null,
    rng: { slot: makeStream(seed, 'slot'), battle: makeStream(seed, 'battle') },
    stats: { waves: [], spins: [], battleTicks: 0, spinPhases: 0, magnitudeMax: 0 },
    sys: {},
  };
  for (const sys of activeSystems(game.systems, s)) sys.init?.(game.db, s);
  return s;
}

// ---------------- 웨이브 계획 (공개 정보: 다음 웨이브) ----------------

interface RolloutMark {
  waveSeed: number;
  fromWave: number;
}
const ROLLOUT_KEY = '__rollout';

function waveSeedFor(s: RunState, wave: number): number {
  const mark = s.sys[ROLLOUT_KEY] as RolloutMark | undefined;
  if (mark && wave > mark.fromWave) return mark.waveSeed;
  return s.seed;
}

export function currentWavePlan(game: Game, s: RunState): WavePlan {
  return planWave(game.db, waveSeedFor(s, s.wave), s.wave);
}

// ---------------- 행동 ----------------

export function spinLimit(game: Game, s: RunState): number {
  let n = game.db.rules.spinsPerWave;
  for (const sys of activeSystems(game.systems, s)) n += sys.extraSpins?.(game.db, s) ?? 0;
  return Math.max(1, n);
}

export function legalActions(game: Game, s: RunState): Action[] {
  if (s.phase !== 'prep') return [];
  const base: Action[] = [];
  if (s.spinsUsed < spinLimit(game, s)) base.push({ type: 'spin' });
  // 웨이브마다 최소 1회 스핀은 필수 (슬롯 = 진형 원칙)
  if (s.spinsUsed >= 1) base.push({ type: 'fight' });
  let actions = base;
  for (const sys of activeSystems(game.systems, s)) {
    if (sys.legalActions) actions = sys.legalActions(game.db, s, actions);
  }
  return actions;
}

export function step(game: Game, s: RunState, a: Action): void {
  if (s.phase !== 'prep') throw new Error(`step: run is ${s.phase}`);
  if (a.type === 'spin') {
    doSpin(game, s, a);
    return;
  }
  if (a.type === 'fight') {
    const b = beginWave(game, s);
    while (!tickBattle(game.db, b));
    finishWave(game, s, b);
    return;
  }
  for (const sys of activeSystems(game.systems, s)) {
    if (sys.applyAction?.(game.db, s, a)) return;
  }
  throw new Error(`step: unknown action ${a.type}`);
}

export function doSpin(game: Game, s: RunState, request: Action = { type: 'spin' }): SpinResult {
  const systems = activeSystems(game.systems, s);
  const ctx: SpinContext = { held: [false, false, false], request, protectLevel: Infinity, wild: [], overflowSink: false };
  // 첫 스핀에서는 홀드 불가 (이전 결과가 없음)
  for (const sys of systems) sys.beforeSpin?.(game.db, s, ctx);
  if (s.spinsUsed === 0 || !s.lastSpin) ctx.held = [false, false, false];
  const { stops, symbols } = rollReels(game.db, s.rng.slot, s.lastSpin?.stops ?? null, ctx.held);
  const result = applySpin(game.db, s.board, stops, symbols, ctx.held, ctx.protectLevel, ctx.wild, ctx.overflowSink);
  s.lastSpin = result;
  s.spinsUsed++;
  s.stats.spins.push({ wave: s.wave, gain: result.gain });
  for (const sys of systems) sys.afterSpin?.(game.db, s, result);
  return result;
}

/** 전투 시작 (렌더러는 이걸로 BattleState 를 받아 tickBattle 을 직접 돌린다) */
export function beginWave(game: Game, s: RunState, opts: { recordEvents?: boolean } = {}): BattleState {
  const plan = currentWavePlan(game, s);
  const rng = makeStream(hash32(s.rng.battle.s, s.wave), 'wave-battle');
  // 배틀 스트림을 웨이브마다 한 칸 전진 (같은 시드 = 같은 전투)
  s.rng.battle.s = hash32(s.rng.battle.s, 0x51ed);
  const b = createBattle(game.db, s.board, plan, rng, { lives: s.lives, recordEvents: opts.recordEvents ?? false });
  for (const sys of activeSystems(game.systems, s)) sys.onWaveStart?.(game.db, s, b);
  return b;
}

export { tickBattle };

export function finishWave(game: Game, s: RunState, b: BattleState): WaveRecord {
  const db = game.db;
  const plan = b.plan;
  const tps = db.rules.ticksPerSecond;
  let enemyHp = 0;
  let traverse = 0;
  let firstTick = Infinity;
  let lastTick = 0;
  for (const sp of plan.spawns) {
    const def = db.enemies[sp.enemy];
    if (!def) continue;
    enemyHp += def.hp * plan.hpMult;
    traverse += db.rules.laneLength / def.speed;
    firstTick = Math.min(firstTick, sp.tick);
    lastTick = Math.max(lastTick, sp.tick);
  }
  const n = Math.max(1, plan.spawns.length);
  const threatSeconds = (lastTick - (firstTick === Infinity ? 0 : firstTick) + traverse / n) / tps;
  const rec: WaveRecord = {
    index: s.wave,
    boss: plan.boss,
    ticks: b.tick,
    allyDps: allyDps(db, s.board),
    enemyHp,
    threatSeconds,
    leaked: b.leaked,
    hitTickCap: b.hitTickCap,
    livesAfter: Math.max(0, s.lives - b.leaked),
    unitDeaths: b.units.filter((u) => !u.alive).length,
  };
  s.lives = rec.livesAfter;
  s.stats.waves.push(rec);
  s.stats.battleTicks += b.tick;
  s.stats.spinPhases++;
  s.stats.magnitudeMax = Math.max(s.stats.magnitudeMax, b.magnitudeMax);
  for (const sys of activeSystems(game.systems, s)) sys.onWaveEnd?.(db, s, rec);
  if (s.lives <= 0) {
    s.phase = 'lost';
  } else {
    s.wave++;
    s.spinsUsed = 0;
    if (s.wave >= totalWaves(db) && !activeSystems(game.systems, s).some((x) => x.continueAfterFinal?.(db, s))) {
      s.phase = 'won';
    }
  }
  return rec;
}

// ---------------- 관측 ----------------

export interface Observation {
  phase: RunState['phase'];
  wave: number;
  totalWaves: number;
  lives: number;
  board: Board;
  spinsUsed: number;
  spinsPerWave: number;
  lastSpin: SpinResult | null;
  essence: number;
  nextWave: {
    index: number;
    boss: boolean;
    enemies: Record<string, number>;
    /** 레인(A,B,C)별 처음 등장하는 적 수. 전투 중 소환/레인 이동은 포함하지 않는다 */
    lanes: Record<string, number>[];
    bossNext: number | null;
  };
  sys: Record<string, unknown>;
}

export function observe(game: Game, s: RunState): Observation {
  const plan = currentWavePlan(game, s);
  const enemies: Record<string, number> = {};
  const lanes: Record<string, number>[] = [{}, {}, {}];
  for (const sp of plan.spawns) {
    enemies[sp.enemy] = (enemies[sp.enemy] ?? 0) + 1;
    const lane = lanes[sp.lane];
    if (lane) lane[sp.enemy] = (lane[sp.enemy] ?? 0) + 1;
  }
  let bossNext: number | null = null;
  for (let w = s.wave; w < totalWaves(game.db); w++) {
    if (isBossWave(game.db, w)) {
      bossNext = w - s.wave;
      break;
    }
  }
  const sys: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(s.sys)) if (k !== ROLLOUT_KEY) sys[k] = structuredClone(v);
  return {
    phase: s.phase,
    wave: s.wave,
    totalWaves: totalWaves(game.db),
    lives: s.lives,
    board: s.board.map((c) => (c ? { ...c } : null)),
    spinsUsed: s.spinsUsed,
    spinsPerWave: spinLimit(game, s),
    lastSpin: s.lastSpin ? structuredClone(s.lastSpin) : null,
    essence: s.essence ?? 0,
    nextWave: { index: plan.index, boss: plan.boss, enemies, lanes, bossNext },
    sys,
  };
}

/**
 * 롤아웃용 복제. 숨겨진 미래(슬롯/전투 RNG, 다음 웨이브 이후 구성)를 새 시드로 바꿔서
 * 봇이 실제 미래를 엿보지 못하게 한다 (determinization).
 */
export function cloneForRollout(s: RunState, rolloutSeed: number): RunState {
  const c = structuredClone(s);
  c.rng.slot = makeStream(rolloutSeed, 'r-slot');
  c.rng.battle = makeStream(rolloutSeed, 'r-battle');
  c.sys[ROLLOUT_KEY] = { waveSeed: hash32(rolloutSeed, 0xa11), fromWave: s.wave } satisfies RolloutMark;
  return c;
}

export function cloneState(s: RunState): RunState {
  return structuredClone(s);
}

/** 결정론 검증용 상태 해시 */
export function stateHash(s: RunState): string {
  return hashString(JSON.stringify(s)).toString(16).padStart(8, '0');
}

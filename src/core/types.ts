// core 데이터 타입. 콘텐츠(src/content)는 이 타입으로 데이터를 정의하고 core 에 주입한다.
import type { RngStream } from './rng';

export type Role = 'tank' | 'melee' | 'ranged' | 'support';

/** 유닛 행동 id. 구현은 src/core/behaviors.ts */
export type UnitBehaviorId = 'guard' | 'cleave' | 'shoot' | 'bombard' | 'heal' | 'chill';
/** 적 행동 id */
export type EnemyBehaviorId = 'melee' | 'leaper' | 'spitter' | 'smasher' | 'warlord' | 'warder';

export interface UnitDef {
  id: string;
  name: string;
  role: Role;
  tags: string[];
  hp: number;
  atk: number; // heal 행동이면 회복량
  cooldown: number; // 틱
  range: number; // x 거리
  behavior: UnitBehaviorId;
  params: Record<string, number>;
}

export interface EnemyDef {
  id: string;
  name: string;
  hp: number;
  atk: number;
  cooldown: number;
  speed: number; // x / tick
  range: number;
  leak: number; // 기지 도달 시 잃는 라이프
  cost: number; // 웨이브 예산 비용
  minWave: number; // 등장 시작 웨이브 (0-base, 전체 기준)
  boss?: boolean;
  behavior: EnemyBehaviorId;
  params: Record<string, number>;
}

export type SymbolId = string;
export interface SymbolDef {
  id: SymbolId;
  kind: 'unit' | 'blank';
  unit?: string; // kind === 'unit'
}

export interface ReelDef {
  strip: SymbolId[];
}

export interface WaveRules {
  budgetBase: number;
  budgetPerWave: number;
  hpGrowthPerWave: number; // 적 HP 배수 = 1 + w * hpGrowthPerWave
  atkGrowthPerWave: number;
  spawnWindowBase: number; // 틱
  spawnWindowPerWave: number;
  bossEscort: number; // 보스 웨이브 호위 예산 비율
}

export interface RunRules {
  acts: number;
  wavesPerAct: number;
  lives: number;
  maxLevel: number;
  levelScale: number; // 스탯 배수 = 1 + (lv-1) * levelScale
  spinsPerWave: number;
  ticksPerSecond: number;
  maxTicksPerWave: number;
  overtimeTick: number; // 이 틱 이후 회복 불가 + 적은 저지를 무시하고 진군 (무한 교착 방지 규칙)
  laneLength: number; // 적 스폰 x
  columnX: [number, number, number]; // 릴1(후열), 릴2(중열), 릴3(전열) 의 x
  laneGap: number; // 레인 간 거리 (범위 판정용)
  meleeReach: number;
}

export interface ContentDB {
  units: Record<string, UnitDef>;
  enemies: Record<string, EnemyDef>;
  symbols: Record<SymbolId, SymbolDef>;
  reels: [ReelDef, ReelDef, ReelDef];
  waves: WaveRules;
  rules: RunRules;
}

// ---------------- 런타임 상태 ----------------

export interface Cell {
  unit: string;
  level: number;
}

export type Board = (Cell | null)[]; // 길이 9, index = row * 3 + col (row=레인, col=릴)

export const ROWS = 3;
export const COLS = 3;
export const cellIndex = (row: number, col: number): number => row * COLS + col;

export interface SpinResult {
  stops: [number, number, number];
  symbols: SymbolId[]; // 길이 9, board index 와 동일
  heldReels: [boolean, boolean, boolean];
  placed: number; // 빈 칸에 새 유닛
  leveled: number; // 레벨업 (스택 + 라인)
  replaced: number;
  lines: LineMatch[];
  /** 만렙 칸에 같은 심볼이 다시 떨어진 수. 시스템이 싱크를 켠 경우에만 존재 */
  overflow?: number;
  gain: boolean; // 무소득 여부 판정 (placed + leveled + lines + overflow > 0)
}

export interface LineMatch {
  kind: 'row' | 'col' | 'diag';
  cells: [number, number, number];
  symbol: SymbolId;
}

export interface SpawnEntry {
  enemy: string;
  lane: number;
  tick: number;
}

export interface WavePlan {
  index: number;
  boss: boolean;
  spawns: SpawnEntry[];
  hpMult: number;
  atkMult: number;
}

export interface WaveRecord {
  index: number;
  boss: boolean;
  ticks: number;
  allyDps: number;
  enemyHp: number;
  threatSeconds: number;
  leaked: number;
  hitTickCap: boolean;
  livesAfter: number;
  unitDeaths: number;
}

export interface SpinRecord {
  wave: number;
  gain: boolean;
}

export interface RunStats {
  waves: WaveRecord[];
  spins: SpinRecord[];
  battleTicks: number;
  spinPhases: number;
  magnitudeMax: number;
}

export type RunPhase = 'prep' | 'won' | 'lost';

export interface RunState {
  version: 1;
  seed: number;
  flags: Record<string, boolean>;
  wave: number; // 현재(다음에 싸울) 웨이브 index, 0-base
  lives: number;
  phase: RunPhase;
  board: Board;
  spinsUsed: number; // 이번 웨이브 사용한 스핀
  lastSpin: SpinResult | null;
  /** 만렙 초과 적립 재화. 시스템 간 공유 자원이라 core 가 보관한다. 적립 전에는 필드 없음 */
  essence?: number;
  rng:{ slot: RngStream; battle: RngStream };
  stats: RunStats;
  /** 시스템 소유 상태. 키 = system id. 시스템끼리 서로의 키를 읽지 않는다. */
  sys: Record<string, unknown>;
}

// ---------------- 전투 상태 ----------------

export interface UnitEntity {
  cell: number;
  row: number;
  col: number;
  def: string;
  level: number;
  x: number;
  hp: number;
  maxHp: number;
  atk: number;
  cd: number; // 남은 쿨다운
  alive: boolean;
  counter: number; // 행동별 카운터 (guard 의 n번째 타격 등)
  /** 시스템이 부여하는 행동 변경 수치 (기본 비어 있음). 예: stunEvery, pierce */
  fx: Record<string, number>;
}

export interface EnemyEntity {
  id: number;
  def: string;
  lane: number;
  x: number;
  hp: number;
  maxHp: number;
  atk: number;
  cd: number;
  alive: boolean;
  slowTicks: number;
  slowFactor: number;
  stunTicks: number;
  leapt: boolean;
  ammo: number;
  timerA: number; // 행동별 타이머
  timerB: number;
  summoned: number;
  shield: number; // 피해 흡수량 (방벽병이 부여)
}

export type BattleEvent =
  | { t: 'hit'; tick: number; from: 'unit' | 'enemy'; target: number; amount: number; lane: number; x: number }
  | { t: 'heal'; tick: number; target: number; amount: number }
  | { t: 'death'; tick: number; side: 'unit' | 'enemy'; id: number }
  | { t: 'leak'; tick: number; enemy: number; amount: number; def: string; lane: number }
  | { t: 'spawn'; tick: number; enemy: number }
  | { t: 'summon'; tick: number; enemy: number }
  | { t: 'lane'; tick: number; enemy: number; lane: number };

export interface BattleState {
  plan: WavePlan;
  tick: number;
  units: UnitEntity[];
  enemies: EnemyEntity[];
  nextSpawn: number; // plan.spawns 인덱스
  nextEnemyId: number;
  leaked: number;
  done: boolean;
  hitTickCap: boolean;
  rng: RngStream;
  /** 렌더용 이벤트 버퍼. recordEvents=false 면 쌓지 않는다 (시뮬 성능). */
  events: BattleEvent[];
  recordEvents: boolean;
  magnitudeMax: number;
  livesAtStart: number;
}

// ---------------- 행동 (플레이어 입력) ----------------

export type Action =
  | { type: 'spin' }
  | { type: 'fight' }
  | { type: string; [k: string]: unknown }; // 시스템이 추가하는 행동

export function actionKey(a: Action): string {
  const extra = Object.keys(a)
    .filter((k) => k !== 'type')
    .sort()
    .map((k) => `${k}=${JSON.stringify(a[k as keyof Action])}`)
    .join(',');
  return extra ? `${a.type}(${extra})` : a.type;
}

// 순수 뷰모델: core 상태 → 그릴 도형 목록. Pixi 비의존 (스모크 테스트 대상). 게임 규칙 없음.
import type { BattleEvent, BattleState, Board, ContentDB, EnemyEntity, Role, SymbolId } from '../core/index';
import { theme } from './theme';

export type ShapeKind = 'square' | 'triangle' | 'circle' | 'diamond' | 'hex';

export interface ShapeView {
  key: string;
  kind: ShapeKind;
  x: number;
  y: number;
  size: number;
  color: number;
  alpha: number;
  hp: number | null; // 0..1
  hpColor: number;
  label: string;
  /** 방벽이 남아 있는 적을 두르는 테두리 색 (없으면 null) */
  ring: number | null;
  /** 감속 중인 적 아래에 긋는 밑줄 색 (없으면 null) */
  under: number | null;
}

export interface CellView {
  index: number;
  x: number; // 중심
  y: number;
  symbol: SymbolId | null; // 스핀 중 표시 심볼
  unit: string | null;
  level: number;
  held: boolean;
}

const L = theme.layout;

export const roleShape = (role: Role | undefined): ShapeKind =>
  role === 'tank' ? 'square' : role === 'melee' ? 'triangle' : role === 'ranged' ? 'circle' : role === 'support' ? 'diamond' : 'hex';

export const xToPx = (db: ContentDB, x: number): number => L.fieldX + (x / db.rules.laneLength) * L.fieldW;
/** 가운데 정렬 문구가 화면 밖으로 잘리지 않게 중심 x 를 안쪽으로 당긴다 */
export const clampCenterX = (x: number, width: number): number => Math.max(width / 2 + L.edgePad, Math.min(x, L.width - width / 2 - L.edgePad));
export const laneToPy =(lane: number): number => L.fieldY + lane * L.laneH + L.laneH / 2;

export function unitColor(db: ContentDB, unitId: string): number {
  const def = db.units[unitId];
  const tag = def?.tags[0];
  return (tag !== undefined ? theme.race[tag] : undefined) ?? theme.raceDefault;
}

export function cellCenter(db: ContentDB, index: number): { x: number; y: number } {
  const row = Math.floor(index / 3);
  const col = index % 3;
  return { x: xToPx(db, db.rules.columnX[col as 0 | 1 | 2]), y: laneToPy(row) };
}

/** 화면 좌표가 놓인 진형 칸. 칸 밖이면 null */
export function cellAt(db: ContentDB, x: number, y: number): number | null {
  const half = L.cellSize / 2;
  for (let i = 0; i < 9; i++) {
    const c = cellCenter(db, i);
    if (Math.abs(x - c.x) <= half && Math.abs(y - c.y) <= half) return i;
  }
  return null;
}

export function boardView(db: ContentDB, board: Board, shown: (SymbolId | null)[] | null, held: readonly boolean[]): CellView[] {
  return board.map((cell, index) => {
    const { x, y } = cellCenter(db, index);
    return {
      index,
      x,
      y,
      symbol: shown ? (shown[index] ?? null) : null,
      unit: cell?.unit ?? null,
      level: cell?.level ?? 0,
      held: held[index % 3] === true,
    };
  });
}

/** 보스 이름 뒤에 다음 소환/레인 이동 판단까지 남은 초. 기절 중에는 타이머가 멈추므로 남은 값도 멈춘다 */
function bossLabel(db: ContentDB, e: EnemyEntity): string {
  const def = db.enemies[e.def];
  if (!def) return e.def;
  const p = def.params;
  const secs = (ticks: number): number => Math.max(0, Math.ceil(ticks / db.rules.ticksPerSecond));
  const out = [def.name];
  if (p.summonEvery !== undefined && e.summoned < (p.summonMax ?? 0)) out.push(`소환 ${secs(p.summonEvery - e.timerA)}초`);
  if (p.switchEvery !== undefined) out.push(`이동 ${secs(p.switchEvery - e.timerB)}초`);
  return out.join(' · ');
}

export function battleView(db: ContentDB, b: BattleState): { units: ShapeView[]; enemies: ShapeView[] } {
  const units: ShapeView[] = b.units.map((u) => {
    const def = db.units[u.def];
    return {
      key: `u${u.cell}`,
      kind: roleShape(def?.role),
      x: xToPx(db, u.x),
      y: laneToPy(u.row),
      size: L.unitSize,
      color: unitColor(db, u.def),
      alpha: u.alive ? 1 : 0.18,
      hp: u.alive ? u.hp / u.maxHp : 0,
      hpColor: theme.color.hpAlly,
      label: `${def?.name ?? u.def} ${u.level}`,
      ring: null,
      under: null,
    };
  });
  const enemies: ShapeView[] = b.enemies
    .filter((e) => e.alive)
    .map((e) => {
      const def = db.enemies[e.def];
      const boss = def?.boss === true;
      return {
        key: `e${e.id}`,
        kind: boss ? 'hex' : e.def === 'runner' ? 'triangle' : e.def === 'spitter' ? 'circle' : e.def === 'brute' ? 'square' : 'diamond',
        x: xToPx(db, e.x),
        // 같은 레인 적이 겹치지 않게 id 로 약간 흩뿌림 (표시 전용)
        y: laneToPy(e.lane) + (((e.id * 37) % 5) - 2) * 9,
        size: boss ? L.bossSize : L.enemySize,
        color: theme.enemy[e.def] ?? theme.enemyDefault,
        alpha: e.stunTicks > 0 ? 0.5 : 1,
        hp: e.hp / e.maxHp,
        hpColor: theme.color.hpEnemy,
        // 도약을 아직 안 쓴 적은 알려서, 앞의 저지 유닛을 넘어갈 것을 예상할 수 있게 한다
        label: boss ? bossLabel(db, e) :def?.behavior === 'leaper' && !e.leapt ? '도약' : e.ammo > 0 ? `탄${e.ammo}` : '',
        ring: e.shield > 0 ? theme.color.shield : null,
        under: e.slowTicks > 0 ? theme.color.slow : null,
      };
    });
  return { units, enemies };
}

export interface PopupSpec {
  text: string;
  x: number;
  y: number;
  color: number;
}

/** 전투 이벤트 하나를 떠오르는 문구로. 띄울 것이 없으면 null */
export function eventPopup(db: ContentDB, b: BattleState, ev: BattleEvent): PopupSpec | null {
  const above = (lane: number): number => laneToPy(lane) - L.popupUp;
  if (ev.t === 'hit' && ev.from === 'unit') {
    // 피해 0 은 방벽이 전부 흡수한 타격뿐이다. 숫자 대신 이유를 방벽 색으로 알린다
    const blocked = ev.amount === 0;
    return { text: blocked ? '방벽' : String(Math.round(ev.amount)), x: xToPx(db, ev.x), y: above(ev.lane), color: blocked ? theme.color.shield : theme.color.text };
  }
  if (ev.t === 'leak') return { text: `-${ev.amount}`, x: L.fieldX - L.leakLeft, y: above(ev.lane), color: theme.color.danger };
  if (ev.t === 'heal') {
    const u = b.units.find((x) => x.cell === ev.target);
    return u ? { text: `+${Math.round(ev.amount)}`, x: xToPx(db, u.x), y: above(u.row), color: theme.color.hpAlly } : null;
  }
  if (ev.t === 'lane') {
    // 레인을 옮긴 적은 새 레인 위에 알린다 (순간이동이라 안 알리면 놓친다)
    const e = b.enemies.find((x) => x.id === ev.enemy);
    if (!e) return null;
    return { text: `${db.enemies[e.def]?.name ?? e.def} 레인 이동!`, x: xToPx(db, e.x), y: above(ev.lane) - L.noticeUp, color: theme.color.danger };
  }
  if (ev.t === 'death' && ev.side === 'unit') {
    // 쓰러진 유닛은 흐려지기만 해서, 어느 순간 진형이 뚫렸는지 놓치기 쉽다
    const u = b.units.find((x) => x.cell === ev.id);
    return u ? { text: `${db.units[u.def]?.name ?? u.def} 쓰러짐`, x: xToPx(db, u.x), y: above(u.row) - L.noticeUp, color: theme.color.danger } : null;
  }
  if (ev.t === 'summon') {
    // 소환된 부하는 웨이브 예고에 없던 적이라 나타난 자리에 알린다
    const e = b.enemies.find((x) => x.id === ev.enemy);
    return e ? { text: '소환!', x: xToPx(db, e.x), y: above(e.lane) - L.noticeUp, color: theme.color.danger } : null;
  }
  return null;
}

/** 스핀 연출: 시간에 따라 릴 스트립을 스크롤하다 릴마다 순서대로 멈춘다 */
export function spinningSymbols(db: ContentDB, stops: readonly number[], held: readonly boolean[], elapsedMs: number): { symbols: SymbolId[]; done: boolean } {
  const m = theme.motion;
  const out: SymbolId[] = new Array<SymbolId>(9);
  let done = true;
  for (let c = 0; c < 3; c++) {
    const strip = db.reels[c as 0 | 1 | 2].strip;
    const stopAt = m.spinMs + c * m.reelStaggerMs;
    const stop = stops[c] ?? 0;
    let base = stop;
    if (!held[c] && elapsedMs < stopAt) {
      done = false;
      const steps = Math.floor((stopAt - elapsedMs) / m.reelSymbolMs);
      base = (stop + steps) % strip.length;
    }
    for (let r = 0; r < 3; r++) out[r * 3 + c] = strip[(base + r) % strip.length] as SymbolId;
  }
  return { symbols: out, done };
}

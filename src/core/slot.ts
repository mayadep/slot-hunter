// 3x3 슬롯: 릴 = 열(col), 행 = 레인(row). 스핀 결과가 그대로 진형(board)에 반영된다.
import { int, type RngStream } from './rng';
import {
  COLS,
  ROWS,
  cellIndex,
  type Board,
  type ContentDB,
  type LineMatch,
  type SpinResult,
  type SymbolId,
} from './types';

/** 모든 가로/세로/대각선 라인 (board index) */
export const LINES: { kind: LineMatch['kind']; cells: [number, number, number] }[] = [
  { kind: 'row', cells: [0, 1, 2] },
  { kind: 'row', cells: [3, 4, 5] },
  { kind: 'row', cells: [6, 7, 8] },
  { kind: 'col', cells: [0, 3, 6] },
  { kind: 'col', cells: [1, 4, 7] },
  { kind: 'col', cells: [2, 5, 8] },
  { kind: 'diag', cells: [0, 4, 8] },
  { kind: 'diag', cells: [2, 4, 6] },
];

export function emptyBoard(): Board {
  return new Array<null>(ROWS * COLS).fill(null);
}

/** 릴 스톱 결정 + 보이는 심볼 계산. held 릴은 이전 스톱 유지. */
export function rollReels(
  db: ContentDB,
  rng: RngStream,
  prevStops: [number, number, number] | null,
  held: [boolean, boolean, boolean],
): { stops: [number, number, number]; symbols: SymbolId[] } {
  const stops: [number, number, number] = [0, 0, 0];
  for (let c = 0; c < COLS; c++) {
    const strip = db.reels[c as 0 | 1 | 2].strip;
    // held 여부와 무관하게 RNG 를 소비해서 스트림 정렬을 유지한다
    const roll = int(rng, strip.length);
    stops[c] = held[c] && prevStops ? prevStops[c] as number : roll;
  }
  return { stops, symbols: visibleSymbols(db, stops) };
}

export function visibleSymbols(db: ContentDB, stops: readonly number[]): SymbolId[] {
  const out: SymbolId[] = new Array<SymbolId>(ROWS * COLS);
  for (let c = 0; c < COLS; c++) {
    const strip = db.reels[c as 0 | 1 | 2].strip;
    const stop = stops[c] ?? 0;
    for (let r = 0; r < ROWS; r++) {
      out[cellIndex(r, c)] = strip[(stop + r) % strip.length] as SymbolId;
    }
  }
  return out;
}

/**
 * 같은 유닛 심볼 3개로 이루어진 라인.
 * wild 칸은 어떤 유닛 심볼로도 취급한다 (규칙 아이템). 와일드가 아닌 칸 2개 이상이 같은 유닛이어야 한다.
 */
export function findLines(db: ContentDB, symbols: readonly SymbolId[], wild: readonly number[] = []): LineMatch[] {
  const out: LineMatch[] = [];
  for (const line of LINES) {
    let sym: SymbolId | undefined;
    let solid = 0;
    let ok = true;
    for (const idx of line.cells) {
      if (wild.includes(idx)) continue;
      const s = symbols[idx];
      if (s === undefined || db.symbols[s]?.kind !== 'unit' || (sym !== undefined && s !== sym)) {
        ok = false;
        break;
      }
      sym = s;
      solid++;
    }
    if (ok && sym !== undefined && solid >= 2) out.push({ kind: line.kind, cells: line.cells, symbol: sym });
  }
  return out;
}

/**
 * 스핀 결과를 진형에 적용한다 (board 를 직접 변경).
 * - 빈칸 심볼(blank): 변화 없음
 * - 빈 칸에 유닛 심볼: 배치 (Lv1)
 * - 같은 유닛 위: 레벨업(스택)
 * - 다른 유닛 위: 교체 (Lv1). 단 protectLevel 이상인 유닛은 교체되지 않는다 (시스템이 지정)
 * - held 릴의 칸은 적용하지 않는다 (홀드 = 그 열을 지킨다)
 * - 라인 매치: 라인의 유닛 +1 레벨
 * - overflowSink: 만렙 칸에 같은 심볼이 떨어지면 overflow 로 센다
 */
export function applySpin(
  db: ContentDB,
  board: Board,
  stops: [number, number, number],
  symbols: SymbolId[],
  held: [boolean, boolean, boolean],
  protectLevel = Infinity,
  wild: readonly number[] = [],
  overflowSink = false,
): SpinResult {
  const maxLv = db.rules.maxLevel;
  let placed = 0;
  let leveled = 0;
  let replaced = 0;
  let overflow = 0;
  for (let i = 0; i < ROWS * COLS; i++) {
    const col = i % COLS;
    if (held[col]) continue;
    const sym = db.symbols[symbols[i] as SymbolId];
    if (!sym || sym.kind !== 'unit' || !sym.unit) continue;
    const cell = board[i];
    if (!cell) {
      board[i] = { unit: sym.unit, level: 1 };
      placed++;
    } else if (cell.unit === sym.unit) {
      if (cell.level < maxLv) {
        cell.level++;
        leveled++;
      } else if (overflowSink) {
        overflow++;
      }
    } else if (cell.level < protectLevel) {
      board[i] = { unit: sym.unit, level: 1 };
      replaced++;
    }
  }
  // 라인 매치는 홀드된 열 포함 보이는 판 전체로 판정 (홀드로 라인을 노리는 것이 의미를 갖게)
  const lines = findLines(db, symbols, wild);
  for (const line of lines) {
    for (const idx of line.cells) {
      const cell = board[idx];
      if (cell && cell.level < maxLv) {
        cell.level++;
        leveled++;
      }
    }
  }
  return {
    stops,
    symbols,
    heldReels: held,
    placed,
    leveled,
    replaced,
    lines,
    ...(overflowSink ? { overflow } : {}),
    gain: placed + leveled + lines.length + overflow > 0,
  };
}

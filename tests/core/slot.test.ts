import { describe, expect, it } from 'vitest';
import { applySpin, emptyBoard, findLines, visibleSymbols } from '../../src/core/slot';
import { baseContent } from '../../src/content/base';
import type { SymbolId } from '../../src/core/types';

const db = baseContent;
const none: [boolean, boolean, boolean] = [false, false, false];
const B = 'blank';

describe('slot', () => {
  it('릴 = 열, 행 = 레인 으로 심볼이 배치된다', () => {
    const syms = visibleSymbols(db, [0, 0, 0]);
    expect(syms[0]).toBe(db.reels[0].strip[0]);
    expect(syms[3]).toBe(db.reels[0].strip[1]);
    expect(syms[6]).toBe(db.reels[0].strip[2]);
    expect(syms[2]).toBe(db.reels[2].strip[0]);
  });

  it('빈 칸 배치 / 같은 유닛 레벨업 / 다른 유닛 교체 / 빈칸 심볼 무변화', () => {
    const board = emptyBoard();
    board[1] = { unit: 'blade', level: 2 };
    board[2] = { unit: 'shield', level: 3 };
    board[3] = { unit: 'archer', level: 1 };
    const syms: SymbolId[] = ['archer', 'blade', 'blade', B, B, B, B, B, B];
    const r = applySpin(db, board, [0, 0, 0], syms, none);
    expect(board[0]).toEqual({ unit: 'archer', level: 1 });
    expect(board[1]).toEqual({ unit: 'blade', level: 3 });
    expect(board[2]).toEqual({ unit: 'blade', level: 1 });
    expect(board[3]).toEqual({ unit: 'archer', level: 1 });
    expect(r.placed).toBe(1);
    expect(r.leveled).toBe(1);
    expect(r.replaced).toBe(1);
    expect(r.gain).toBe(true);
  });

  it('전부 빈칸이면 무소득', () => {
    const r = applySpin(db, emptyBoard(), [0, 0, 0], new Array(9).fill(B), none);
    expect(r.gain).toBe(false);
  });

  it('홀드된 열은 바뀌지 않는다', () => {
    const board = emptyBoard();
    board[2] = { unit: 'shield', level: 2 };
    const syms: SymbolId[] = ['archer', B, 'blade', B, B, B, B, B, B];
    applySpin(db, board, [0, 0, 0], syms, [false, false, true]);
    expect(board[2]).toEqual({ unit: 'shield', level: 2 });
    expect(board[0]).toEqual({ unit: 'archer', level: 1 });
  });

  it('라인 매치: 가로/세로/대각선, 라인의 유닛 +1 레벨 (상한 준수)', () => {
    const syms: SymbolId[] = ['blade', 'blade', 'blade', B, 'blade', B, B, B, 'blade'];
    const lines = findLines(db, syms);
    expect(lines.map((l) => l.kind).sort()).toEqual(['diag', 'row']);
    const board = emptyBoard();
    board[0] = { unit: 'blade', level: db.rules.maxLevel };
    const r = applySpin(db, board, [0, 0, 0], syms, none);
    expect(board[0]?.level).toBe(db.rules.maxLevel);
    expect(board[1]?.level).toBe(2); // 배치 1 + 라인 1
    expect(board[4]?.level).toBe(2);
    expect(r.lines.length).toBe(2);
  });

  it('빈칸 3개 라인은 매치가 아니다', () => {
    expect(findLines(db, new Array(9).fill(B))).toEqual([]);
  });
});

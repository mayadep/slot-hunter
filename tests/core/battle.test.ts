import { describe, expect, it } from 'vitest';
import { createBattle, tickBattle } from '../../src/core/battle';
import { makeStream } from '../../src/core/rng';
import { emptyBoard } from '../../src/core/slot';
import { planWave } from '../../src/core/waves';
import { baseContent } from '../../src/content/base';
import type { Board, WavePlan } from '../../src/core/types';

const db = baseContent;

const plan = (spawns: WavePlan['spawns'], boss = false): WavePlan => ({ index: 0, boss, spawns, hpMult: 1, atkMult: 1 });
const run = (board: Board, p: WavePlan, lives = 99) => {
  const b = createBattle(db, board, p, makeStream(1), { lives, recordEvents: true });
  while (!tickBattle(db, b));
  return b;
};

describe('battle', () => {
  it('빈 진형이면 적이 기지까지 와서 누수', () => {
    const b = run(emptyBoard(), plan([{ enemy: 'grunt', lane: 0, tick: 0 }]));
    expect(b.leaked).toBe(1);
    expect(b.hitTickCap).toBe(false);
  });

  it('방패병이 레인을 막고 졸개를 처치', () => {
    const board = emptyBoard();
    board[2] = { unit: 'shield', level: 1 }; // 레인 A 전열
    const b = run(board, plan([{ enemy: 'grunt', lane: 0, tick: 0 }]));
    expect(b.leaked).toBe(0);
    expect(b.events.some((e) => e.t === 'death' && e.side === 'enemy')).toBe(true);
  });

  it('다른 레인은 막지 못한다', () => {
    const board = emptyBoard();
    board[2] = { unit: 'shield', level: 1 };
    const b = run(board, plan([{ enemy: 'grunt', lane: 1, tick: 0 }]));
    expect(b.leaked).toBe(1);
  });

  it('도약꾼은 첫 저지 유닛을 뛰어넘는다', () => {
    const board = emptyBoard();
    board[2] = { unit: 'shield', level: 1 };
    const b = createBattle(db, board, plan([{ enemy: 'runner', lane: 0, tick: 0 }]), makeStream(1), { lives: 99 });
    let leapt = false;
    while (!tickBattle(db, b)) {
      const e = b.enemies[0];
      if (e && e.alive && e.x < db.rules.columnX[2]) leapt = true;
    }
    expect(leapt).toBe(true);
  });

  it('침뱉이는 사거리에서 멈춰 사격한다', () => {
    const board = emptyBoard();
    board[2] = { unit: 'shield', level: 1 };
    const b = createBattle(db, board, plan([{ enemy: 'spitter', lane: 0, tick: 0 }]), makeStream(1), { lives: 99, recordEvents: true });
    for (let i = 0; i < 200; i++) tickBattle(db, b);
    const e = b.enemies[0];
    expect(e?.x).toBeGreaterThan(db.rules.columnX[2] + 10);
    expect(b.events.some((ev) => ev.t === 'hit' && ev.from === 'enemy')).toBe(true);
  });

  it('침뱉이 사격은 저지 유닛 바로 뒤 유닛에게 넘어가고, 뒤가 비면 저지 유닛이 맞는다', () => {
    const shots = (board: Board): Set<number> => {
      const b = createBattle(db, board, plan([{ enemy: 'spitter', lane: 0, tick: 0 }]), makeStream(1), { lives: 99, recordEvents: true });
      for (let i = 0; i < 200; i++) tickBattle(db, b);
      return new Set(b.events.flatMap((ev) => (ev.t === 'hit' && ev.from === 'enemy' ? [ev.target] : [])));
    };
    const alone = emptyBoard();
    alone[2] = { unit: 'shield', level: 1 };
    expect([...shots(alone)]).toEqual([2]);
    const backed = emptyBoard();
    backed[2] = { unit: 'shield', level: 7 };
    backed[1] = { unit: 'shield', level: 7 };
    backed[0] = { unit: 'shield', level: 7 };
    expect([...shots(backed)]).toEqual([1]); // 한 칸 뒤만 (맨 뒤는 안 맞음)
  });

  it('회복만 하는 교착도 연장전 규칙으로 틱 상한 전에 끝난다', () => {
    const board = emptyBoard();
    board[2] = { unit: 'cleric', level: 7 };
    board[1] = { unit: 'cleric', level: 7 };
    const b = run(board, plan([{ enemy: 'grunt', lane: 0, tick: 0 }]));
    expect(b.hitTickCap).toBe(false);
    expect(b.tick).toBeLessThan(db.rules.maxTicksPerWave);
  });

  it('라이프만큼 누수되면 즉시 종료', () => {
    const spawns = Array.from({ length: 5 }, (_, i) => ({ enemy: 'grunt', lane: 0, tick: i }));
    const b = run(emptyBoard(), plan(spawns), 2);
    expect(b.leaked).toBeGreaterThanOrEqual(2);
    expect(b.done).toBe(true);
  });

  it('모든 웨이브가 다양한 진형에서 틱 상한에 걸리지 않는다', () => {
    const comps: Board[] = [
      emptyBoard(),
      ['cleric', 'cleric', 'cleric', 'cleric', 'cleric', 'cleric', 'cleric', 'cleric', 'cleric'].map((u) => ({ unit: u, level: 7 })),
      ['archer', 'blade', 'shield', 'cleric', 'blade', 'shield', 'bomber', 'frost', 'shield'].map((u) => ({ unit: u, level: 4 })),
      ['frost', 'frost', 'shield', 'frost', 'cleric', 'shield', 'frost', 'frost', 'shield'].map((u) => ({ unit: u, level: 7 })),
    ];
    for (const board of comps) {
      for (let w = 0; w < 30; w += 3) {
        const b = run(board, planWave(db, 5, w));
        expect(b.hitTickCap).toBe(false);
      }
    }
  });
});

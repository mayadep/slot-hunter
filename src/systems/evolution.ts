// S5_evolution: 일정 레벨 도달 칸을 2갈래 중 하나로 전직시킨다. 분기마다 행동(fx)이 다르다. flag: sys.evolution
// 전직은 칸 단위 영구 선택이며(유닛이 교체되면 소실), 행동 변경 + 쿨다운 trade-off 만 사용한다 (스탯 배수 금지).
import type { Action, BattleState, ContentDB, GameSystem, RunState, UnitBehaviorId } from '../core/index';

export const EVOLUTION_ID = 'evolution';
export const EVOLUTION_FLAG = 'sys.evolution';

export interface Branch {
  id: string;
  fx: Record<string, number>;
}

export interface EvolutionParams {
  minLevel: number;
  branches: Partial<Record<UnitBehaviorId, [Branch, Branch]>>;
}

export const EVOLUTION_PARAMS: EvolutionParams = {
  minLevel: 4,
  branches: {
    guard: [{ id: 'bastion', fx: { stunEvery: 2, cdAdd: 12 } }, { id: 'wall', fx: { cdAdd: -1 } }],
    shoot: [{ id: 'piercer', fx: { pierce: 1, cdAdd: 9 } }, { id: 'rapid', fx: { cdAdd: -1 } }],
    cleave: [{ id: 'whirl', fx: { cdAdd: -1 } }, { id: 'heavy', fx: { cdAdd: 4 } }],
    bombard: [{ id: 'barrage', fx: { cdAdd: -3 } }, { id: 'siege', fx: { cdAdd: 10 } }],
  },
};

/** 칸 index → "유닛:분기" */
export interface EvolutionState {
  evolved: Record<number, string>;
}

function st(s: RunState): EvolutionState {
  return s.sys[EVOLUTION_ID] as EvolutionState;
}

export function makeEvolution(p: EvolutionParams = EVOLUTION_PARAMS): GameSystem {
  const branchesOf = (db: ContentDB, unit: string) => p.branches[db.units[unit]?.behavior as UnitBehaviorId];
  const done = (s: RunState, cell: number, unit: string): boolean => st(s).evolved[cell]?.startsWith(`${unit}:`) === true;
  return {
    id: EVOLUTION_ID,
    flag: EVOLUTION_FLAG,
    init(_db: ContentDB, s: RunState) {
      s.sys[EVOLUTION_ID] = { evolved: {} } satisfies EvolutionState;
    },
    legalActions(db, s, actions) {
      const out: Action[] = [...actions];
      s.board.forEach((c, cell) => {
        if (!c || c.level < p.minLevel || done(s, cell, c.unit)) return;
        for (const b of branchesOf(db, c.unit) ?? []) out.push({ type: 'evolve', cell, branch: b.id });
      });
      return out;
    },
    applyAction(db, s, action) {
      if (action.type !== 'evolve') return false;
      const cell = Number((action as { cell?: unknown }).cell);
      const branch = String((action as { branch?: unknown }).branch);
      const c = s.board[cell];
      if (!c || c.level < p.minLevel || done(s, cell, c.unit) || !branchesOf(db, c.unit)?.some((b) => b.id === branch)) {
        throw new Error('invalid evolve');
      }
      st(s).evolved[cell] = `${c.unit}:${branch}`;
      return true;
    },
    onWaveStart(db: ContentDB, s: RunState, b: BattleState) {
      for (const u of b.units) {
        const tag = st(s).evolved[u.cell];
        if (!tag?.startsWith(`${u.def}:`)) continue;
        const br = branchesOf(db, u.def)?.find((x) => x.id === tag.slice(u.def.length + 1));
        if (br) Object.assign(u.fx, br.fx);
      }
    },
  };
}

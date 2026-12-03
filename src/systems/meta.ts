// S6_meta: 영구 성장 = 선택지 해금만 (스탯 상승 금지). flag: sys.meta
// 메타 단계는 flag 로 주어진다: 'meta.1'(중간) / 'meta.2'(최대). 둘 다 없으면 0단계.
// 해금되는 것은 "시작 서약" 선택지이며, 서약은 행동 변경 + 쿨다운 trade-off 뿐이다. 선택하지 않아도 된다.
import type { Action, BattleState, ContentDB, GameSystem, RunState, UnitBehaviorId } from '../core/index';

export const META_ID = 'meta';
export const META_FLAG = 'sys.meta';

export interface Vow {
  id: string;
  unlockLevel: number;
  behavior: UnitBehaviorId;
  fx: Record<string, number>;
}

export const VOWS: Vow[] = [
  { id: 'guard_vow', unlockLevel: 1, behavior: 'guard', fx: { stunEvery: 3, cdAdd: 8 } },
  { id: 'archer_vow', unlockLevel: 2, behavior: 'shoot', fx: { pierce: 1, cdAdd: 8 } },
];

export interface MetaState {
  level: number;
  vow: string | null;
  decided: boolean;
}

function st(s: RunState): MetaState {
  return s.sys[META_ID] as MetaState;
}

export function metaLevel(flags: Record<string, boolean>): number {
  return flags['meta.2'] ? 2 : flags['meta.1'] ? 1 : 0;
}

export function makeMeta(vows: Vow[] = VOWS): GameSystem {
  return {
    id: META_ID,
    flag: META_FLAG,
    init(_db: ContentDB, s: RunState) {
      s.sys[META_ID] = { level: metaLevel(s.flags), vow: null, decided: false } satisfies MetaState;
    },
    legalActions(_db, s, actions) {
      const m = st(s);
      if (m.decided) return actions;
      const out: Action[] = [...actions];
      for (const v of vows) if (v.unlockLevel <= m.level) out.push({ type: 'vow', vow: v.id });
      return out;
    },
    applyAction(_db, s, action) {
      if (action.type !== 'vow') return false;
      const m = st(s);
      const id = String((action as { vow?: unknown }).vow);
      const v = vows.find((x) => x.id === id);
      if (m.decided || !v || v.unlockLevel > m.level) throw new Error('invalid vow');
      m.vow = id;
      m.decided = true;
      return true;
    },
    onWaveStart(db: ContentDB, s: RunState, b: BattleState) {
      const v = vows.find((x) => x.id === st(s).vow);
      if (!v) return;
      for (const u of b.units) {
        if (db.units[u.def]?.behavior !== v.behavior) continue;
        // 아이템/전직이 이미 더 짧은 기절 주기를 줬으면 서약이 덮어쓰지 않는다
        const stun = u.fx.stunEvery;
        Object.assign(u.fx, v.fx);
        if (stun !== undefined) u.fx.stunEvery = Math.min(stun, u.fx.stunEvery ?? stun);
      }
    },
  };
}

// S3_synergy: 인접/라인 배치가 유닛의 '행동'을 바꾼다 (스탯 % 상승 금지). flag: sys.synergy
// 진형(슬롯 결과)이 곧 시너지 구성이므로 전투 시작 시 보드를 읽어 UnitEntity.fx 만 설정한다.
import type { BattleState, ContentDB, GameSystem, RunState } from '../core/index';

export const SYNERGY_ID = 'synergy';
export const SYNERGY_FLAG = 'sys.synergy';

export interface SynergyParams {
  humanStunEvery: number; // 인간 인접 시 방패병 기절 주기 (기본 3 → 2)
  elfPierce: number; // 같은 가로줄 엘프 2기 이상이면 사격 관통
}

export const SYNERGY_PARAMS: SynergyParams = { humanStunEvery: 2, elfPierce: 1 };

const adjacent = (i: number, j: number): boolean =>
  j === i + 3 || j === i - 3 || (j === i + 1 && i % 3 !== 2) || (j === i - 1 && i % 3 !== 0);

export function makeSynergy(p: SynergyParams = SYNERGY_PARAMS): GameSystem {
  return {
    id: SYNERGY_ID,
    flag: SYNERGY_FLAG,
    onWaveStart(db: ContentDB, _s: RunState, b: BattleState) {
      const tagsOf = (cell: number): string[] => {
        const u = b.units.find((x) => x.cell === cell);
        return u ? (db.units[u.def]?.tags ?? []) : [];
      };
      for (const u of b.units) {
        const def = db.units[u.def];
        if (!def) continue;
        // 인간 결속: 상하좌우에 다른 인간이 있으면 방패병 기절 주기 단축
        if (def.behavior === 'guard' && b.units.some((o) => o !== u && adjacent(u.cell, o.cell) && tagsOf(o.cell).includes('human'))) {
          u.fx.stunEvery = p.humanStunEvery;
        }
        // 엘프 사선: 같은 가로줄에 엘프가 2기 이상이면 궁수 사격이 관통
        if (def.behavior === 'shoot' && def.tags.includes('elf')) {
          const elves = b.units.filter((o) => o.row === u.row && tagsOf(o.cell).includes('elf')).length;
          if (elves >= 2) u.fx.pierce = p.elfPierce;
        }
      }
    },
  };
}

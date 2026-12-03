// S2_agency: 홀드/리스핀 + 잭팟 게이지 + 이자 경제. flag: sys.agency
// 출력 랜덤 → 입력 랜덤: 스핀 결과를 보고 어떤 릴을 지킬지, 골드를 더 써서 다시 돌릴지 결정한다.
import type { Action, ContentDB, GameSystem, RunState } from '../core/index';

export const AGENCY_ID = 'agency';
export const AGENCY_FLAG = 'sys.agency';

export interface AgencyParams {
  extraSpins: number; // 웨이브당 추가 스핀 (첫 스핀은 무료)
  holdsPerWave: number; // 웨이브당 홀드 가능한 릴 횟수 (릴 1개 홀드 = 1회)
  startGold: number;
  incomePerWave: number;
  interestPer: number; // 보유 골드 이 만큼마다 이자 1
  interestCap: number;
  gaugeMax: number; // 무소득 스핀 이 횟수 누적 시 잭팟
  protectLevel: number; // 이 레벨 이상 유닛은 다른 심볼로 교체되지 않음
  swapsPerWave: number; // 웨이브당 진형 칸 맞바꾸기 횟수 (배치된 유닛 재배치 = 결정)
  essenceCap: number; // 만렙 초과 스핀으로 적립하는 정수의 상한
}

export const AGENCY_PARAMS: AgencyParams = {
  extraSpins: 3,
  holdsPerWave: 2,
  startGold: 2,
  incomePerWave: 3,
  interestPer: 4,
  interestCap: 3,
  gaugeMax: 3,
  protectLevel: 1,
  swapsPerWave: 1,
  essenceCap: 12,
};

export interface AgencyState {
  gold: number;
  holdsLeft: number;
  gauge: number;
  swapsLeft: number;
}

export const popcount = (m: number): number => (m & 1) + ((m >> 1) & 1) + ((m >> 2) & 1);

/** n번째(0-base) 스핀 비용. 첫 스핀 무료, 이후 1,2,3... 웨이브마다 초기화 */
export const spinCost = (spinsUsed: number): number => spinsUsed;

/** 지금 골드를 남긴 채 웨이브가 끝나면 받는 수입과 그중 이자 */
export function waveIncome(gold: number, p: AgencyParams = AGENCY_PARAMS): { total: number; interest: number } {
  const interest = Math.min(p.interestCap, Math.floor(gold / p.interestPer));
  return { total: p.incomePerWave + interest, interest };
}

function st(s: RunState): AgencyState {
  return s.sys[AGENCY_ID] as AgencyState;
}

function holdMask(a: Action): number {
  const h = (a as { hold?: unknown }).hold;
  return typeof h === 'number' ? h & 7 : 0;
}

export function makeAgency(p: AgencyParams = AGENCY_PARAMS): GameSystem {
  return {
    id: AGENCY_ID,
    flag: AGENCY_FLAG,
    init(_db: ContentDB, s: RunState) {
      s.sys[AGENCY_ID] = { gold: p.startGold, holdsLeft: p.holdsPerWave, gauge: 0, swapsLeft: p.swapsPerWave } satisfies AgencyState;
    },
    extraSpins: () => p.extraSpins,
    legalActions(db, s, actions) {
      const a = st(s);
      const out: Action[] = actions.filter((x) => x.type !== 'spin');
      if (actions.some((x) => x.type === 'spin') && a.gold >= spinCost(s.spinsUsed)) {
        const spins: Action[] = [{ type: 'spin' }];
        if (s.spinsUsed >= 1) {
          for (let m = 1; m <= 7; m++) if (popcount(m) <= a.holdsLeft) spins.push({ type: 'spin', hold: m });
        }
        out.unshift(...spins);
      }
      // 진형이 전부 Lv4+ 이면 첫 스핀을 건너뛰고 바로 전투 가능 (포화 후 무의미한 스핀 제거)
      if (s.spinsUsed === 0 && s.board.every((c) => c !== null && c.level >= 4) && !out.some((x) => x.type === 'fight')) {
        out.push({ type: 'fight' });
      }
      // 재배치: 첫 스핀 이후 두 칸을 맞바꾼다 (한쪽만 차 있으면 이동)
      if (s.spinsUsed >= 1 && a.swapsLeft > 0) {
        for (let i = 0; i < 9; i++) {
          for (let j = i + 1; j < 9; j++) {
            if (!(j === i + 3 || (j === i + 1 && i % 3 !== 2))) continue; // 상하좌우 인접 칸만
            const x = s.board[i];
            const y = s.board[j];
            if ((x || y) && !(x && y && x.unit === y.unit && x.level === y.level)) out.push({ type: 'swap', a: i, b: j });
          }
        }
      }
      // 잭팟: 게이지가 차면 칸 1개와 유닛 1종을 지정
      if (a.gauge >= p.gaugeMax) {
        for (let cell = 0; cell < 9; cell++) {
          for (const unit of Object.keys(db.units)) out.push({ type: 'jackpot', cell, unit });
        }
      }
      return out;
    },
    applyAction(db, s, action) {
      const a = st(s);
      if (action.type === 'swap') {
        const i = Number((action as { a?: unknown }).a);
        const j = Number((action as { b?: unknown }).b);
        if (a.swapsLeft <= 0 || s.spinsUsed < 1 || !(i >= 0 && i < 9 && j >= 0 && j < 9) || i === j) throw new Error('invalid swap');
        const lo = Math.min(i, j);
        const hi = Math.max(i, j);
        if (!(hi === lo + 3 || (hi === lo + 1 && lo % 3 !== 2))) throw new Error('invalid swap: not adjacent');
        const tmp = s.board[i] ?? null;
        s.board[i] = s.board[j] ?? null;
        s.board[j] = tmp;
        a.swapsLeft--;
        return true;
      }
      if (action.type !== 'jackpot') return false;
      const cell = Number((action as { cell?: unknown }).cell);
      const unit = String((action as { unit?: unknown }).unit);
      if (a.gauge < p.gaugeMax || !(cell >= 0 && cell < 9) || !db.units[unit]) throw new Error('invalid jackpot');
      const cur = s.board[cell];
      if (cur && cur.unit === unit) cur.level = Math.min(db.rules.maxLevel, cur.level + 1);
      else s.board[cell] = { unit, level: 1 };
      a.gauge = 0;
      return true;
    },
    beforeSpin(_db, s, ctx) {
      const a = st(s);
      const cost = spinCost(s.spinsUsed);
      if (a.gold < cost) throw new Error('spin: not enough gold');
      a.gold -= cost;
      const m = s.spinsUsed >= 1 ? holdMask(ctx.request) : 0;
      if (popcount(m) > a.holdsLeft) throw new Error('spin: not enough holds');
      a.holdsLeft -= popcount(m);
      ctx.protectLevel = p.protectLevel;
      ctx.overflowSink = true;
      ctx.held = [(m & 1) !== 0, (m & 2) !== 0, (m & 4) !== 0];
    },
    afterSpin(_db, s, result) {
      const a = st(s);
      a.gauge = result.gain ? 0 : Math.min(p.gaugeMax, a.gauge + 1);
      if (result.overflow) s.essence = Math.min(p.essenceCap, (s.essence ?? 0) + result.overflow);
    },
    onWaveEnd(_db, s) {
      const a = st(s);
      a.gold += waveIncome(a.gold, p).total;
      a.holdsLeft = p.holdsPerWave;
      a.swapsLeft = p.swapsPerWave;
    },
  };
}

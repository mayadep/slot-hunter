import { describe, expect, it } from 'vitest';
import { createGame, legalActions, newRun, stateHash, step, type Game, type RunState } from '../src/core/index';
import { baseContent } from '../src/content/base';
import { ALL_SYSTEMS } from '../src/systems/index';
import { AGENCY_FLAG, type AgencyState } from '../src/systems/agency';

const plain: Game = createGame(baseContent);
const withSys: Game = createGame(baseContent, ALL_SYSTEMS);

function play(g: Game, s: RunState): RunState {
  while (s.phase === 'prep') step(g, s, legalActions(g, s)[0]!);
  return s;
}

describe('sys.agency', () => {
  it('flag off 면 시스템 미등록과 결과 해시가 동일 (20 시드)', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const a = play(plain, newRun(plain, seed, { base: true }));
      const b = play(withSys, newRun(withSys, seed, { base: true }));
      expect(stateHash(b)).toBe(stateHash(a));
    }
  });

  it('만렙 칸에 같은 심볼이 떨어지면 정수를 적립하고(상한) 소득으로 센다', () => {
    const f = { base: true, [AGENCY_FLAG]: true };
    // 같은 시드의 첫 스핀 결과로 진형을 미리 만렙으로 채워 초과 스택을 만든다
    const probe = newRun(withSys, 11, f);
    step(withSys, probe, { type: 'spin' });
    const s = newRun(withSys, 11, f);
    s.board = probe.board.map((c) => (c ? { unit: c.unit, level: baseContent.rules.maxLevel } : null));
    const filled = s.board.filter((c) => c !== null).length;
    expect(filled).toBeGreaterThan(0);
    s.essence = 11;
    step(withSys, s, { type: 'spin' });
    expect(s.lastSpin!.overflow).toBe(filled);
    expect(s.lastSpin!.gain).toBe(true);
    expect(s.essence).toBe(12);
  });

  it('flag on 은 결정론적', () => {
    for (let seed = 1; seed <= 10; seed++) {
      const f = { base: true, [AGENCY_FLAG]: true };
      expect(stateHash(play(withSys, newRun(withSys, seed, f)))).toBe(stateHash(play(withSys, newRun(withSys, seed, f))));
    }
  });

  it('홀드한 릴은 이전 스톱을 유지하고 홀드 횟수/골드가 차감된다', () => {
    const s = newRun(withSys, 5, { base: true, [AGENCY_FLAG]: true });
    step(withSys, s, { type: 'spin' });
    const stops = s.lastSpin!.stops;
    step(withSys, s, { type: 'spin', hold: 0b010 });
    expect(s.lastSpin!.stops[1]).toBe(stops[1]);
    const a = s.sys.agency as AgencyState;
    expect(a.holdsLeft).toBe(1);
    expect(a.gold).toBe(1); // 시작 2 - 두 번째 스핀 비용 1
  });

  it('첫 스핀은 홀드 불가, 골드가 모자라면 스핀 선택지가 사라진다', () => {
    const s = newRun(withSys, 6, { base: true, [AGENCY_FLAG]: true });
    expect(legalActions(withSys, s).some((a) => a.type === 'spin' && 'hold' in a)).toBe(false);
    (s.sys.agency as AgencyState).gold = 0;
    step(withSys, s, { type: 'spin' });
    expect(legalActions(withSys, s).some((a) => a.type === 'spin')).toBe(false);
  });

  it('웨이브 종료 시 소득 + 이자(상한)', () => {
    const s = newRun(withSys, 7, { base: true, [AGENCY_FLAG]: true });
    (s.sys.agency as AgencyState).gold = 100;
    step(withSys, s, { type: 'spin' });
    step(withSys, s, { type: 'fight' });
    expect((s.sys.agency as AgencyState).gold).toBe(100 + 3 + 3);
  });

  it('잭팟 게이지가 차면 칸/유닛 지정 행동이 열린다', () => {
    const s = newRun(withSys, 8, { base: true, [AGENCY_FLAG]: true });
    (s.sys.agency as AgencyState).gauge = 3;
    const jp = legalActions(withSys, s).filter((a) => a.type === 'jackpot');
    expect(jp.length).toBe(9 * Object.keys(baseContent.units).length);
    step(withSys, s, jp[0]!);
    expect(s.board[0]).not.toBeNull();
    expect((s.sys.agency as AgencyState).gauge).toBe(0);
  });
});

// render 스모크 테스트: Pixi 없이 컨트롤러 + 뷰모델만으로 한 런을 끝까지 플레이한다.
import { describe, expect, it } from 'vitest';
import { newRun, step, stateHash } from '../../src/core/index';
import { PlayController } from '../../src/render/controller';
import { battleView, boardView, spinningSymbols } from '../../src/render/viewmodel';
import { DEFAULT_FLAGS, makeGame } from '../../src/sim/setup';

describe('render smoke', () => {
  it('플레이 화면 루프로 런을 끝까지 진행하고, step() 기반 런과 같은 상태가 된다', () => {
    const game = makeGame();
    const ctl = new PlayController(game, 1234, DEFAULT_FLAGS);
    const ref = newRun(game, 1234, DEFAULT_FLAGS);
    let guard = 0;
    while (ctl.mode !== 'over' && guard++ < 200) {
      expect(ctl.doSpin()).toBe(true);
      step(game, ref, { type: 'spin' });
      const spin = ctl.spin;
      expect(spin).not.toBeNull();
      if (spin) {
        const mid = spinningSymbols(game.db, spin.stops, spin.heldReels, 100);
        expect(mid.symbols).toHaveLength(9);
        const end = spinningSymbols(game.db, spin.stops, spin.heldReels, 1e9);
        expect(end.done).toBe(true);
        expect(end.symbols).toEqual(spin.symbols);
      }
      ctl.fastForward();
      expect(ctl.mode).toBe('prep');
      expect(boardView(game.db, ctl.run.board, null, [false, false, false])).toHaveLength(9);
      expect(ctl.doFight()).toBe(true);
      ctl.update(500);
      if (ctl.battle) {
        const v = battleView(game.db, ctl.battle);
        expect(v.units.length).toBeGreaterThan(0);
        for (const s of [...v.units, ...v.enemies]) {
          expect(Number.isFinite(s.x) && Number.isFinite(s.y)).toBe(true);
        }
      }
      ctl.fastForward();
      step(game, ref, { type: 'fight' });
      expect(stateHash(ctl.run)).toBe(stateHash(ref));
    }
    expect(ctl.mode).toBe('over');
    expect(['won', 'lost']).toContain(ctl.run.phase);
    expect(ctl.canSpin()).toBe(false);
    ctl.restart(99);
    expect(ctl.mode).toBe('prep');
    expect(ctl.canSpin()).toBe(true);
    expect(ctl.canFight()).toBe(false);
  });
});

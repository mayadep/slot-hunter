// render 스모크 테스트: Pixi 없이 컨트롤러 + 뷰모델만으로 한 런을 끝까지 플레이한다.
import { describe, expect, it } from 'vitest';
import { applySpin, beginWave, emptyBoard, newRun, step, stateHash, tickBattle } from '../../src/core/index';
import { PlayController } from '../../src/render/controller';
import { isPrimaryPress, keyCommand, type KeyInput } from '../../src/render/input';
import { theme } from '../../src/render/theme';
import { ITEMS } from '../../src/content/items';
import { cellHint, effectText, enemyText, evolveHint, hintText, itemText, laneText, leakText, levelText, overText,overtimeText, panelEntries, statusLines, unitText, vowHint, waveText, wildCells } from '../../src/render/panel';
import { AGENCY_PARAMS } from '../../src/systems/agency';
import { ITEMS_PARAMS } from '../../src/systems/items';
import { battleView, boardView, cellAt, cellCenter, clampCenterX,eventPopup, laneToPy, spinningSymbols, xToPx } from '../../src/render/viewmodel';
import { DEFAULT_FLAGS, makeGame } from '../../src/sim/setup';

describe('render smoke', () => {
  it('조합키와 키 반복은 게임 행동이 아니다', () => {
    const press = (key: string, mod: Partial<KeyInput> = {}) => keyCommand({ key, ctrlKey: false, metaKey: false, altKey: false, repeat: false, ...mod });
    expect(press(' ')).toEqual({ type: 'spin' });
    expect(press('F')).toEqual({ type: 'fight' });
    expect(press('2')).toEqual({ type: 'hold', col: 1 });
    expect(press('x')).toBeNull();
    expect(press('f', { ctrlKey: true })).toBeNull();
    expect(press('n', { metaKey: true })).toBeNull();
    expect(press('1', { altKey: true })).toBeNull();
    expect(press(' ', { repeat: true })).toBeNull();
  });

  it('한글 입력 상태의 단축키는 물리 키 위치로 읽고, 영문 배열은 찍힌 글자를 따른다', () => {
    const press = (key: string, code: string, repeat = false) => keyCommand({ key, code, ctrlKey: false, metaKey: false, altKey: false, repeat });
    expect(press('ㄹ', 'KeyF')).toEqual({ type: 'fight' });
    expect(press('ㄴ', 'KeyS')).toEqual({ type: 'speed' });
    expect(press('Process', 'KeyN')).toEqual({ type: 'restart' });
    expect(press('ㅔ', 'KeyP')).toEqual({ type: 'pause' });
    expect(press('u', 'KeyF')).toBeNull(); // 다른 영문 배열: 찍힌 글자가 아닌 위치로 행동하지 않는다
    expect(press('Enter', 'Enter')).toBeNull();
    expect(press('ㄹ', 'KeyF', true)).toBeNull();
  });

  it('Esc 는 고른 칸과 새 런 확인 대기를 풀고 런은 건드리지 않는다', () => {
    expect(keyCommand({ key: 'Escape', code: 'Escape', ctrlKey: false, metaKey: false, altKey: false, repeat: false })).toEqual({ type: 'cancel' });
    const game = makeGame();
    const ctl = new PlayController(game, 1234, DEFAULT_FLAGS);
    ctl.doSpin();
    ctl.fastForward();
    ctl.selectCell(4);
    expect(ctl.requestRestart(1)).toBe(false);
    const before = stateHash(ctl.run);
    ctl.cancel();
    expect(ctl.selected).toBeNull();
    expect(ctl.restartArmed).toBe(false);
    expect(stateHash(ctl.run)).toBe(before);
  });

  it('주 버튼(왼쪽 클릭/터치)만 게임 행동이 된다', () => {
    expect([0, 1, 2, 3, 4].map(isPrimaryPress)).toEqual([true, false, false, false, false]);
  });

  it('가운데 정렬 문구는 화면 좌우 끝에서 안쪽으로 당겨진다', () => {
    expect(clampCenterX(600, 100)).toBe(600);
    expect(clampCenterX(1210, 170)).toBe(1280 - 85 - 4);
    expect(clampCenterX(10, 100)).toBe(54);
  });

  it('진행 중인 런은 새 런을 한 번 더 눌러야 버리고, 시간이 지나거나 다른 행동을 하면 확인이 풀린다', () => {
    const game = makeGame();
    const ctl = new PlayController(game, 1234, DEFAULT_FLAGS);
    expect(ctl.requestRestart(2)).toBe(true); // 아직 아무것도 안 한 런
    ctl.doSpin();
    ctl.fastForward();
    expect(ctl.requestRestart(3)).toBe(false);
    expect(ctl.restartArmed).toBe(true);
    expect(ctl.run.seed).toBe(2);
    ctl.update(theme.motion.restartConfirmMs);
    expect(ctl.restartArmed).toBe(false);
    expect(ctl.requestRestart(3)).toBe(false);
    ctl.doSpin();
    expect(ctl.restartArmed).toBe(false);
    ctl.fastForward();
    expect(ctl.requestRestart(3)).toBe(false);
    expect(ctl.requestRestart(3)).toBe(true);
    expect(ctl.run.seed).toBe(3);
    ctl.mode = 'over';
    expect(ctl.requestRestart(4)).toBe(true);
  });

  it('끝난 런만 같은 시드로 처음부터 다시 할 수 있다', () => {
    expect(keyCommand({ key: 'r', ctrlKey: false, metaKey: false, altKey: false, repeat: false })).toEqual({ type: 'replay' });
    expect(keyCommand({ key: 'r', ctrlKey: true, metaKey: false, altKey: false, repeat: false })).toBeNull(); // 새로고침은 브라우저 몫
    const game = makeGame();
    const ctl = new PlayController(game, 1234, DEFAULT_FLAGS);
    const start = stateHash(ctl.run);
    ctl.doSpin();
    ctl.fastForward();
    expect(ctl.replay()).toBe(false);
    expect(ctl.run.spinsUsed).toBe(1);
    ctl.mode = 'over';
    expect(ctl.replay()).toBe(true);
    expect(ctl.mode).toBe('prep');
    expect(stateHash(ctl.run)).toBe(start);
  });

  it('일시정지는 전투 시간만 멈추고, 풀고 끝낸 결과는 step() 기반 런과 같다', () => {
    const game = makeGame();
    const ctl = new PlayController(game, 1234, DEFAULT_FLAGS);
    const ref = newRun(game, 1234, DEFAULT_FLAGS);
    expect(ctl.togglePause()).toBe(false); // 전투 밖에서는 멈출 것이 없다
    ctl.doSpin();
    step(game, ref, { type: 'spin' });
    ctl.fastForward();
    expect(ctl.doFight()).toBe(true);
    ctl.update(500);
    const tick = ctl.battle?.tick;
    expect(ctl.togglePause()).toBe(true);
    expect(ctl.update(5000)).toEqual([]);
    expect(ctl.battle?.tick).toBe(tick);
    ctl.togglePause();
    ctl.fastForward();
    step(game, ref, { type: 'fight' });
    expect(stateHash(ctl.run)).toBe(stateHash(ref));
    ctl.doSpin();
    ctl.fastForward();
    ctl.doFight();
    ctl.togglePause();
    ctl.restart(1);
    expect(ctl.paused).toBe(false);
  });

  it('홀드, 칸 선택, 패널 행동이 core 의 합법 행동을 그대로 실행한다', () => {
    const game = makeGame();
    const ctl = new PlayController(game, 1234, DEFAULT_FLAGS);
    const ref = newRun(game, 1234, DEFAULT_FLAGS);
    expect(ctl.toggleHold(0)).toBe(false); // 첫 스핀 전에는 홀드 불가
    const vow = panelEntries(game.db, ctl.legal(), null).find((e) => e.action.type === 'vow');
    expect(vow).toBeDefined();
    if (vow) {
      expect(ctl.perform(vow.action)).toBe(true);
      step(game, ref, vow.action);
      expect(ctl.perform(vow.action)).toBe(false); // 서약은 한 번
    }
    ctl.doSpin();
    step(game, ref, { type: 'spin' });
    ctl.fastForward();
    expect(ctl.toggleHold(1)).toBe(true);
    ctl.doSpin();
    step(game, ref, { type: 'spin', hold: 2 });
    expect(ctl.spin?.heldReels).toEqual([false, true, false]);
    expect(ctl.holdMask).toBe(0);
    expect(ctl.shownHoldMask()).toBe(2); // 릴이 도는 동안에는 지킨 열 표시가 남는다
    expect(ctl.showsForecast()).toBe(true);
    expect(ctl.shownObs().nextWave).toEqual(ctl.obs().nextWave); // 스핀은 다음 웨이브를 바꾸지 않는다
    ctl.fastForward();
    expect(ctl.shownHoldMask()).toBe(0);
    const swaps = ctl.legal().filter((a) => a.type === 'swap');
    expect(swaps.length).toBeGreaterThan(0);
    const cell = Number((swaps[0] as { a?: number }).a);
    expect(panelEntries(game.db, ctl.legal(), null).some((e) => e.action.type === 'swap')).toBe(false);
    ctl.selectCell(cell);
    const swap = panelEntries(game.db, ctl.legal(), ctl.selected).find((e) => e.action.type === 'swap');
    expect(swap).toBeDefined();
    if (swap) {
      expect(ctl.perform(swap.action)).toBe(true);
      step(game, ref, swap.action);
    }
    expect(stateHash(ctl.run)).toBe(stateHash(ref));
    expect(statusLines(ctl.obs()).length).toBeGreaterThanOrEqual(2);
    expect(statusLines(ctl.obs())[0]).toContain(`다음 스핀 ${ctl.run.spinsUsed}`); // n번째 추가 스핀 비용은 n
    expect(statusLines(ctl.obs()).join('\n')).toMatch(/잭팟 게이지 \d\/3/);
  });

  it('칸 선택 안내는 지금 가능한 칸 행동만 알리고, 첫 스핀 전의 전직도 알린다', () => {
    const game = makeGame();
    const ctl = new PlayController(game, 1234, DEFAULT_FLAGS);
    expect(cellHint(ctl.legal())).toBe('');
    ctl.run.board[0] = { unit: 'archer', level: 4 };
    expect(cellHint(ctl.legal())).toBe('칸을 누르면 전직 선택지가 열려');
    ctl.doSpin();
    ctl.fastForward();
    expect(cellHint(ctl.legal())).toContain('맞바꾸기');
  });

  it('와일드 칸 표식은 보유 아이템이 실제로 와일드로 만드는 칸이다', () => {
    const game = makeGame();
    const ctl = new PlayController(game, 1234, DEFAULT_FLAGS);
    expect(wildCells(ctl.obs())).toEqual([]);
    const items = ctl.run.sys.items as { owned: string[] };
    items.owned = ['wild_center'];
    expect(wildCells(ctl.obs())).toEqual([4]);
    expect(itemText('wild_center')).toContain('(W)');
    items.owned = ['volley'];
    expect(wildCells(ctl.obs())).toEqual([]);
  });

  it('상태 줄의 전투 뒤 수입은 실제로 받는 골드와 같다', () => {
    const game = makeGame();
    const ctl = new PlayController(game, 1234, DEFAULT_FLAGS);
    const gold = (): number => Number(/골드 (\d+)/.exec(statusLines(ctl.obs())[0] ?? '')?.[1]);
    for (let w = 0; w < 3 && ctl.run.phase === 'prep'; w++) {
      step(game, ctl.run, { type: 'spin' });
      const before = gold();
      const m = /전투 뒤 \+(\d+) 중 이자 (\d+)/.exec(statusLines(ctl.obs())[0] ?? '');
      expect(m).not.toBeNull();
      expect(statusLines(ctl.obs())[0]).toContain(`/${AGENCY_PARAMS.interestCap}, ${AGENCY_PARAMS.interestPer}골드당 1`);
      step(game, ctl.run, { type: 'fight' });
      expect(gold()).toBe(before + Number(m?.[1]));
    }
  });

  it('칸 효과 미리보기는 합쳐진 결과를 보여주고 런 상태를 바꾸지 않는다', () => {
    const game = makeGame();
    const ctl = new PlayController(game, 1234, DEFAULT_FLAGS);
    ctl.run.board[0] = { unit: 'archer', level: 1 };
    ctl.run.board[1] = { unit: 'archer', level: 1 };
    ctl.run.board[5] = { unit: 'shield', level: 1 };
    const before = stateHash(ctl.run);
    const plainFx = ctl.previewFx();
    expect(effectText(game.db, 'archer', plainFx.get(0) ?? {})).toBe('관통');
    expect(effectText(game.db, 'shield', plainFx.get(5) ?? {})).toBe('');
    expect(stateHash(ctl.run)).toBe(before);
    const vow = ctl.legal().find((a) => a.type === 'vow' && (a as { vow?: string }).vow === 'guard_vow');
    expect(vow && ctl.perform(vow)).toBe(true);
    expect(effectText(game.db, 'shield', ctl.previewFx().get(5) ?? {})).toBe('기절4.2초');
  });

  it('맞바꾸기 버튼은 전직이 풀리거나 다시 붙는 것을 미리 알리고 런 상태를 바꾸지 않는다', () => {
    const game = makeGame();
    const ctl = new PlayController(game, 1234, DEFAULT_FLAGS);
    ctl.doSpin();
    ctl.fastForward();
    ctl.run.board.fill(null);
    ctl.run.board[3] = { unit: 'shield', level: 4 };
    expect(ctl.perform({ type: 'evolve', cell: 3, branch: 'bastion' })).toBe(true);
    ctl.selectCell(3);
    const before = stateHash(ctl.run);
    const away = ctl.panel().find((e) => e.label.startsWith('맞바꾸기 → B중열'));
    expect(away?.label).toContain('요새 전직 풀림');
    expect(stateHash(ctl.run)).toBe(before);
    expect(away && ctl.perform(away.action)).toBe(true);
    const agency = ctl.run.sys.agency as { swapsLeft: number };
    agency.swapsLeft = 1;
    ctl.selectCell(4);
    expect(ctl.panel().find((e) => e.label.startsWith('맞바꾸기 → B후열'))?.label).toContain('요새 전직 붙음');
    expect(ctl.panel().find((e) => e.label.startsWith('맞바꾸기 → A중열'))?.label).not.toContain('전직');
  });

  it('전직한 같은 유닛끼리 맞바꾸면 바뀌는 전직을 한 토막씩 알린다', () => {
    const game = makeGame();
    const ctl = new PlayController(game, 1234, DEFAULT_FLAGS);
    ctl.doSpin();
    ctl.fastForward();
    ctl.run.board.fill(null);
    ctl.run.board[0] = { unit: 'archer', level: 4 };
    ctl.run.board[1] = { unit: 'archer', level: 5 };
    expect(ctl.perform({ type: 'evolve', cell: 0, branch: 'piercer' })).toBe(true);
    expect(ctl.perform({ type: 'evolve', cell: 1, branch: 'rapid' })).toBe(true);
    ctl.selectCell(0);
    const label = ctl.panel().find((e) => e.label.startsWith('맞바꾸기 → A중열'))?.label;
    expect(label).toBe('맞바꾸기 → A중열\n전직 관통수→속사수, 전직 속사수→관통수');
  });

  it('상단 웨이브 요약은 전투 중에는 지금 싸우는 웨이브라고 부른다', () => {
    const game = makeGame();
    const ctl = new PlayController(game, 1234, DEFAULT_FLAGS);
    ctl.doSpin();
    ctl.fastForward();
    const before = waveText(game.db, ctl.obs(), false);
    expect(before.startsWith('다음: ')).toBe(true);
    expect(ctl.doFight()).toBe(true);
    expect(waveText(game.db, ctl.obs(), true)).toBe(before.replace('다음', '지금'));
  });

  it('웨이브가 지나면 적에게 곱해지는 체력/공격 배수를 예고에 쓴다', () => {
    const game = makeGame();
    const o = new PlayController(game, 1234, DEFAULT_FLAGS).obs();
    expect(waveText(game.db, { ...o, wave: 0 }, false)).not.toContain('적 체력');
    const { hpGrowthPerWave: hp, atkGrowthPerWave: atk } = game.db.waves;
    const x = (v: number): number => Number(v.toFixed(2));
    expect(waveText(game.db, { ...o, wave: 10 }, false)).toContain(`적 체력 x${x(1 + 10 * hp)} 공격 x${x(1 + 10 * atk)}`);
  });

  it('릴이 도는 동안 상태 수치는 스핀 직전 값이고 멈춘 뒤에 결과가 보인다', () => {
    const game = makeGame();
    const ctl = new PlayController(game, 1234, DEFAULT_FLAGS);
    const before = ctl.obs();
    expect(ctl.doSpin()).toBe(true);
    expect(ctl.shownObs()).toEqual(before);
    expect(ctl.obs()).not.toEqual(before);
    ctl.fastForward();
    expect(ctl.shownObs()).toEqual(ctl.obs());
  });

  it('전투 중 상태 줄은 지금 할 수 없는 행동을 지금 하라고 하지 않는다', () => {
    const game = makeGame();
    const ctl = new PlayController(game, 1234, DEFAULT_FLAGS);
    (ctl.run.sys.agency as { gauge: number }).gauge = 99;
    const prep = statusLines(ctl.obs()).join(' ');
    const fight = statusLines(ctl.obs(), true).join(' ');
    expect(prep).toContain('지금 칸을 눌러 써');
    expect(prep).toContain('첫 스핀 뒤부터');
    expect(fight).toContain('전투 뒤에 칸을 눌러 써');
    expect(fight).not.toContain('첫 스핀 뒤부터');
  });

  it('고른 칸 설명은 지금 레벨 배수와 다음 레벨 배수를 알린다', () => {
    const { db } = makeGame();
    expect(levelText(db, 1)).toBe('체력·공격 x1→1.55');
    expect(levelText(db, 3)).toBe('체력·공격 x2.1→2.65');
    expect(levelText(db, db.rules.maxLevel)).toBe('체력·공격 x4.3 (만렙)');
    // 회복 유닛은 공격하지 않는다: 같은 배수가 회복량에 붙는다
    expect(levelText(db, 1, 'cleric')).toBe('체력·회복 x1→1.55');
    expect(levelText(db, 1, 'frost')).toBe('체력·공격 x1→1.55');
  });

  it('상태 줄은 코인이 전투 뒤에 얼마 들어오는지 알린다', () => {
    const ctl = new PlayController(makeGame(), 1234, DEFAULT_FLAGS);
    const coins = (): number => (ctl.run.sys.items as { coins: number }).coins;
    const before = coins();
    expect(statusLines(ctl.obs()).join(' ')).toContain(`코인 ${before} (전투 뒤 +${ITEMS_PARAMS.incomePerWave})  아이템 없음`);
    ctl.doSpin();
    ctl.fastForward();
    ctl.doFight();
    ctl.fastForward();
    expect(coins()).toBe(before + ITEMS_PARAMS.incomePerWave);
  });

  it('얻는 것 없이 느려지기만 하는 전직에는 손해만이라고 쓴다', () => {
    const game = makeGame();
    const ctl = new PlayController(game, 1234, DEFAULT_FLAGS);
    ctl.run.board.fill(null);
    ctl.run.board[0] = { unit: 'blade', level: 4 };
    ctl.run.board[1] = { unit: 'archer', level: 4 };
    ctl.run.board[2] = { unit: 'shield', level: 4 };
    const label = (cell: number, name: string): string => {
      ctl.selected = cell;
      return ctl.panel().find((e) => e.label.startsWith(`전직: ${name}`))?.label ?? '';
    };
    expect(label(0, '중검')).toContain('손해만');
    expect(label(0, '회전검')).not.toContain('손해만');
    expect(label(1, '관통수')).not.toContain('손해만'); // 관통을 얻는 대신 느려진다
    expect(label(2, '요새')).toContain('손해만'); // 기절도 간격도 길어진다
    expect(ctl.perform({ type: 'vow', vow: 'guard_vow' })).toBe(true);
    expect(label(2, '요새')).not.toContain('손해만'); // 서약 위에서는 기절이 잦아진다
  });

  it('전직 버튼은 서약/아이템과 합쳐진 이 칸의 실제 결과를 알린다', () => {
    const game = makeGame();
    const ctl = new PlayController(game, 1234, DEFAULT_FLAGS);
    ctl.run.board.fill(null);
    ctl.run.board[0] = { unit: 'archer', level: 4 };
    ctl.selectCell(0);
    const rapid = (): string => ctl.panel().find((e) => e.label.startsWith('전직: 속사수'))?.label ?? '';
    expect(rapid()).toBe('전직: 속사수\n공격 간격 0.9초→0.85초');
    const before = stateHash(ctl.run);
    expect(ctl.perform({ type: 'vow', vow: 'archer_vow' })).toBe(true);
    expect(stateHash(ctl.run)).not.toBe(before);
    ctl.selectCell(0);
    expect(rapid()).toBe('전직: 속사수\n이 칸: 변화 없음');
    ctl.run.board[1] = { unit: 'frost', level: 1 };
    expect(ctl.panel().find((e) => e.label.startsWith('전직: 관통수'))?.label).toContain('전직: 관통수\n이 칸: ');
  });

  it('잭팟 버튼은 칸에 생길 변화를 알리고 런 상태를 바꾸지 않는다', () => {
    const game = makeGame();
    const ctl = new PlayController(game, 1234, DEFAULT_FLAGS);
    ctl.run.board.fill(null);
    ctl.run.board[0] = { unit: 'blade', level: 7 };
    (ctl.run.sys.agency as { gauge: number }).gauge = 3;
    ctl.selectCell(0);
    const before = stateHash(ctl.run);
    const label = (name: string): string => ctl.panel().find((e) => e.label.startsWith(`잭팟: ${name}`))?.label ?? '';
    expect(label('검사')).toBe('잭팟: 검사\n만렙: 변화 없이 게이지만 씀');
    expect(label('궁수')).toBe('잭팟: 궁수\n검사 Lv7 잃고 Lv1');
    expect(stateHash(ctl.run)).toBe(before);
    ctl.selectCell(1);
    expect(label('궁수')).toBe('잭팟: 궁수\n새로 배치 Lv1');
  });

  it('레인 예고는 실제 전투에서 레인별로 처음 등장하는 적과 일치한다', () => {
    const game = makeGame();
    for (let seed = 1; seed <= 10; seed++) {
      const ctl = new PlayController(game, seed, DEFAULT_FLAGS);
      ctl.run.wave = 9; // 보스 웨이브 (소환/레인 이동은 예고에 없음)
      const lanes = ctl.obs().nextWave.lanes;
      const plan = beginWave(game, structuredClone(ctl.run)).plan;
      for (let lane = 0; lane < 3; lane++) {
        const n = Object.values(lanes[lane] ?? {}).reduce((a, b) => a + b, 0);
        expect(n).toBe(plan.spawns.filter((s) => s.lane === lane).length);
      }
      expect(laneText(game.db, lanes[1] ?? {})).toContain('군주x1');
    }
  });

  it('상점 버튼은 가격과 아이템 효과를 함께 보여주고, 모든 아이템에 설명이 있다', () => {
    const game = makeGame();
    for (const item of ITEMS) {
      expect(itemText(item.id)).not.toBe('');
      const [entry] = panelEntries(game.db, [{ type: 'buy', item: item.id }], null);
      expect(entry?.label).toContain(`코인 ${ITEMS_PARAMS.price}`);
      expect(entry?.label).toContain(itemText(item.id));
    }
  });

  it('구매/교환 버튼은 지금 진형에서 달라지는 칸 수를 알리고 런 상태를 바꾸지 않는다', () => {
    const game = makeGame();
    const ctl = new PlayController(game, 1234, DEFAULT_FLAGS);
    ctl.run.board.fill(null);
    ctl.run.board[0] = { unit: 'archer', level: 1 };
    ctl.run.board[1] = { unit: 'archer', level: 1 };
    ctl.run.board[5] = { unit: 'shield', level: 1 };
    const items = ctl.run.sys.items as { coins: number; owned: string[]; shop: string[] };
    items.coins = 3;
    items.shop = ['volley', 'bulwark', 'wild_center'];
    const label = (type: string, name: string): string =>
      ctl.panel().find((e) => e.action.type === type && (e.action as { item?: string }).item === name)?.label ?? '';
    const before = stateHash(ctl.run);
    expect(label('buy', 'volley')).toContain('지금 진형은 그대로'); // 엘프 2기 줄은 이미 관통
    expect(label('buy', 'bulwark')).toContain('지금 1칸 달라짐');
    expect(label('buy', 'wild_center')).not.toContain('지금');
    expect(stateHash(ctl.run)).toBe(before);
    items.owned = ['bulwark'];
    ctl.run.essence = 6;
    expect(label('exchange', 'wild_center')).toContain('지금 1칸 달라짐');
  });

  it('서약 버튼은 지금 진형에서 달라지는 칸 수를 알리고, 빈 진형에서는 붙이지 않는다', () => {
    const game = makeGame();
    const ctl = new PlayController(game, 1234, DEFAULT_FLAGS);
    const label = (): string => ctl.panel().find((e) => e.action.type === 'vow' && (e.action as { vow?: string }).vow === 'guard_vow')?.label ?? '';
    expect(label()).toMatch(/^수호 서약\n/);
    ctl.run.board[2] = { unit: 'shield', level: 1 };
    const before = stateHash(ctl.run);
    expect(label()).toMatch(/^수호 서약 · 지금 1칸 달라짐\n/);
    expect(stateHash(ctl.run)).toBe(before);
    ctl.run.board[2] = { unit: 'blade', level: 1 };
    expect(label()).toMatch(/^수호 서약 · 지금 진형은 그대로\n/);
  });

  it('가득 찬 잭팟 게이지는 사라지는 조건을 알리고, 그 설명은 core 동작과 일치한다', () => {
    const game = makeGame();
    const ctl = new PlayController(game, 1234, DEFAULT_FLAGS);
    const agency = ctl.run.sys.agency as { gauge: number };
    const line = (): string => statusLines(ctl.obs()).find((l) => l.startsWith('잭팟 게이지')) ?? '';
    expect(line()).toContain('0/3 (소득 없는 스핀 +1');
    agency.gauge = 3;
    expect(line()).toContain('소득 있는 스핀이 나오면 사라져');
    ctl.doSpin(); // 빈 진형의 첫 스핀은 유닛이 놓여 소득이 있다
    ctl.fastForward();
    expect(ctl.spin?.gain).toBe(true);
    expect(line()).toContain('0/3');
  });

  it('패널은 상태와 선택이 그대로면 다시 만들지 않고, 바뀌면 다시 만든다', () => {
    const game = makeGame();
    const ctl = new PlayController(game, 1234, DEFAULT_FLAGS);
    ctl.run.board[0] = { unit: 'archer', level: 4 };
    const first = ctl.panel();
    expect(ctl.panel()).toBe(first);
    ctl.selectCell(0);
    const picked = ctl.panel();
    expect(picked).not.toBe(first);
    expect(picked.some((e) => e.action.type === 'evolve')).toBe(true);
    ctl.run.board[0] = null; // 런 내용이 바뀌면 같은 객체라도 다시 만든다
    expect(ctl.panel().some((e) => e.action.type === 'evolve')).toBe(false);
    ctl.doSpin();
    expect(ctl.panel()).toEqual([]);
  });

  it('하단 안내는 홀드를 고르면 홀드 규칙을 알리고, 그 설명은 core 동작과 일치한다', () => {
    const game = makeGame();
    const ctl = new PlayController(game, 1234, DEFAULT_FLAGS);
    expect(hintText(ctl.obs(), 0)).toContain('다른 유닛은 못 덮어');
    expect(hintText(ctl.obs(), 0)).toContain('가로·세로·대각 3개 = 라인'); // core LINES 는 대각선도 센다
    ctl.doSpin();
    ctl.fastForward();
    expect(ctl.toggleHold(0)).toBe(true);
    expect(hintText(ctl.obs(), ctl.holdMask)).toContain('배치/스택은 없어');
    const column = (): string => JSON.stringify([0, 3, 6].map((i) => ctl.run.board[i]));
    const held = column();
    const units = ctl.run.board.map((c) => c?.unit);
    ctl.doSpin();
    ctl.fastForward();
    units.forEach((unit, i) => {
      if (unit) expect(ctl.run.board[i]?.unit).toBe(unit); // 있는 유닛은 덮이지 않는다
    });
    if (ctl.spin === null || ctl.spin.lines.length === 0) expect(column()).toBe(held);
  });

  it('홀드한 열도 라인이 되면 레벨이 오른다 (홀드 안내의 근거)', () => {
    const { db } = makeGame();
    const board = emptyBoard();
    board[0] = { unit: 'archer', level: 1 };
    const symbols = ['archer', 'archer', 'archer', 'blank', 'blank', 'blank', 'blank', 'blank', 'blank'];
    applySpin(db, board, [0, 0, 0], symbols, [true, false, false], 1);
    expect(board[0]?.level).toBe(2); // 스택 없이 라인 +1 만
    expect(board[3]).toBeNull();
  });

  it('상점 진열은 살 수 없을 때 상태 줄에 필요한 재화와 함께 보이고, 살 수 있으면 패널로 옮겨간다', () => {
    const game = makeGame();
    const ctl = new PlayController(game, 1234, DEFAULT_FLAGS);
    const items = ctl.run.sys.items as { coins: number; owned: string[]; shop: string[] };
    const line = (): string => statusLines(ctl.obs()).find((l) => l.startsWith('코인')) ?? '';
    const buys = (type: string): number => ctl.panel().filter((e) => e.action.type === type).length;
    expect(line()).toContain(`상점(코인 ${ITEMS_PARAMS.price}부터): `);
    expect(buys('buy')).toBe(0);
    items.coins = ITEMS_PARAMS.price;
    expect(line()).not.toContain('상점');
    expect(buys('buy')).toBe(items.shop.length);
    items.owned = [items.shop.shift() as string];
    expect(line()).toContain(`교체(정수 ${ITEMS_PARAMS.exchangeEssence}부터): `);
    expect(buys('exchange')).toBe(0);
    ctl.run.essence = ITEMS_PARAMS.exchangeEssence;
    expect(line()).not.toContain('교체');
    expect(buys('exchange')).toBe(items.shop.length);
  });

  it('전직 레벨이 모자란 칸에는 필요한 레벨과 갈래를 알리고, 그 레벨이 되면 버튼으로 바뀐다', () => {
    const game = makeGame();
    const ctl = new PlayController(game, 1234, DEFAULT_FLAGS);
    ctl.run.board[0] = { unit: 'archer', level: 3 };
    ctl.run.board[1] = { unit: 'cleric', level: 1 };
    ctl.selectCell(0);
    expect(evolveHint(game.db, ctl.obs(), 0)).toBe('Lv4부터 전직: 관통수/속사수');
    expect(ctl.panel().some((e) => e.action.type === 'evolve')).toBe(false);
    expect(evolveHint(game.db, ctl.obs(), 1)).toBe(''); // 사제는 갈래가 없다
    expect(evolveHint(game.db, ctl.obs(), 2)).toBe(''); // 빈 칸
    ctl.run.board[0] = { unit: 'archer', level: 4 };
    expect(evolveHint(game.db, ctl.obs(), 0)).toBe('');
    expect(ctl.panel().some((e) => e.action.type === 'evolve')).toBe(true);
    const off = new PlayController(game, 1234, { ...DEFAULT_FLAGS, 'sys.evolution': false });
    off.run.board[0] = { unit: 'archer', level: 1 };
    expect(evolveHint(game.db, off.obs(), 0)).toBe('');
  });

  it('스핀 뒤 하단 안내는 그 스핀이 남긴 것을 알린다', () => {
    const game = makeGame();
    const ctl = new PlayController(game, 1234, DEFAULT_FLAGS);
    ctl.doSpin();
    ctl.fastForward();
    const spin = ctl.spin;
    expect(spin).not.toBeNull();
    if (!spin) return;
    expect(hintText(ctl.obs(), 0, spin)).toContain(`새 유닛 ${spin.placed}`);
    const empty = { ...spin, placed: 0, leveled: 0, replaced: 0, lines: [], overflow: 0, gain: false };
    expect(hintText(ctl.obs(), 0, empty)).toMatch(/이번 스핀: 소득 없음 → 잭팟 게이지 \d\/3/);
    expect(hintText(ctl.obs(), 1, spin)).toContain('홀드한 열');
    const over = { ...spin, overflow: 2, gain: true };
    expect(hintText(ctl.obs(), 0, over)).toContain('만렙 초과 2(정수)');
    ctl.run.essence = AGENCY_PARAMS.essenceCap;
    expect(hintText(ctl.obs(), 0, over)).toContain('정수 가득, 넘친 건 버려져');
  });

  it('서약/전직 버튼은 기본값과 비교한 간격을 보여줘 손해인 선택이 드러난다', () => {
    const game = makeGame();
    const [vow] = panelEntries(game.db, [{ type: 'vow', vow: 'guard_vow' }], null);
    expect(vow?.label).toContain('기절 3초→4.2초마다');
    expect(vow?.label).toContain('공격 간격 1초→1.4초');
    const [evolve] = panelEntries(game.db, [{ type: 'evolve', cell: 0, branch: 'bastion' }], 0);
    expect(evolve?.label).toContain('기절 3초→3.2초마다');
    const [archer] = panelEntries(game.db, [{ type: 'vow', vow: 'archer_vow' }], null);
    expect(archer?.label).toContain('관통, 공격 간격 0.9초→1.3초');
  });

  it('모든 유닛에 행동 설명이 있다', () => {
    const game = makeGame();
    for (const unit of Object.values(game.db.units)) {
      expect(unitText(game.db, unit.id)).toContain(`${unit.name}: `);
      expect(unitText(game.db, unit.id)).not.toContain('undefined');
    }
  });

  it('엘프 사선에 세어지는 유닛을 알리고, 서리술사는 실제 전투에서 궁수의 관통을 켠다', () => {
    const game = makeGame();
    expect(unitText(game.db, 'archer')).toContain('궁수·서리술사 2기면 관통');
    expect(unitText(game.db, 'frost')).toContain('궁수의 관통을 도움');
    expect(unitText(game.db, 'blade')).not.toContain('관통');
    const run = newRun(game, 1234, DEFAULT_FLAGS);
    run.board[0] = { unit: 'archer', level: 1 };
    run.board[1] = { unit: 'frost', level: 1 };
    expect(beginWave(game, run).units.find((u) => u.cell === 0)?.fx.pierce).toBe(1);
  });

  it('피해를 덜 받는 유닛은 설명에 감소율을 쓰고, 그 값은 실제 전투 규칙의 armor 다', () => {
    const { db } = makeGame();
    expect(unitText(db, 'shield')).toContain(`받는 피해 ${Math.round((1 - (db.units.shield?.params.armor ?? 1)) * 100)}% 감소`);
    expect(unitText(db, 'blade')).not.toContain('받는 피해');
  });

  it('전투에서 유닛이 쓰러진 다음 웨이브 시작에는 다시 일어난다고 알리고, 보드에는 그대로 남아 있다', () => {
    const game = makeGame();
    const ctl = new PlayController(game, 1234, DEFAULT_FLAGS);
    ctl.doSpin();
    ctl.fastForward();
    ctl.run.board.fill(null);
    // 때리지 못하는 사제만 세워서 쓰러지게 한다
    for (const cell of [2, 5, 8]) ctl.run.board[cell] = { unit: 'cleric', level: 1 };
    const board = structuredClone(ctl.run.board);
    expect(ctl.doFight()).toBe(true);
    ctl.fastForward();
    const fallen = ctl.lastWave?.unitDeaths ?? 0;
    expect(fallen).toBeGreaterThan(0);
    expect(ctl.run.board).toEqual(board);
    expect(hintText(ctl.obs(), 0, ctl.spin, fallen)).toContain(`쓰러진 ${fallen}기는 다시 일어나`);
    expect(hintText(ctl.obs(), 0, ctl.spin, 0)).not.toContain('쓰러진');
  });

  it('진형이 다 자라 스핀 없이 전투가 열리면 안내가 그것을 알린다', () => {
    const game = makeGame();
    const ctl = new PlayController(game, 1234, DEFAULT_FLAGS);
    expect(ctl.canFight()).toBe(false);
    expect(hintText(ctl.obs(), 0, null, 0, ctl.canFight())).not.toContain('스핀 없이');
    ctl.run.board = ctl.run.board.map(() => ({ unit: 'shield', level: 4 }));
    expect(ctl.canFight()).toBe(true);
    expect(hintText(ctl.obs(), 0, null, 3, ctl.canFight())).toContain('스핀 없이 전투해도 돼');
    ctl.doSpin();
    ctl.fastForward();
    expect(hintText(ctl.obs(), 0, null, 0, ctl.canFight())).not.toContain('스핀 없이');
  });

  it('첫 스핀 전에는 홀드/맞바꾸기가 아직 안 열린다고 알리고, 스핀 뒤에는 그 말이 사라진다', () => {
    const ctl = new PlayController(makeGame(), 1234, DEFAULT_FLAGS);
    const line = (): string => statusLines(ctl.obs())[0] ?? '';
    expect(ctl.canToggleHold(0)).toBe(false);
    expect(ctl.legal().some((a) => a.type === 'swap')).toBe(false);
    expect(line()).toContain('(첫 스핀 뒤부터)');
    ctl.doSpin();
    ctl.fastForward();
    expect(ctl.canToggleHold(0)).toBe(true);
    expect(line()).not.toContain('첫 스핀');
  });

  it('서약을 고를 수 있는 동안에는 런당 하나라고 알리고, 고르면 서약 버튼과 안내가 함께 사라진다', () => {
    const ctl = new PlayController(makeGame(), 1234, DEFAULT_FLAGS);
    expect(vowHint(ctl.legal())).toContain('런당 하나');
    const vow = ctl.panel().find((e) => e.action.type === 'vow');
    expect(vow).toBeDefined();
    if (vow) expect(ctl.perform(vow.action)).toBe(true);
    expect(ctl.legal().some((a) => a.type === 'vow')).toBe(false);
    expect(vowHint(ctl.legal())).toBe('');
  });

  it('연장전 안내는 시작 전에는 남은 시간을, 시작 뒤에는 바뀐 규칙을 알린다', () => {
    const { db } = makeGame();
    const start = db.rules.overtimeTick;
    const tps = db.rules.ticksPerSecond;
    expect(overtimeText(db, start - 16 * tps, 15)).toBe('');
    expect(overtimeText(db, start - 15 * tps, 15)).toBe('연장전까지 15초');
    expect(overtimeText(db, start - 1, 15)).toBe('연장전까지 1초');
    expect(overtimeText(db, start, 15)).toContain('회복·감속 불가');
    const limit = db.rules.maxTicksPerWave;
    expect(overtimeText(db, start, 15)).toContain(`${(limit - start) / tps}초 뒤 남은 적 전부 돌파`);
    expect(overtimeText(db, limit - 1, 15)).toContain('1초 뒤 남은 적 전부 돌파');
  });

  it('모든 적에 행동 설명이 있다', () => {
    const game = makeGame();
    for (const enemy of Object.values(game.db.enemies)) {
      expect(enemyText(game.db, enemy.id)).toContain(`${enemy.name}: `);
      expect(enemyText(game.db, enemy.id)).not.toContain('undefined');
    }
    expect(enemyText(game.db, 'warder')).toContain('3초마다');
    const boss = game.db.enemies.warlord!.params;
    expect(enemyText(game.db, 'warlord')).toContain(`${game.db.enemies.grunt!.name} ${boss.summonCount}기 소환(총 ${boss.summonMax})`);
    // 도약꾼: 뒤로 간 적을 못 노리는 유닛을 이름으로
    for (const unit of Object.values(game.db.units)) {
      const blind = ['shoot', 'bombard', 'chill'].includes(unit.behavior);
      expect(enemyText(game.db, 'runner').includes(unit.name)).toBe(blind);
    }
  });

  it('방벽이 남은 적에게만 테두리가 생긴다', () => {
    const game = makeGame();
    const run = newRun(game, 1234, DEFAULT_FLAGS);
    step(game, run, { type: 'spin' });
    const battle = beginWave(game, run);
    tickBattle(game.db, battle);
    const enemy = battle.enemies[0];
    expect(enemy).toBeDefined();
    if (!enemy) return;
    expect(battleView(game.db, battle).enemies[0]?.ring).toBeNull();
    enemy.shield = 5;
    expect(battleView(game.db, battle).enemies[0]?.ring).not.toBeNull();
    expect(battleView(game.db, battle).enemies[0]?.under).toBeNull();
    enemy.slowTicks = 5;
    expect(battleView(game.db, battle).enemies[0]?.under).not.toBeNull();
  });

  it('방벽이 전부 흡수한 타격은 0 대신 방벽으로 뜨고, 뚫고 들어간 타격은 수치로 뜬다', () => {
    const game = makeGame();
    const run = newRun(game, 1234, DEFAULT_FLAGS);
    run.board[0] = { unit: 'archer', level: 1 };
    const battle = beginWave(game, run, { recordEvents: true });
    battle.plan = { ...battle.plan, spawns: [{ enemy: 'brute', lane: 0, tick: 0 }] };
    tickBattle(game.db, battle);
    const enemy = battle.enemies[0];
    expect(enemy).toBeDefined();
    if (!enemy) return;
    const nextHit = (shield: number) => {
      enemy.shield = shield;
      enemy.x = game.db.rules.columnX[0] + 10;
      for (const u of battle.units) u.cd = 0;
      battle.events.length = 0;
      tickBattle(game.db, battle);
      const hit = battle.events.find((ev) => ev.t === 'hit' && ev.from === 'unit');
      return hit ? eventPopup(game.db, battle, hit) : null;
    };
    expect(nextHit(1000)?.text).toBe('방벽');
    expect(Number(nextHit(0)?.text)).toBeGreaterThan(0);
  });

  it('도약을 아직 안 쓴 도약꾼에게만 표시가 붙고, 도약하면 사라진다', () => {
    const game = makeGame();
    const run = newRun(game, 1234, DEFAULT_FLAGS);
    run.board[2] = { unit: 'shield', level: 1 }; // 높은 레벨이면 도약 전에 처치한다
    const battle = beginWave(game, run);
    battle.plan = { ...battle.plan, spawns: [{ enemy: 'runner', lane: 0, tick: 0 }] };
    tickBattle(game.db, battle);
    expect(battleView(game.db, battle).enemies[0]?.label).toBe('도약');
    while (!battle.done && battle.enemies[0]?.leapt === false) tickBattle(game.db, battle);
    expect(battle.enemies[0]?.leapt).toBe(true);
    expect(battleView(game.db, battle).enemies[0]?.label).toBe('');
  });

  it('침뱉이에게는 남은 곡사 탄 수가 붙고, 다 쓰면 사라진다', () => {
    const game = makeGame();
    const run = newRun(game, 1234, DEFAULT_FLAGS);
    const battle = beginWave(game, run);
    battle.plan = { ...battle.plan, spawns: [{ enemy: 'spitter', lane: 0, tick: 0 }] };
    tickBattle(game.db, battle);
    expect(battleView(game.db, battle).enemies[0]?.label).toBe(`탄${game.db.enemies.spitter?.params.ammo}`);
    const enemy = battle.enemies[0];
    if (enemy) enemy.ammo = 0;
    expect(battleView(game.db, battle).enemies[0]?.label).toBe('');
  });

  it('보스에게는 다음 소환/이동까지 남은 초가 붙고, 소환 한도를 채우면 소환은 빠진다', () => {
    const game = makeGame();
    const run = newRun(game, 1234, DEFAULT_FLAGS);
    const battle = beginWave(game, run, { recordEvents: true });
    battle.plan = { ...battle.plan, spawns: [{ enemy: 'warlord', lane: 1, tick: 0 }] };
    tickBattle(game.db, battle);
    expect(battleView(game.db, battle).enemies[0]?.label).toBe('군주 · 소환 6초 · 이동 10초');
    // 표시한 시간이 실제 첫 소환 시점과 맞는지
    let summonTick = -1;
    while (summonTick < 0 && !battle.done) {
      battle.events.length = 0;
      tickBattle(game.db, battle);
      summonTick = battle.events.find((ev) => ev.t === 'summon')?.tick ?? -1;
    }
    expect(Math.ceil((summonTick + 1) / game.db.rules.ticksPerSecond)).toBe(6);
    const boss = battle.enemies[0];
    if (boss) boss.summoned = game.db.enemies.warlord?.params.summonMax ?? 0;
    expect(battleView(game.db, battle).enemies[0]?.label).not.toContain('소환');
  });

  it('보스가 레인을 옮기면 새 레인에 알림이 뜬다', () => {
    const game = makeGame();
    let seen = false;
    for (let seed = 1; seed <= 30 && !seen; seed++) {
      const run = newRun(game, seed, DEFAULT_FLAGS);
      run.wave = 9; // 보스 웨이브. 두 레인에만 벽을 세워 빈 레인으로 옮기게 한다
      run.board[2] = { unit: 'shield', level: 7 };
      run.board[5] = { unit: 'shield', level: 7 };
      const battle = beginWave(game, run, { recordEvents: true });
      while (!battle.done && !seen) {
        battle.events.length = 0;
        tickBattle(game.db, battle);
        for (const ev of battle.events) {
          if (ev.t !== 'lane') continue;
          seen = true;
          const popup = eventPopup(game.db, battle, ev);
          expect(popup?.text).toBe('군주 레인 이동!');
          expect(popup && popup.y < laneToPy(ev.lane)).toBe(true);
        }
      }
    }
    expect(seen).toBe(true);
  });

  it('소환된 부하는 나타난 레인에 알림이 뜬다', () => {
    const game = makeGame();
    const run = newRun(game, 1234, DEFAULT_FLAGS);
    const battle = beginWave(game, run, { recordEvents: true });
    battle.plan = { ...battle.plan, spawns: [{ enemy: 'warlord', lane: 1, tick: 0 }] };
    let seen = false;
    while (!seen && !battle.done) {
      battle.events.length = 0;
      tickBattle(game.db, battle);
      for (const ev of battle.events) {
        if (ev.t !== 'summon') continue;
        seen = true;
        const lane = battle.enemies.find((e) => e.id === ev.enemy)?.lane ?? -1;
        const popup = eventPopup(game.db, battle, ev);
        expect(popup?.text).toBe('소환!');
        expect(popup && popup.y < laneToPy(lane) && popup.y > laneToPy(lane - 1)).toBe(true);
      }
    }
    expect(seen).toBe(true);
  });

  it('회복은 회복받은 유닛 위에 +수치로 뜬다', () => {
    const game = makeGame();
    const run = newRun(game, 1234, DEFAULT_FLAGS);
    run.board[0] = { unit: 'cleric', level: 1 };
    run.board[5] = { unit: 'shield', level: 1 };
    const battle = beginWave(game, run);
    const popup = eventPopup(game.db, battle, { t: 'heal', tick: 0, target: 5, amount: 9.6 });
    expect(popup?.text).toBe('+10');
    expect(popup?.x).toBe(xToPx(game.db, game.db.rules.columnX[2]));
    expect(popup && popup.y < laneToPy(1)).toBe(true);
  });

  it('아군이 쓰러지면 그 유닛 위에 알리고, 적의 죽음은 알리지 않는다', () => {
    const game = makeGame();
    const run = newRun(game, 1234, DEFAULT_FLAGS);
    run.board[5] = { unit: 'shield', level: 1 };
    const battle = beginWave(game, run, { recordEvents: true });
    battle.plan = { ...battle.plan, spawns: Array.from({ length: 12 }, () => ({ enemy: 'brute', lane: 1, tick: 0 })) };
    while (!tickBattle(game.db, battle));
    const fallen = battle.events.find((ev) => ev.t === 'death' && ev.side === 'unit');
    const popup = fallen ? eventPopup(game.db, battle, fallen) : null;
    expect(popup?.text).toBe(`${game.db.units.shield?.name} 쓰러짐`);
    expect(popup?.x).toBe(xToPx(game.db, game.db.rules.columnX[2]));
    expect(popup && popup.y < laneToPy(1) && popup.y > laneToPy(0)).toBe(true);
    expect(eventPopup(game.db, battle, { t: 'death', tick: 0, side: 'enemy', id: 1 })).toBeNull();
  });

  it('잃을 진행은 첫 스핀부터 런이 끝나기 전까지만 있다', () => {
    const game = makeGame();
    const ctl = new PlayController(game, 1234, DEFAULT_FLAGS);
    expect(ctl.hasProgress()).toBe(false);
    ctl.doSpin();
    expect(ctl.hasProgress()).toBe(true);
    ctl.fastForward();
    ctl.doFight();
    ctl.fastForward();
    expect(ctl.run.spinsUsed).toBe(0);
    expect(ctl.hasProgress()).toBe(true);
    ctl.mode = 'over';
    expect(ctl.hasProgress()).toBe(false);
  });

  it('화면 좌표는 그 칸 안에서만 칸 번호가 된다', () => {
    const game = makeGame();
    const half = theme.layout.cellSize / 2;
    for (let i = 0; i < 9; i++) {
      const c = cellCenter(game.db, i);
      expect(cellAt(game.db, c.x, c.y)).toBe(i);
      expect(cellAt(game.db, c.x + half - 0.5, c.y - half + 0.5)).toBe(i); // 칸 중심은 정수가 아니라 경계값은 피한다
    }
    const first = cellCenter(game.db, 0);
    expect(cellAt(game.db, first.x - half - 1, first.y)).toBeNull();
    expect(cellAt(game.db, theme.layout.width - 1, theme.layout.height - 1)).toBeNull();
  });

  it('스핀이 바꾼 칸에만 표식이 붙고, 그 합은 안내의 새 유닛/레벨업 수와 같다', () => {
    const game = makeGame();
    let leveledSeen = false;
    for (let seed = 1; seed <= 20; seed++) {
      const ctl = new PlayController(game, seed, DEFAULT_FLAGS);
      for (let n = 0; n < 2; n++) {
        if (!ctl.doSpin()) break;
        expect(ctl.spinMarks().size).toBe(0); // 릴이 도는 동안은 결과를 먼저 알리지 않는다
        ctl.fastForward();
        const marks = [...ctl.spinMarks().values()];
        expect(marks.filter((m) => m === '새')).toHaveLength((ctl.spin?.placed ?? 0) + (ctl.spin?.replaced ?? 0));
        const ups = marks.filter((m) => m !== '새').reduce((sum, m) => sum + Number(m), 0);
        // 새로 놓인 칸이 같은 스핀의 라인으로 오른 몫은 '새' 에 포함된다
        if ((ctl.spin?.placed ?? 0) === 0) expect(ups).toBe(ctl.spin?.leveled);
        else expect(ups).toBeLessThanOrEqual(ctl.spin?.leveled ?? 0);
        leveledSeen ||= ups > 0;
      }
      ctl.doFight();
      expect(ctl.spinMarks().size).toBe(0);
      ctl.fastForward();
      expect(ctl.spinMarks().size).toBe(0);
    }
    expect(leveledSeen).toBe(true);
  });

  it('돌파 문구는 적이 샌 레인 높이에 뜬다', () => {
    const game = makeGame();
    const run = newRun(game, 1234, DEFAULT_FLAGS);
    const battle = beginWave(game, run, { recordEvents: true });
    battle.plan = { ...battle.plan, spawns: [{ enemy: 'grunt', lane: 2, tick: 0 }] };
    while (!tickBattle(game.db, battle));
    const leak = battle.events.find((ev) => ev.t === 'leak');
    expect(leak).toMatchObject({ lane: 2, def: 'grunt' });
    const popup = leak ? eventPopup(game.db, battle, leak) : null;
    expect(popup?.text).toBe('-1');
    expect(popup && popup.y > laneToPy(1) && popup.y < laneToPy(2)).toBe(true);
  });

  it('지난 전투의 레인별 돌파 기록은 실제로 잃은 라이프와 일치한다', () => {
    const game = makeGame();
    const ctl = new PlayController(game, 1234, DEFAULT_FLAGS);
    ctl.doSpin();
    ctl.fastForward();
    ctl.run.board.fill(null); // 빈 진형: 전부 돌파
    ctl.run.board[0] = { unit: 'cleric', level: 1 };
    const lives = ctl.run.lives;
    expect(ctl.doFight()).toBe(true);
    ctl.fastForward();
    const leaked = ctl.lastLeaks.flatMap((lane) => Object.entries(lane)).reduce((a, [id, n]) => a + n * (game.db.enemies[id]?.leak ?? 0), 0);
    expect(leaked).toBeGreaterThan(0);
    expect(leaked).toBe(lives - ctl.run.lives);
    expect(ctl.lastLeaks.map((l) => leakText(game.db, l)).join('')).toContain('지난 돌파: ');
    ctl.restart(1);
    expect(ctl.lastLeaks).toEqual([{}, {}, {}]);
  });

  it('전투 중 라이프는 돌파당한 만큼 바로 줄어 보이고, 끝난 뒤의 실제 라이프와 이어진다', () => {
    const game = makeGame();
    const ctl = new PlayController(game, 1234, DEFAULT_FLAGS);
    ctl.doSpin();
    ctl.fastForward();
    ctl.run.board.fill(null); // 빈 진형: 전부 돌파
    ctl.run.board[0] = { unit: 'cleric', level: 1 };
    const lives = ctl.run.lives;
    expect(ctl.doFight()).toBe(true);
    let last = lives;
    while (ctl.battle) {
      expect(ctl.shownObs().lives).toBe(Math.max(0, lives - ctl.battle.leaked));
      last = ctl.shownObs().lives;
      ctl.update(100);
    }
    expect(last).toBeLessThan(lives);
    expect(ctl.shownObs().lives).toBe(ctl.run.lives);
    expect(ctl.run.lives).toBeLessThanOrEqual(last);
  });

  it('끝난 런의 상태 줄은 쓸 수 없는 재화와 안내 없이 아이템과 서약만 남긴다', () => {
    const game = makeGame();
    const ctl = new PlayController(game, 1234, DEFAULT_FLAGS);
    const obs = ctl.obs();
    expect(statusLines({ ...obs, phase: 'lost' })).toEqual([]);
    (ctl.run.sys.items as { owned: string[] }).owned = ['volley'];
    (ctl.run.sys.meta as { vow: string }).vow = 'guard_vow';
    (ctl.run.sys.agency as { gauge: number }).gauge = AGENCY_PARAMS.gaugeMax;
    expect(statusLines({ ...ctl.obs(), phase: 'won' })).toEqual([`아이템 ${ITEMS.find((i) => i.id === 'volley')?.name}  수호 서약`]);
  });

  it('골드가 모자라 스핀이 잠기면 상태 줄과 안내가 더 돌리라고 하지 않는다', () => {
    const game = makeGame();
    const ctl = new PlayController(game, 1234, DEFAULT_FLAGS);
    ctl.doSpin();
    ctl.fastForward();
    ctl.spin = null;
    const hint = (): string => hintText(ctl.obs(), 0, null, 0, ctl.canFight(), ctl.canSpin());
    expect(hint()).toContain('더 돌려');
    expect(statusLines(ctl.obs())[0]).not.toContain('골드 부족');
    (ctl.run.sys.agency as { gold: number }).gold = 0;
    expect(ctl.canSpin()).toBe(false);
    expect(hint()).toBe('더 돌릴 수 없어. 전투를 시작해');
    expect(statusLines(ctl.obs())[0]).toContain('다음 스핀 1 골드 부족');
    expect(statusLines(ctl.obs(), true)[0]).not.toContain('골드 부족');
  });

  it('적 행동 설명은 전투 중에는 숨고, 정지하면 지금 웨이브의 것이 다시 보인다', () => {
    const game = makeGame();
    const ctl = new PlayController(game, 1234, DEFAULT_FLAGS);
    ctl.doSpin();
    expect(ctl.showsEnemyText()).toBe(true);
    ctl.fastForward();
    const enemies = ctl.obs().nextWave.enemies;
    expect(ctl.doFight()).toBe(true);
    expect(ctl.showsEnemyText()).toBe(false);
    ctl.togglePause();
    expect(ctl.showsEnemyText()).toBe(true);
    expect(ctl.showsForecast()).toBe(false);
    expect(ctl.shownObs().nextWave.enemies).toEqual(enemies);
    ctl.togglePause();
    ctl.fastForward();
    expect(ctl.showsEnemyText()).toBe(true);
  });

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
    const detail = overText(game.db, ctl.obs(), ctl.lastLeaks);
    expect(detail).toMatch(ctl.run.phase === 'won' ? /^남은 라이프 \d+$/ : /^마지막 돌파: [ABC]레인 /);
    ctl.restart(99);
    expect(ctl.mode).toBe('prep');
    expect(ctl.canSpin()).toBe(true);
    expect(ctl.canFight()).toBe(false);
  });
});

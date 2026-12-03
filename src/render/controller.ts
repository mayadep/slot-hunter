// 플레이 화면 컨트롤러: core 공개 API 를 호출하고 연출 시간만 관리한다. Pixi 비의존 (스모크 테스트 대상).
// 게임 규칙 없음 — 스핀/전투 결과는 전부 core 가 결정한다.
import {
  beginWave,
  cloneState,
  doSpin,
  finishWave,
  legalActions,
  newRun,
  observe,
  step,
  tickBattle,
  type Action,
  type BattleState,
  type Game,
  type Observation,
  type RunState,
  type SpinResult,
  type WaveRecord,
} from '../core/index';
import { evolveNote, formationNote, itemNote, jackpotNote, onlyWorse, panelEntries, swapNote, type PanelEntry } from './panel';
import { theme } from './theme';

export type ViewMode = 'prep' | 'spinning' | 'battle' | 'over';

export interface Banner {
  text: string;
  color: number;
  ageMs: number;
}

export class PlayController {
  run: RunState;
  mode: ViewMode = 'prep';
  battle: BattleState | null = null;
  spin: SpinResult | null = null;
  spinElapsedMs = 0;
  lastWave: WaveRecord | null = null;
  speedIndex = 0;
  banner: Banner | null = null;
  /** 다음 스핀에서 지킬 릴 (bit0=후열) */
  holdMask = 0;
  /** 칸 전용 행동(맞바꾸기/전직/잭팟)의 대상으로 고른 칸 */
  selected: number | null = null;
  private tickAcc = 0;
  /** 마지막 전투에서 레인별로 돌파한 적 id → 수 (표시 전용) */
  lastLeaks: Record<string, number>[] = [{}, {}, {}];

  constructor(
    readonly game: Game,
    seed: number,
    readonly flags: Record<string, boolean>,
  ) {
    this.run = newRun(game, seed, flags);
  }

  /** 전투 일시정지 (표시 시간만 멈춘다) */
  paused = false;

  togglePause(): boolean {
    if (this.mode !== 'battle') return false;
    this.paused = !this.paused;
    return true;
  }

  get speed(): number {
    return theme.motion.speeds[this.speedIndex] ?? 1;
  }

  obs(): Observation {
    return observe(this.game, this.run);
  }

  /** 스핀 직전의 관측. core 는 누르는 순간 결과를 확정하므로 연출 동안 화면 수치는 이것을 쓴다 */
  private beforeSpin: Observation | null = null;

  /** 화면의 상태 줄/상단에 보일 관측. 릴이 다 멈추기 전에는 게이지/정수가 결과를 먼저 알려주지 않는다.
   *  core 는 라이프를 전투가 끝날 때 깎으므로, 전투 중에는 지금까지 돌파한 만큼 뺀 값을 보인다 */
  shownObs(): Observation {
    if (this.mode === 'spinning' && this.beforeSpin) return this.beforeSpin;
    const o = this.obs();
    return this.battle ? { ...o, lives: Math.max(0, o.lives - this.battle.leaked) } : o;
  }

  /** 다음 웨이브 예고를 보일지. 스핀은 웨이브를 바꾸지 않으므로 릴이 도는 동안에도 남긴다 */
  showsForecast(): boolean {
    return this.mode === 'prep' || this.mode === 'spinning';
  }

  /** 적 행동 설명을 보일지. 예고와 같이 보이고, 정지한 전투에서도 눈앞의 적을 읽을 수 있게 다시 보인다 */
  showsEnemyText(): boolean {
    return this.showsForecast() || (this.mode === 'battle' && this.paused);
  }

  /** 방금 스핀이 바꾼 칸의 표식: 새로 놓인 유닛은 '새', 레벨이 오른 칸은 '+오른 수'. 릴이 다 멈춘 뒤부터 다른 행동을 하기 전까지 */
  spinMarks(): Map<number, string> {
    const out = new Map<number, string>();
    if (this.mode !== 'prep' || !this.spin || !this.beforeSpin) return out;
    const before = this.beforeSpin.board;
    this.run.board.forEach((now, cell) => {
      const was = before[cell];
      if (!now) return;
      if (!was || was.unit !== now.unit) out.set(cell, '새');
      else if (now.level > was.level) out.set(cell, `+${now.level - was.level}`);
    });
    return out;
  }

  /** 화면에서 홀드로 표시할 열. 스핀을 누르면 holdMask 는 비워지므로 릴이 도는 동안은 그 스핀이 지킨 열 */
  shownHoldMask(): number {
    if (this.mode !== 'spinning' || !this.spin) return this.holdMask;
    return this.spin.heldReels.reduce((mask, held, col) => (held ? mask | (1 << col) : mask), 0);
  }

  private fxCache:{ key: string; fx: Map<number, Record<string, number>> } | null = null;

  /** 지금 진형으로 전투를 시작하면 칸마다 붙을 행동 변경. 복제한 런에서 core 로 전투를 만들어 읽는다 (원본은 건드리지 않음) */
  previewFx(): Map<number, Record<string, number>> {
    const key = JSON.stringify([this.run.seed, this.run.wave, this.run.board, this.run.sys]);
    if (this.fxCache?.key !== key) {
      const battle = beginWave(this.game, cloneState(this.run));
      this.fxCache = { key, fx: new Map(battle.units.map((u) => [u.cell, u.fx])) };
    }
    return this.fxCache.fx;
  }

  legal(): Action[] {
    return this.mode === 'prep' ? legalActions(this.game, this.run) : [];
  }

  private panelCache: { key: string; entries: PanelEntry[] } | null = null;

  /** 화면이 매 프레임 부르므로 런/선택/모드가 그대로면 지난 결과를 돌려준다 (미리 실행은 복제 비용이 든다) */
  panel(): PanelEntry[] {
    const key = JSON.stringify([this.mode, this.selected, this.run]);
    if (this.panelCache?.key !== key) this.panelCache = { key, entries: this.buildPanel() };
    return this.panelCache.entries;
  }

  /** 행동 패널 항목. 서약/구매/교환/맞바꾸기/전직/잭팟은 복제한 런에서 미리 실행해 본 결과를 라벨에 반영한다 */
  private buildPanel(): PanelEntry[] {
    const before = this.obs();
    return panelEntries(this.game.db, this.legal(), this.selected).map((entry) => {
      const { type } = entry.action;
      if (!['vow', 'buy', 'exchange', 'swap', 'evolve', 'jackpot'].includes(type)) return entry;
      if (type === 'vow' && before.board.every((c) => c === null)) return entry; // 빈 진형에서는 비교할 것이 없다
      const sim = cloneState(this.run);
      step(this.game, sim, entry.action);
      if (type === 'vow') {
        const fx = new Map(beginWave(this.game, sim).units.map((u) => [u.cell, u.fx]));
        const [name, ...rest] = entry.label.split('\n');
        return { ...entry, label: [`${name} · ${formationNote(this.game.db, before.board, this.previewFx(), fx)}`, ...rest].join('\n') };
      }
      if (type === 'buy' || type === 'exchange') {
        const { item, drop } = entry.action as unknown as { item: string; drop?: string };
        const fx = new Map(beginWave(this.game, sim).units.map((u) => [u.cell, u.fx]));
        const note = itemNote(this.game.db, before.board, drop ? [item, drop] : [item], this.previewFx(), fx);
        return note ? { ...entry, label: `${entry.label} · ${note}` } : entry;
      }
      if (type === 'jackpot') {
        const { cell } = entry.action as unknown as { cell: number };
        return { ...entry, label: `${entry.label}\n${jackpotNote(this.game.db, before, observe(this.game, sim), cell)}` };
      }
      if (type === 'swap') {
        const { a, b } = entry.action as unknown as { a: number; b: number };
        const note = swapNote(before, observe(this.game, sim), a, b);
        return note ? { ...entry, label: `${entry.label}\n${note}` } : entry;
      }
      const { cell, branch } = entry.action as unknown as { cell: number; branch: string };
      const unit = before.board[cell]?.unit ?? '';
      const after = beginWave(this.game, sim).units.find((u) => u.cell === cell)?.fx ?? {};
      const was = this.previewFx().get(cell) ?? {};
      const note = evolveNote(this.game.db, unit, branch, was, after);
      const label = note ? `${entry.label.split('\n')[0]}\n${note}` : entry.label;
      return { ...entry, label: onlyWorse(this.game.db, unit, was, after) ? `${label} · 손해만` : label };
    });
  }

  private spinAction(mask: number): Action | undefined {
    return this.legal().find((a) => a.type === 'spin' && ((a as { hold?: number }).hold ?? 0) === mask);
  }

  canSpin(): boolean {
    return this.spinAction(this.holdMask) !== undefined;
  }

  canToggleHold(col: number): boolean {
    const next = this.holdMask ^ (1 << col);
    return this.spinAction(next) !== undefined;
  }

  toggleHold(col: number): boolean {
    if (!this.canToggleHold(col)) return false;
    this.holdMask ^= 1 << col;
    return true;
  }

  selectCell(cell: number): void {
    if (this.mode !== 'prep') return;
    this.selected = this.selected === cell ? null : cell;
  }

  /** 고른 칸과 새 런 확인 대기를 푼다. 게임 상태는 건드리지 않는다 */
  cancel(): void {
    this.selected = null;
    this.restartArmMs = 0;
  }

  /** 스핀/전투 외의 행동 (구매, 맞바꾸기, 전직 등). 합법 행동이 아니면 무시 */
  perform(action: Action): boolean {
    if (action.type === 'spin' || action.type === 'fight') return false;
    const key = JSON.stringify(action);
    if (!this.legal().some((a) => JSON.stringify(a) === key)) return false;
    step(this.game, this.run, action);
    this.restartArmMs = 0;
    this.spin = null;
    this.selected = null;
    if (!this.spinAction(this.holdMask)) this.holdMask = 0;
    return true;
  }

  canFight(): boolean {
    return this.mode === 'prep' && legalActions(this.game, this.run).some((a) => a.type === 'fight');
  }

  cycleSpeed(): void {
    this.speedIndex = (this.speedIndex + 1) % theme.motion.speeds.length;
  }

  /** 새 런 확인 대기 남은 시간(ms). 0 이면 대기 중이 아님 */
  private restartArmMs = 0;

  get restartArmed(): boolean {
    return this.restartArmMs > 0;
  }

  /** 버리면 잃는 진행이 있는지. 아직 아무것도 안 했거나 끝난 런은 false. 새 런 확인과 페이지 이탈 확인이 같이 쓴다 */
  hasProgress(): boolean {
    const untouched = this.mode === 'prep' && this.run.wave === 0 && this.run.spinsUsed === 0;
    return this.mode !== 'over' && !untouched;
  }

  /** 새 런 버튼. 진행 중인 런은 한 번 더 눌러야 버린다. 아직 아무것도 안 했거나 끝난 런은 바로 새로 시작. 새로 시작했으면 true */
  requestRestart(seed: number): boolean {
    if (this.hasProgress() && !this.restartArmed) {
      this.restartArmMs = theme.motion.restartConfirmMs;
      return false;
    }
    this.restart(seed);
    return true;
  }

  /** 끝난 런을 같은 시드로 처음부터. 진행 중인 런에서는 아무것도 하지 않는다. 새로 시작했으면 true */
  replay(): boolean {
    if (this.mode !== 'over') return false;
    this.restart(this.run.seed);
    return true;
  }

  restart(seed: number): void {
    this.restartArmMs = 0;
    this.paused = false;
    this.run = newRun(this.game, seed, this.flags);
    this.mode = 'prep';
    this.battle = null;
    this.spin = null;
    this.lastWave = null;
    this.banner = null;
    this.holdMask = 0;
    this.selected = null;
    this.tickAcc = 0;
    this.lastLeaks = [{}, {}, {}];
  }

  doSpin(): boolean {
    const request = this.spinAction(this.holdMask);
    if (!request) return false;
    this.beforeSpin = this.obs();
    this.spin = doSpin(this.game, this.run, request);
    this.restartArmMs = 0;
    this.holdMask = 0;
    this.selected = null;
    this.spinElapsedMs = 0;
    this.mode = 'spinning';
    return true;
  }

  doFight(): boolean {
    if (!this.canFight()) return false;
    this.battle = beginWave(this.game, this.run, { recordEvents: true });
    this.restartArmMs = 0;
    this.holdMask = 0;
    this.selected = null;
    this.tickAcc = 0;
    this.lastLeaks = [{}, {}, {}];
    this.mode = 'battle';
    return true;
  }

  /** 프레임 진행. 연출 시간 dtMs (실시간) 를 받아 스핀 연출/전투 틱을 진행한다. 이번 프레임 전투 이벤트를 반환 */
  update(dtMs: number): BattleState['events'] {
    this.restartArmMs = Math.max(0, this.restartArmMs - dtMs);
    if (this.banner) {
      this.banner.ageMs += dtMs;
      if (this.banner.ageMs > theme.motion.bannerMs) this.banner = null;
    }
    if (this.mode === 'spinning') {
      this.spinElapsedMs += dtMs * this.speed;
      const m = theme.motion;
      if (this.spinElapsedMs >= m.spinMs + 2 * m.reelStaggerMs) {
        this.mode = 'prep';
        const s = this.spin;
        if (s && s.lines.length > 0) this.banner = { text: `라인 x${s.lines.length}!`, color: theme.color.gold, ageMs: 0 };
      }
      return [];
    }
    if (this.mode !== 'battle' || !this.battle || this.paused) return [];
    const b = this.battle;
    const tickMs = 1000 / this.game.db.rules.ticksPerSecond;
    this.tickAcc += dtMs * this.speed;
    const events: BattleState['events'] = [];
    while (this.tickAcc >= tickMs && !b.done) {
      this.tickAcc -= tickMs;
      b.events.length = 0;
      tickBattle(this.game.db, b);
      for (const ev of b.events) {
        if (ev.t !== 'leak') continue;
        const lane = this.lastLeaks[ev.lane];
        if (lane) lane[ev.def] = (lane[ev.def] ?? 0) + 1;
      }
      events.push(...b.events);
    }
    if (b.done) this.endBattle(b);
    return events;
  }

  private endBattle(b: BattleState): void {
    const rec = finishWave(this.game, this.run, b);
    this.lastWave = rec;
    this.battle = null;
    this.paused = false;
    this.spin = null;
    if (this.run.phase === 'won') {
      this.mode = 'over';
      this.banner = { text: '승리! 전 웨이브 돌파', color: theme.color.accent, ageMs: 0 };
    } else if (this.run.phase === 'lost') {
      this.mode = 'over';
      this.banner = { text: '패배', color: theme.color.danger, ageMs: 0 };
    } else {
      this.mode = 'prep';
      this.banner =
        rec.leaked > 0
          ? { text: `웨이브 ${rec.index + 1} 종료 — 라이프 -${rec.leaked}`, color: theme.color.danger, ageMs: 0 }
          : { text: `웨이브 ${rec.index + 1} 완벽 방어`, color: theme.color.accent, ageMs: 0 };
    }
  }

  /** 테스트/자동 진행용: 연출을 건너뛰고 현재 모드를 끝까지 진행 */
  fastForward(maxMs = 10_000_000): void {
    let spent = 0;
    const step = 1000;
    while ((this.mode === 'spinning' || this.mode === 'battle') && spent < maxMs) {
      this.update(step);
      spent += step;
    }
  }
}

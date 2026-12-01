// 플레이 화면 컨트롤러: core 공개 API 를 호출하고 연출 시간만 관리한다. Pixi 비의존 (스모크 테스트 대상).
// 게임 규칙 없음 — 스핀/전투 결과는 전부 core 가 결정한다.
import {
  beginWave,
  doSpin,
  finishWave,
  legalActions,
  newRun,
  observe,
  tickBattle,
  type BattleState,
  type Game,
  type Observation,
  type RunState,
  type SpinResult,
  type WaveRecord,
} from '../core/index';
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
  private tickAcc = 0;

  constructor(
    readonly game: Game,
    seed: number,
    readonly flags: Record<string, boolean>,
  ) {
    this.run = newRun(game, seed, flags);
  }

  get speed(): number {
    return theme.motion.speeds[this.speedIndex] ?? 1;
  }

  obs(): Observation {
    return observe(this.game, this.run);
  }

  canSpin(): boolean {
    return this.mode === 'prep' && legalActions(this.game, this.run).some((a) => a.type === 'spin');
  }

  canFight(): boolean {
    return this.mode === 'prep' && legalActions(this.game, this.run).some((a) => a.type === 'fight');
  }

  cycleSpeed(): void {
    this.speedIndex = (this.speedIndex + 1) % theme.motion.speeds.length;
  }

  restart(seed: number): void {
    this.run = newRun(this.game, seed, this.flags);
    this.mode = 'prep';
    this.battle = null;
    this.spin = null;
    this.lastWave = null;
    this.banner = null;
    this.tickAcc = 0;
  }

  doSpin(): boolean {
    if (!this.canSpin()) return false;
    this.spin = doSpin(this.game, this.run);
    this.spinElapsedMs = 0;
    this.mode = 'spinning';
    return true;
  }

  doFight(): boolean {
    if (!this.canFight()) return false;
    this.battle = beginWave(this.game, this.run, { recordEvents: true });
    this.tickAcc = 0;
    this.mode = 'battle';
    return true;
  }

  /** 프레임 진행. 연출 시간 dtMs (실시간) 를 받아 스핀 연출/전투 틱을 진행한다. 이번 프레임 전투 이벤트를 반환 */
  update(dtMs: number): BattleState['events'] {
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
    if (this.mode !== 'battle' || !this.battle) return [];
    const b = this.battle;
    const tickMs = 1000 / this.game.db.rules.ticksPerSecond;
    this.tickAcc += dtMs * this.speed;
    const events: BattleState['events'] = [];
    while (this.tickAcc >= tickMs && !b.done) {
      this.tickAcc -= tickMs;
      b.events.length = 0;
      tickBattle(this.game.db, b);
      events.push(...b.events);
    }
    if (b.done) this.endBattle(b);
    return events;
  }

  private endBattle(b: BattleState): void {
    const rec = finishWave(this.game, this.run, b);
    this.lastWave = rec;
    this.battle = null;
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

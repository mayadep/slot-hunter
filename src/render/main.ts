// 브라우저 진입점: PixiJS 로 core 상태를 그린다. 게임 규칙 없음 — 입력은 PlayController 를 통해 core 로 간다.
import { Application, Container, Graphics, Text, TextStyle } from 'pixi.js';
import { makeGame, parseFlags } from '../sim/setup';
import { PlayController } from './controller';
import { isPrimaryPress, keyCommand } from './input';
import { cellHint, effectText, enemyText, essenceText, evolveHint, evolvedName, hintText, laneText, leakText, levelText, overText,overtimeText, statusLines, unitText, vowHint, waveText, wildCells } from './panel';
import { theme } from './theme';
import { battleView, boardView, cellAt, cellCenter,clampCenterX,eventPopup, roleShape, spinningSymbols, unitColor, type ShapeKind, type ShapeView } from './viewmodel';

const C = theme.color;
const L = theme.layout;
const F = theme.font;

const styles = new Map<string, TextStyle>();

/** 같은 크기/색/굵기는 같은 객체를 돌려준다. 새 스타일을 넣으면 Pixi 가 글자를 다시 그리므로 공유하고, 받은 쪽은 수정하지 않는다 */
function style(size: number, fill: number = C.text, bold = false): TextStyle {
  const key = `${size}:${fill}:${bold}`;
  let s = styles.get(key);
  if (!s) {
    s = new TextStyle({ fontFamily: F.family, fontSize: size, fill, fontWeight: bold ? 'bold' : 'normal' });
    styles.set(key, s);
  }
  return s;
}

function drawShape(g: Graphics, kind: ShapeKind, x: number, y: number, size: number, color: number, alpha: number): void {
  const r = size / 2;
  switch (kind) {
    case 'square':
      g.rect(x - r, y - r, size, size);
      break;
    case 'triangle':
      g.poly([x + r, y, x - r, y - r, x - r, y + r]);
      break;
    case 'circle':
      g.circle(x, y, r);
      break;
    case 'diamond':
      g.poly([x, y - r, x + r, y, x, y + r, x - r, y]);
      break;
    case 'hex': {
      const pts: number[] = [];
      for (let i = 0; i < 6; i++) pts.push(x + r * Math.cos((Math.PI / 3) * i), y + r * Math.sin((Math.PI / 3) * i));
      g.poly(pts);
      break;
    }
  }
  g.fill({ color, alpha });
}

function drawHp(g: Graphics, s: ShapeView): void {
  if (s.hp === null) return;
  const w = s.size + 8;
  const x = s.x - w / 2;
  const y = s.y - s.size / 2 - L.hpBarH - 4;
  g.rect(x, y, w, L.hpBarH).fill(C.hpBack);
  g.rect(x, y, w * Math.max(0, Math.min(1, s.hp)), L.hpBarH).fill(s.hpColor);
}

interface Button {
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  enabled: () => boolean;
  onClick: () => void;
}

interface Popup {
  text: string;
  x: number;
  y: number;
  color: number;
  ageMs: number;
}

async function boot(): Promise<void> {
  const params = new URLSearchParams(location.search);
  const seedParam = Number(params.get('seed'));
  const randomSeed = (): number => (Math.random() * 0xffffffff) >>> 0; // render 는 core 밖: 새 런 시드 선택만
  let seed = Number.isFinite(seedParam) && params.has('seed') ? seedParam >>> 0 : randomSeed();
  const game = makeGame();
  const ctl = new PlayController(game, seed, parseFlags(params.get('flags') ?? undefined));
  const db = game.db;

  const app = new Application();
  // 화면 배율(윈도우 150% 등)만큼 그려야 작은 글자가 늘어나 흐려지지 않는다. CSS 크기는 index.html 이 비율을 지켜 정한다
  await app.init({ width: L.width, height: L.height, background: C.bg, antialias: true, resolution: window.devicePixelRatio || 1, autoDensity: true });
  document.getElementById('app')?.appendChild(app.canvas);

  const field = new Graphics();
  const dyn = new Graphics();
  const texts = new Container();
  const ui = new Graphics();
  const uiTexts = new Container();
  app.stage.addChild(field, dyn, texts, ui, uiTexts);

  // 정적 배경: 레인 + 기지 + 열 표시
  for (let lane = 0; lane < 3; lane++) {
    field.rect(L.fieldX, L.fieldY + lane * L.laneH + 4, L.fieldW, L.laneH - 8).fill(C.lane);
  }
  field.rect(L.fieldX - 40, L.fieldY, 30, L.laneH * 3).fill(C.base);
  const laneNames = ['A', 'B', 'C'];
  const colNames = ['후열', '중열', '전열'];
  const staticTexts = new Container();
  app.stage.addChildAt(staticTexts, 1);
  laneNames.forEach((n, lane) => {
    const t = new Text({ text: n, style: style(F.l, C.textDim, true) });
    t.position.set(L.fieldX - 34, L.fieldY + lane * L.laneH + L.laneH / 2 - 12);
    staticTexts.addChild(t);
  });
  colNames.forEach((n, col) => {
    const x = L.fieldX + (db.rules.columnX[col as 0 | 1 | 2] / db.rules.laneLength) * L.fieldW;
    const t = new Text({ text: n, style: style(F.s, C.textDim) });
    t.anchor.set(0.5, 0);
    t.position.set(x, L.fieldY - 18);
    staticTexts.addChild(t);
  });

  const popups: Popup[] = [];
  let shakeMs = 0;

  const buttons: Button[] = [
    { label: '스핀 [Space]', x: 20, y: L.height - 60, w: 170, h: 44, enabled: () => ctl.canSpin(), onClick: () => ctl.doSpin() },
    { label: '전투 [F]', x: 200, y: L.height - 60, w: 150, h: 44, enabled: () => ctl.canFight(), onClick: () => ctl.doFight() },
    { label: '배속 [S]', x: 360, y: L.height - 60, w: 130, h: 44, enabled: () => true, onClick: () => ctl.cycleSpeed() },
    {
      get label() {
        return ctl.restartArmed ? '한 번 더 [N]' : '새 런 [N]';
      },
      x: 500,
      y: L.height - 60,
      w: 140,
      h: 44,
      enabled: () => true,
      onClick: () => {
        const next = randomSeed();
        if (!ctl.requestRestart(next)) return;
        seed = next;
        popups.length = 0;
      },
    },
  ];

  // 홀드 토글 (열 아래)
  const holdButtons: Button[] = colNames.map((n, col) => {
    const cx = cellCenter(db, col).x;
    return {
      label: `홀드 ${n} [${col + 1}]`,
      x: cx - L.holdW / 2,
      y: L.holdY,
      w: L.holdW,
      h: L.holdH,
      enabled: () => ctl.canToggleHold(col),
      onClick: () => ctl.toggleHold(col),
    };
  });

  /** 전투 중에만 보인다. 준비 단계의 하단 안내가 있던 자리를 쓴다 */
  const pauseButton: Button = {
    get label() {
      return ctl.paused ? '계속 [P]' : '정지 [P]';
    },
    x: 660,
    y: L.height - 60,
    w: 140,
    h: 44,
    enabled: () => ctl.mode === 'battle',
    onClick: () => ctl.togglePause(),
  };

  /** 런이 끝난 화면에만 보인다. 정지 버튼과 같은 자리 */
  const replayButton: Button = {
    label: '같은 시드 [R]',
    x: 660,
    y: L.height - 60,
    w: 140,
    h: 44,
    enabled: () => ctl.mode === 'over',
    onClick: () => {
      if (ctl.replay()) popups.length = 0;
    },
  };

  /** 합법 행동에 따라 매 프레임 달라지는 패널 버튼 */
  const panelButtons = (): Button[] =>
    ctl.panel().map((entry, i) => ({
      label: entry.label,
      x: L.panelX + Math.floor(i / L.panelRows) * (L.panelW + L.panelGap),
      y: L.panelY + (i % L.panelRows) * (L.panelH + L.panelGap),
      w: L.panelW,
      h: L.panelH,
      enabled: () => true,
      onClick: () => ctl.perform(entry.action),
    }));

  app.stage.eventMode = 'static';
  app.stage.hitArea = app.screen;
  const buttonAt = (p: { x: number; y: number }): Button | undefined =>
    [...buttons, ctl.mode === 'over' ? replayButton : pauseButton, ...holdButtons, ...panelButtons()].find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
  app.stage.on('pointerdown', (e) => {
    if (!isPrimaryPress(e.button)) return;
    const hit = buttonAt(e.global);
    if (hit) {
      if (hit.enabled()) hit.onClick();
      return;
    }
    const cell = cellAt(db, e.global.x, e.global.y);
    if (cell !== null) ctl.selectCell(cell);
  });
  // 누르면 무언가 일어나는 곳에서만 손가락 커서
  app.stage.on('pointermove', (e) => {
    const hit = buttonAt(e.global);
    const pressable = hit ? hit.enabled() : ctl.mode === 'prep' && cellAt(db, e.global.x, e.global.y) !== null;
    app.stage.cursor = pressable ? 'pointer' : 'default';
  });
  // 런은 저장되지 않는다. 진행 중에 새로고침/탭 닫기를 하면 브라우저가 한 번 묻게 한다
  window.addEventListener('beforeunload', (e) => {
    if (ctl.hasProgress()) e.preventDefault();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === ' ') e.preventDefault(); // 반복 입력을 무시해도 페이지가 스크롤되지 않게
    const cmd = keyCommand(e);
    if (!cmd) return;
    if (cmd.type === 'hold') {
      ctl.toggleHold(cmd.col);
      return;
    }
    if (cmd.type === 'cancel') {
      ctl.cancel();
      return;
    }
    const b = cmd.type === 'pause' ? pauseButton : cmd.type === 'replay' ? replayButton : buttons[['spin', 'fight', 'speed', 'restart'].indexOf(cmd.type)];
    if (b && b.enabled()) {
      e.preventDefault();
      b.onClick();
    }
  });

  const pool: Text[] = [];
  let used = 0;
  const label = (container: Container, text: string, x: number, y: number, size: number, color: number, anchorX = 0.5, bold = false): void => {
    let t = pool[used];
    if (!t) {
      t = new Text({ text: '', style: style(size) });
      pool.push(t);
    }
    used++;
    t.text = text;
    const next = style(size, color, bold);
    if (t.style !== next) t.style = next; // 같은 객체를 다시 넣어도 갱신이 걸린다
    t.anchor.set(anchorX, 0.5);
    t.position.set(anchorX === 0.5 ? clampCenterX(x, t.width) : x, y);
    t.alpha = 1;
    container.addChild(t);
  };

  app.ticker.add((ticker) => {
    const dt = Math.min(100, ticker.deltaMS);
    const events = ctl.update(dt);
    const battle = ctl.battle;

    // 이벤트 → 연출 (표시 전용)
    if (battle) {
      for (const ev of events) {
        if (ev.t === 'leak') shakeMs = theme.motion.shakeMs;
        const popup = eventPopup(db, battle, ev);
        if (popup) popups.push({ ...popup, ageMs: 0 });
      }
    }
    if (popups.length > 120) popups.splice(0, popups.length - 120);

    dyn.clear();
    ui.clear();
    texts.removeChildren();
    uiTexts.removeChildren();
    used = 0;

    shakeMs = Math.max(0, shakeMs - dt);
    const amp = (shakeMs / theme.motion.shakeMs) * theme.motion.shakeAmp;
    dyn.position.set(amp ? (Math.random() - 0.5) * amp : 0, amp ? (Math.random() - 0.5) * amp : 0);
    texts.position.copyFrom(dyn.position);

    // 보드 / 진형
    const run = ctl.run;
    const spin = ctl.spin;
    let shown: (string | null)[] | null = null;
    if (ctl.mode === 'spinning' && spin) {
      shown = spinningSymbols(db, spin.stops, spin.heldReels, ctl.spinElapsedMs).symbols;
    }
    const lineCells = new Set<number>(ctl.mode === 'prep' && spin ? spin.lines.flatMap((l) => l.cells) : []);
    if (battle) {
      const v = battleView(db, battle);
      for (const s of [...v.units, ...v.enemies]) {
        drawShape(dyn, s.kind, s.x, s.y, s.size, s.color, s.alpha);
        drawHp(dyn, s);
        if (s.ring !== null) dyn.circle(s.x, s.y, s.size / 2 + L.ringPad).stroke({ color: s.ring, width: L.ringW });
        if (s.under !== null) dyn.rect(s.x - s.size / 2, s.y + s.size / 2 + L.underGap, s.size, L.underH).fill(s.under);
        if (s.label) label(texts, s.label, s.x, s.y + s.size / 2 + 10, F.s, C.textDim);
      }
    } else {
      const wild = new Set(wildCells(ctl.obs()));
      const marks = ctl.spinMarks();
      for (const cell of boardView(db, run.board, shown, [false, false, false])) {
        const half = L.cellSize / 2;
        const edge =
          ctl.selected === cell.index ? C.accent : lineCells.has(cell.index) ? C.gold : ctl.shownHoldMask() & (1 << (cell.index % 3)) ? C.text : C.grid;
        dyn.rect(cell.x - half, cell.y - half, L.cellSize, L.cellSize).fill({ color: C.panel }).stroke({ color: edge, width: edge === C.grid ? 1 : 3 });
        if (wild.has(cell.index)) {
          const inner = L.cellSize - 2 * L.wildInset;
          dyn.rect(cell.x - half + L.wildInset, cell.y - half + L.wildInset, inner, inner).stroke({ color: C.gold, width: 1 });
          label(texts, 'W', cell.x - half + L.wildTag, cell.y - half + L.wildTag, F.s, C.gold, 0.5, true);
        }
        if (shown) {
          const sym = cell.symbol ? db.symbols[cell.symbol] : undefined;
          if (sym?.kind === 'unit' && sym.unit) {
            drawShape(dyn, roleShape(db.units[sym.unit]?.role), cell.x, cell.y, L.unitSize, unitColor(db, sym.unit), 0.55);
            label(texts, db.units[sym.unit]?.name ?? sym.unit, cell.x, cell.y + half - 12, F.s, C.textDim);
          } else {
            dyn.rect(cell.x - 10, cell.y - 2, 20, 4).fill(C.blank);
          }
        } else if (cell.unit) {
          drawShape(dyn, roleShape(db.units[cell.unit]?.role), cell.x, cell.y - 6, L.unitSize, unitColor(db, cell.unit), 1);
          label(texts, `${db.units[cell.unit]?.name ?? cell.unit} Lv${cell.level}`, cell.x, cell.y + half - 12, F.s, C.text);
          const branch = evolvedName(ctl.obs(), cell.index);
          if (branch) label(texts, branch, cell.x, cell.y - half + 10, F.s, C.gold);
          const mark = marks.get(cell.index);
          if (mark) label(texts, mark, cell.x + half - L.wildTag, cell.y - half + L.wildTag, F.s, C.accent, 0.5, true);
          const fx = ctl.mode === 'prep' ? ctl.previewFx().get(cell.index) : undefined;
          const effect = fx ? effectText(db, cell.unit, fx) : '';
          if (effect) label(texts, effect, cell.x, cell.y + half - L.effectUp, F.s, C.accent);
        }
      }
    }

    // 팝업
    for (let i = popups.length - 1; i >= 0; i--) {
      const p = popups[i];
      if (!p) continue;
      if (!ctl.paused) p.ageMs += dt;
      if (p.ageMs > theme.motion.popupMs) {
        popups.splice(i, 1);
        continue;
      }
      label(texts, p.text, p.x, p.y - (p.ageMs / theme.motion.popupMs) * theme.motion.popupRise, F.s, p.color, 0.5, true);
    }

    // 상단 HUD
    const o = ctl.shownObs();
    ui.rect(0, 0, L.width, 60).fill(C.panel);
    const waveNo = Math.min(o.wave + 1, o.totalWaves);
    const act = Math.floor((waveNo - 1) / db.rules.wavesPerAct) + 1;
    label(uiTexts, `${act}막  웨이브 ${waveNo}/${o.totalWaves}`, 20, 30, F.l, C.text, 0, true);
    label(uiTexts, `라이프 ${o.lives}`, 330, 30, F.l, o.lives <= 5 ? C.danger : C.accent, 0, true);
    if (o.essence > 0) label(uiTexts, essenceText(o.essence), 450, 30, F.s, C.gold, 0, true);
    label(uiTexts, `시드 ${run.seed}  x${ctl.speed}`, L.width - 20, 30, F.s, C.textDim, 1);
    if (ctl.mode !== 'over') label(uiTexts, waveText(db, o, battle !== null), 520, 30, F.s, o.nextWave.boss ? C.danger : C.textDim, 0);
    if (battle) {
      label(uiTexts, `전투 ${(battle.tick / db.rules.ticksPerSecond).toFixed(1)}s`, L.width - 20, 110, F.m, C.text, 1);
      const overtime = overtimeText(db, battle.tick, theme.motion.overtimeWarnSec);
      if (overtime) label(uiTexts, overtime, L.width - 20, L.overtimeY, F.s, C.danger, 1, true);
    }

    // 다음 웨이브(전투 중에는 지금 웨이브) 적의 행동 설명 (준비 단계, 스핀 연출, 정지한 전투)
    if (ctl.showsEnemyText())
      Object.keys(o.nextWave.enemies).forEach((id, i) => label(uiTexts, enemyText(db, id), L.panelX, L.enemyTextY + i * L.enemyTextGap, F.s, C.textDim, 0));
    // 레인별 등장 예고 (각 레인 아래쪽, 칸 밑 빈 띠)
    if (ctl.showsForecast())
      o.nextWave.lanes.forEach((enemies, lane) => label(uiTexts, laneText(db, enemies), L.fieldX + L.laneTextX, L.fieldY + (lane + 1) * L.laneH - L.laneTextUp, F.s, C.textDim, 0));

    // 지난 전투에서 돌파당한 레인 (각 레인 위쪽 빈 띠)
    if (ctl.showsForecast())
      ctl.lastLeaks.forEach((enemies, lane) => {
        const text = leakText(db, enemies);
        if (text) label(uiTexts, text, L.fieldX + L.laneTextX, L.fieldY + lane * L.laneH + L.laneTextUp, F.s, C.danger, 0);
      });

    // 시스템 자원 + 칸 선택 안내
    statusLines(o, battle !== null).forEach((line, i) => label(uiTexts, line, 20, L.statusY + i * L.statusGap, F.s, C.textDim, 0));
    const open = ctl.mode === 'prep' && ctl.selected === null ? [cellHint(ctl.legal()), vowHint(ctl.legal())].filter((x) => x !== '').join('  ') : '';
    if (open) label(uiTexts, open, L.panelX, L.panelY - 16, F.s, C.textDim, 0);
    const picked = ctl.mode === 'prep' && ctl.selected !== null ? o.board[ctl.selected] : null;
    if (picked) label(uiTexts, [unitText(db, picked.unit), levelText(db, picked.level, picked.unit), evolveHint(db, o, ctl.selected ?? 0)].filter((x) => x !== '').join('  '), L.panelX, L.panelY - 16, F.s, C.text, 0);

    // 버튼
    const inPrep = ctl.mode === 'prep';
    for (const b of [...buttons, ...(battle ? [pauseButton] : []), ...(ctl.mode === 'over' ? [replayButton] : []), ...(inPrep ? [...holdButtons, ...panelButtons()] : [])]) {
      const on = b.enabled();
      const held = holdButtons.indexOf(b);
      const active = held >= 0 && (ctl.holdMask & (1 << held)) !== 0;
      ui.rect(b.x, b.y, b.w, b.h).fill(on ? C.gridHi : C.panel).stroke({ color: active ? C.gold : on ? C.accent : C.grid, width: 2 });
      label(uiTexts, b.label, b.x + b.w / 2, b.y + b.h / 2, b.h < L.buttonH ? F.s : F.m, active ? C.gold : on ? C.text : C.textDim);
    }
    const hint = ctl.mode === 'prep' ? hintText(o, ctl.holdMask, ctl.spin, ctl.lastWave?.unitDeaths ?? 0, ctl.canFight(), ctl.canSpin()) : '';
    if (hint) label(uiTexts, hint, 660, L.height - 38, F.s, C.textDim, 0);

    // 배너
    const ban = ctl.banner;
    if (ban || ctl.mode === 'over') {
      const text = ctl.mode === 'over' ? (run.phase === 'won' ? '승리! 전 웨이브 돌파 — [N] 새 런 [R] 다시' : `패배 (웨이브 ${run.wave + 1}) — [N] 새 런 [R] 다시`) : (ban?.text ?? '');
      const color = ctl.mode === 'over' ? (run.phase === 'won' ? C.accent : C.danger) : (ban?.color ?? C.text);
      ui.rect(0, L.height / 2 - 40, L.width, 80).fill({ color: C.bg, alpha: 0.75 });
      label(uiTexts, text, L.width / 2, L.height / 2, F.xl, color, 0.5, true);
      const detail = ctl.mode === 'over' ? overText(db, o, ctl.lastLeaks) : '';
      if (detail) label(uiTexts, detail, L.width / 2, L.height / 2 + L.overDetailDown, F.s, C.text);
    }
  });
}

void boot();

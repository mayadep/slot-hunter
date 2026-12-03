// 화면 문구의 추정 폭으로 겹침/잘림 후보를 찾는다 (진단 전용, 판정에 쓰지 않음).
// 실제 글꼴 측정이 아니다: 한글/전각 0.92em, 그 외(Consolas) 0.55em 로 어림한다.
import { PlayController } from '../src/render/controller';
import { cellHint, enemyText, evolveHint, hintText, laneText, leakText, levelText, overText,overtimeText, statusLines, unitText, vowHint } from '../src/render/panel';
import { theme } from '../src/render/theme';
import { makeGame, parseFlags } from '../src/sim/setup';

const L = theme.layout;
const F = theme.font;
const wide = (ch: string): boolean => {
  const cp = ch.codePointAt(0) ?? 0;
  return (cp >= 0x1100 && cp <= 0x11ff) || cp >= 0x3000;
};
const width = (text: string, size: number): number =>
  Math.max(...text.split('\n').map((line) => [...line].reduce((w, ch) => w + (wide(ch) ? 0.92 : 0.55) * size, 0)));

const worst = new Map<string, { over: number; count: number; text: string }>();
const check = (slot: string, text: string, size: number, limit: number): void => {
  if (!text) return;
  const over = width(text, size) - limit;
  const w = worst.get(slot) ?? { over: -Infinity, count: 0, text: '' };
  if (over > 0) w.count++;
  if (over > w.over) {
    w.over = over;
    w.text = text;
  }
  worst.set(slot, w);
};

const game = makeGame();
const db = game.db;
let maxPanel = 0;
let maxEnemyKinds = 0;
const runs = Number(process.argv[2] ?? 200);
for (let seed = 1; seed <= runs; seed++) {
  const ctl = new PlayController(game, seed, parseFlags(undefined));
  // 표시용 난수: 시드마다 같은 순서로 행동을 고른다
  let r = seed;
  const rand = (n: number): number => {
    r = (Math.imul(r, 1103515245) + 12345) >>> 0;
    return (r >>> 16) % n;
  };
  for (let n = 0; n < 600 && ctl.mode !== 'over'; n++) {
    const o = ctl.obs();
    const enemies = Object.keys(o.nextWave.enemies);
    maxEnemyKinds = Math.max(maxEnemyKinds, enemies.length);
    const enemyRight = enemies.length > 0 ? L.panelX : L.width;
    statusLines(o).forEach((line, i) => check(`status${i} (적 설명 시작 x까지)`, line, F.s, enemyRight - 20));
    for (const id of enemies) check('enemyText', enemyText(db, id), F.s, L.width - L.panelX);
    // 정지한 전투: 연장전 안내(오른쪽 정렬)와 높이가 겹치는 설명 줄은 그 왼쪽에서 끝나야 한다
    const overtime = overtimeText(db, db.rules.overtimeTick, theme.motion.overtimeWarnSec);
    const overtimeLeft = L.width - 20 - width(overtime, F.s);
    const overtimeTop = L.overtimeY - (overtime.split('\n').length * F.s) / 2;
    enemies.forEach((id, i) => {
      if (L.enemyTextY + i * L.enemyTextGap + F.s / 2 > overtimeTop) check('enemyText (연장전 안내 왼쪽까지)', enemyText(db, id), F.s, overtimeLeft - L.panelX);
    });
    o.nextWave.lanes.forEach((l) => check('laneText', laneText(db, l), F.s, L.panelX - L.fieldX - L.laneTextX));
    ctl.lastLeaks.forEach((l) => check('leakText', leakText(db, l), F.s, L.panelX - L.fieldX - L.laneTextX));
    const summary = Object.entries(o.nextWave.enemies).map(([id, c]) => `${db.enemies[id]?.name ?? id}x${c}`).join(' ');
    const boss = o.nextWave.boss ? '보스 웨이브!' : o.nextWave.bossNext !== null ? `보스까지 ${o.nextWave.bossNext}` : '';
    check('hud 다음', `다음: ${summary}  ${boss}`, F.s, L.width - 20 - width(`시드 ${0xffffffff}  x4`, F.s) - 520);
    check('hint', hintText(o, ctl.holdMask, ctl.spin, ctl.lastWave?.unitDeaths ?? 0, ctl.canFight()), F.s, L.width - 660);
    check('hint(홀드)', hintText(o, 1), F.s, L.width - 660);
    for (let cell = -1; cell < 9; cell++) {
      ctl.selected = cell < 0 ? null : cell;
      const picked = cell < 0 ? null : o.board[cell];
      if (cell < 0) check('패널 위 안내', [cellHint(ctl.legal()), vowHint(ctl.legal())].filter((x) => x !== '').join('  '), F.s, L.width - L.panelX);
      if (picked) check('패널 위 칸 설명', [unitText(db, picked.unit), levelText(db, picked.level, picked.unit), evolveHint(db, o, cell)].filter((x) => x !== '').join('  '), F.s, L.width - L.panelX);
      const panel = ctl.panel();
      maxPanel = Math.max(maxPanel, panel.length);
      for (const e of panel) {
        check(`버튼 ${e.action.type}`, e.label, F.s, L.panelW);
        if (e.label.includes('손해만')) check('버튼 손해만', e.label, F.s, L.panelW);
        check('버튼 줄 수', 'x'.repeat(e.label.split('\n').length), 1, 0.55 * 2);
      }
    }
    ctl.selected = null;
    const legal = ctl.legal();
    const other = legal.filter((a) => a.type !== 'spin' && a.type !== 'fight');
    const holds = [0, 1, 2].filter((c) => ctl.canToggleHold(c));
    if (other.length > 0 && rand(3) === 0) ctl.perform(other[rand(other.length)]!);
    else if (ctl.canSpin() && (rand(4) !== 0 || !ctl.canFight())) {
      if (holds.length > 0 && rand(4) === 0) ctl.toggleHold(holds[rand(holds.length)]!);
      ctl.doSpin();
      ctl.fastForward();
    } else if (ctl.doFight()) ctl.fastForward();
  }
  if (ctl.mode === 'over') check('overText', overText(db, ctl.obs(), ctl.lastLeaks), F.s, L.width);
}

console.log(`runs=${runs} 패널 최대 항목=${maxPanel} (두 열 한도 ${L.panelRows * 2}) 적 종류 최대=${maxEnemyKinds}`);
for (const [slot, w] of worst) console.log(`${w.over > 0 ? 'OVER' : 'ok  '} ${slot}: ${w.over.toFixed(0)}px (${w.count}회) ${JSON.stringify(w.text)}`);

// 보조 진단: 화면에 "+0"/"0" 으로 반올림되는 회복/타격 이벤트가 실제 전투에서 얼마나 나오는지 센다 (렌더 컨트롤러로 첫 합법 행동만 하는 단순 진행).
import { PlayController } from '../src/render/controller';
import { DEFAULT_FLAGS, makeGame } from '../src/sim/setup';

const game = makeGame();
const count = { heal: 0, healZero: 0, hit: 0, hitZero: 0 };
for (let seed = 1; seed <= 40; seed++) {
  const ctl = new PlayController(game, seed, DEFAULT_FLAGS);
  let guard = 0;
  while (ctl.mode !== 'over' && guard++ < 200) {
    ctl.doSpin();
    ctl.fastForward();
    while (ctl.doSpin()) ctl.fastForward();
    if (!ctl.doFight()) break;
    while (ctl.battle) {
      for (const ev of ctl.update(50)) {
        if (ev.t === 'heal') {
          count.heal++;
          if (Math.round(ev.amount) === 0) count.healZero++;
        } else if (ev.t === 'hit' && ev.from === 'unit') {
          count.hit++;
          if (ev.amount > 0 && Math.round(ev.amount) === 0) count.hitZero++;
        }
      }
    }
  }
}
console.log(JSON.stringify(count));

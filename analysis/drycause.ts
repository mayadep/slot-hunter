// advisory: 무소득(gain=false) 스핀의 원인 분해 (교체-only / 완전 무변화 / 보드 포화). 판정에 쓰지 않음
import { newRun, step, makeStream, next } from '../src/core/index';
import { botByName } from '../src/bots/index';
import { makeGame, DEFAULT_FLAGS } from '../src/sim/setup';
import { runSeed } from '../src/sim/runner';

const runs = Number(process.argv[2] ?? 40);
const game = makeGame();
const c = { spins: 0, gain: 0, replacedOnly: 0, nothing: 0, nothingFull: 0 };
for (let i = 0; i < runs; i++) {
  const seed = runSeed(20261202, i);
  const bot = botByName('greedy');
  const rng = makeStream(seed, 'bot:greedy');
  const ctx = { rand: () => next(rng), decisions: [] };
  const s = newRun(game, seed, DEFAULT_FLAGS);
  while (s.phase === 'prep') {
    const a = bot.choose(game, s, ctx);
    const before = s.stats.spins.length;
    step(game, s, a);
    if (s.stats.spins.length > before && s.lastSpin) {
      const r = s.lastSpin;
      c.spins++;
      if (r.gain) c.gain++;
      else if (r.replaced > 0) c.replacedOnly++;
      else {
        c.nothing++;
        if (s.board.every((x) => x)) c.nothingFull++;
      }
    }
  }
}
console.log(c);

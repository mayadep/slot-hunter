// advisory: 무소득 스핀 시점의 보드 레벨 분포/웨이브 (판정 미사용)
import { newRun, step, makeStream, next } from '../src/core/index';
import { botByName } from '../src/bots/index';
import { makeGame, DEFAULT_FLAGS } from '../src/sim/setup';
import { runSeed } from '../src/sim/runner';

const game = makeGame();
const lv: Record<string, number> = {};
const wv: Record<string, number> = {};
let dry = 0;
for (let i = 0; i < 40; i++) {
  const seed = runSeed(20261202, i);
  const bot = botByName('greedy');
  const rng = makeStream(seed, 'bot:greedy');
  const ctx = { rand: () => next(rng), decisions: [] };
  const s = newRun(game, seed, DEFAULT_FLAGS);
  while (s.phase === 'prep') {
    const a = bot.choose(game, s, ctx);
    const before = s.stats.spins.length;
    step(game, s, a);
    if (s.stats.spins.length > before && s.lastSpin && !s.lastSpin.gain) {
      dry++;
      const w = String((s as unknown as { wave: number }).wave);
      wv[w] = (wv[w] ?? 0) + 1;
      const key = s.board.map((c) => c?.level ?? 0).sort().join('');
      lv[key] = (lv[key] ?? 0) + 1;
    }
  }
}
console.log(dry, wv);
console.log(Object.entries(lv).sort((a, b) => b[1] - a[1]).slice(0, 12));

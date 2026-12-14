import { start, play, suggest, won } from '../src/encore/engine.ts';
import { stageFor, lastLevel } from '../src/encore/tour.ts';
const random = (seed) => () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
const trials = 40;
for (let i = 1; i <= lastLevel; i++) {
  const s = stageFor(i);
  let wins = 0,
    moves = 0;
  for (let v = 0; v < trials; v++) {
    const rng = random(i * 500 + v);
    let r = start(s, rng);
    while (r.moves && !won(s, r)) {
      r = play(s, r, ...suggest(s, r), rng).at(-1).after;
      moves++;
    }
    wins += Number(won(s, r));
  }
  console.log(i, s.goals.map((g) => g.kind).join('+'), (wins / trials) * 100, moves / trials);
}

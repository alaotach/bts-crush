import test from 'node:test';
import assert from 'node:assert/strict';
import { play, start, groups, hint, rating, won, adjacent } from '../src/encore/engine.ts';
import { stageFor, lastLevel, activeEvents } from '../src/encore/tour.ts';
const random = (seed) => () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
const stage = stageFor(1);
test('illegal swaps cost nothing and leave the input untouched', () => {
  const run = start(stage, random(37)),
    copy = structuredClone(run);
  assert.equal(adjacent(5, 6, 6), false);
  assert.deepEqual(play(stage, run, 5, 6), []);
  assert.deepEqual(play(stage, run, -1, 0), []);
  const i = run.board.findIndex((t, i) => i % 6 < 5 && t.member === run.board[i + 1].member);
  assert.ok(i >= 0);
  assert.deepEqual(play(stage, run, i, i + 1), []);
  assert.deepEqual(run, copy);
});
function pattern(rows) {
  const run = start(stage);
  run.board.forEach(
    (tile, i) =>
      (tile.member = Number(rows[Math.floor(i / 6)]?.[i % 6] ?? ((i % 6) + Math.floor(i / 6)) % 5)),
  );
  return run;
}
test('four, five, six, T and L shapes leave the right power at the swap', () => {
  for (const [rows, a, b, power] of [
    [['001023', '120341'], 8, 2, 'column'],
    [['001003', '120341'], 8, 2, 'spot'],
    [['001000', '120341'], 8, 2, 'cross'],
    [['120341', '230412', '001023'], 15, 14, 'burst'],
    [['012341', '023412', '100123', '032340'], 18, 12, 'burst'],
  ]) {
    const run = pattern(rows);
    const wave = play(stage, run, a, b, random(1))[0];
    assert.ok(wave?.created.includes(b), power);
    assert.equal(wave.after.board.find((t) => t.id === run.board[a].id)?.power, power);
  }
});
test('spotlight selects its swap partner and special chains count once', () => {
  const run = start(stage, random(33));
  run.board[0].power = 'spot';
  const target = run.board[1].member;
  const wave = play(stage, run, 0, 1, random(2))[0];
  assert.ok(wave.before.every((t, i) => t.member !== target || wave.hit.includes(i)));
  run.board[1].power = 'burst';
  run.board[20].power = 'row';
  const pair = play(stage, run, 0, 1, random(2))[0];
  assert.equal(pair.hit.length, 36);
  assert.equal(pair.effects.length, 3);
  assert.equal(pair.after.pairs, 1);
  assert.equal(
    Object.values(pair.after.counts).reduce((a, b) => a + b),
    36,
  );
});
test('last move can win, failed runs are terminal', () => {
  const run = { ...start(stage, random(2)), moves: 1 };
  for (const target of [1, 1000000]) {
    const s = { ...stage, goals: [{ kind: 'score', target }] };
    const next = play(s, run, ...hint(run.board, 6), random(3)).at(-1).after;
    assert.equal(next.moves, 0);
    assert.equal(won(s, next), target === 1);
    assert.equal(play(s, next, ...hint(next.board, 6)).length, 0);
  }
});
test('event windows are half open', () => {
  const e = [{ opens: 1, closes: 5 }];
  assert.deepEqual(activeEvents(e, 1), e);
  assert.deepEqual(activeEvents(e, 5), []);
});
test('every stage is winnable by legal moves, every settled board is playable', () => {
  for (let level = 1; level <= lastLevel; level++) {
    const s = stageFor(level);
    assert.equal(new Set(s.marks).size, s.marks.length);
    let cleared = false;
    for (let attempt = 0; attempt < 25 && !cleared; attempt++) {
      const rand = random(level * 100 + attempt);
      let r = start(s, rand);
      while (r.moves && !won(s, r)) {
        assert.equal(groups(r.board, s.size).length, 0);
        const moves = [];
        for (let a = 0; a < r.board.length; a++)
          for (const b of [a + 1, a + s.size]) {
            if (!adjacent(a, b, s.size)) continue;
            const x = r.board[a].power,
              y = r.board[b].power;
            if (x && y) {
              moves.length = 0;
              moves.push([a, b, 100]);
              continue;
            }
            const board = r.board.slice();
            [board[a], board[b]] = [board[b], board[a]];
            const g = groups(board, s.size);
            if (g.length || x || y) {
              const cells = g.flatMap((m) => m.cells);
              const priority =
                Number(cells.length > 3) * 4 +
                cells.filter((i) => r.marks.includes(i)).length * 5 +
                cells.filter((i) => s.goals.some((t) => t.member === board[i].member)).length +
                rand();
              moves.push([a, b, priority]);
            }
          }
        const [a, b] = moves.sort((a, b) => b[2] - a[2])[0];
        const waves = play(s, r, a, b, rand);
        const next = waves.at(-1).after;
        assert.equal(next.moves, r.moves - 1);
        assert.equal(new Set(next.board.map((t) => t.id)).size, s.size ** 2);
        assert.ok(hint(next.board, s.size));
        r = next;
      }
      cleared = rating(s, r) > 0;
    }
    assert.ok(cleared, 'stage ' + level);
  }
});

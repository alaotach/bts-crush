// The renderer consumes immutable snapshots. Board positions are row-major indices.
export type Power = 'row' | 'column' | 'burst' | 'spot' | 'cross';
export type Tile = { id: number; member: number; power?: Power };
export type Goal = {
  kind: 'score' | 'collect' | 'lights' | 'create' | 'combo' | 'pair';
  target: number;
  member?: number;
};
export type Stage = {
  level: number;
  size: number;
  members: number[];
  moves: number;
  marks: number[];
  goals: Goal[];
  par: number;
};
export type Run = {
  board: Tile[];
  marks: number[];
  score: number;
  moves: number;
  nextId: number;
  counts: Record<number, number>;
  creations: Record<number, number>;
  combos: number;
  pairs: number;
  bestChain: number;
  groups: number;
};
export type Wave = {
  before: Tile[];
  after: Run;
  hit: number[];
  created: number[];
  effects: { at: number; power: Power }[];
  multiplier: number;
  shuffled: boolean;
};
type Line = { cells: number[]; horizontal: boolean };
type Group = { cells: number[]; lines: Line[] };
type Random = () => number;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const pick = <T>(list: T[], random: Random) => list[Math.floor(random() * list.length)];
const sum = (map: Record<number, number>) => Object.values(map).reduce((s, v) => s + v, 0);

export function progress(stage: Stage, run: Run, goal: Goal) {
  switch (goal.kind) {
    case 'score':
      return run.score;
    case 'collect':
      return run.counts[goal.member!] || 0;
    case 'lights':
      return stage.marks.length - run.marks.length;
    case 'create':
      return sum(run.creations);
    case 'combo':
      return run.combos;
    case 'pair':
      return run.pairs;
  }
}
export const won = (stage: Stage, run: Run) =>
  stage.goals.every((g) => progress(stage, run, g) >= g.target);
export const rating = (stage: Stage, run: Run) =>
  !won(stage, run)
    ? 0
    : 1 +
      Number(run.score >= stage.par || run.moves >= stage.moves * 0.25) +
      Number(run.score >= stage.par * 1.5 || run.moves >= stage.moves * 0.5);

export function groups(board: Tile[], n: number) {
  const found: Group[] = [];
  for (const horizontal of [true, false]) {
    for (let line = 0; line < n; line++) {
      const at = (i: number) => (horizontal ? line * n + i : i * n + line);
      let start = 0;
      while (start < n) {
        let end = start + 1;
        while (end < n && board[at(start)].member === board[at(end)].member) end++;
        if (end - start >= 3) {
          const cells = range(end - start).map((i) => at(start + i));
          const lines = [{ cells, horizontal }];
          const joined = new Set(cells);
          for (let i = found.length - 1; i >= 0; i--) {
            if (found[i].cells.some((c) => joined.has(c))) {
              found[i].cells.forEach((c) => joined.add(c));
              lines.push(...found[i].lines);
              found.splice(i, 1);
            }
          }
          found.push({ cells: [...joined], lines });
        }
        start = end;
      }
    }
  }
  return found;
}
function powerFor(group: Group): Power | undefined {
  const longest = group.lines.reduce((a, b) => (a.cells.length >= b.cells.length ? a : b));
  if (longest.cells.length >= 6) return 'cross';
  if (longest.cells.length === 5) return 'spot';
  if (group.lines.length > 1) return 'burst';
  if (longest.cells.length === 4) return longest.horizontal ? 'column' : 'row';
}
export function adjacent(a: number, b: number, n: number) {
  return (
    Number.isInteger(a) &&
    Number.isInteger(b) &&
    Math.min(a, b) >= 0 &&
    Math.max(a, b) < n * n &&
    Math.abs((a % n) - (b % n)) + Math.abs(Math.floor(a / n) - Math.floor(b / n)) === 1
  );
}
export function swapped(board: Tile[], a: number, b: number) {
  const copy = board.slice();
  copy[a] = board[b];
  copy[b] = board[a];
  return copy;
}
function playable(board: Tile[], n: number, a: number, b: number) {
  if (!adjacent(a, b, n)) return false;
  if (board[a].power || board[b].power) return true;
  if (board[a].member === board[b].member) return false;
  return groups(swapped(board, a, b), n).some((g) => g.cells.includes(a) || g.cells.includes(b));
}
export function hint(board: Tile[], n: number): [number, number] | null {
  for (let i = 0; i < board.length; i++)
    for (const j of [i + 1, i + n]) if (playable(board, n, i, j)) return [i, j];
  return null;
}
function fresh(stage: Stage, firstId: number, random: Random): Tile[] {
  const { members, size: n } = stage;
  for (let attempt = 0; attempt < 20; attempt++) {
    const board: Tile[] = [];
    for (let i = 0; i < n * n; i++) {
      const choices = members.filter(
        (m) =>
          !(i % n >= 2 && board[i - 1].member === m && board[i - 2].member === m) &&
          !(i >= 2 * n && board[i - n].member === m && board[i - 2 * n].member === m),
      );
      board.push({ id: firstId + i, member: pick(choices, random) });
    }
    if (hint(board, n)) return board;
  }
  // Deterministic fallback includes a guaranteed vertical swap into the top row.
  const board = range(n * n).map((i) => ({
    id: firstId + i,
    member: members[((i % n) + Math.floor(i / n)) % members.length],
  }));
  board[2].member = board[0].member;
  board[n + 1].member = board[0].member;
  return board;
}
export function start(stage: Stage, random: Random = Math.random): Run {
  return {
    board: fresh(stage, 1, random),
    marks: stage.marks.slice(),
    score: 0,
    moves: stage.moves,
    nextId: stage.size ** 2 + 1,
    counts: {},
    creations: {},
    combos: 0,
    pairs: 0,
    bestChain: 0,
    groups: 0,
  };
}
function refill(stage: Stage, board: Tile[], hit: Set<number>, run: Run, random: Random) {
  const n = stage.size;
  const next = board.slice();
  for (let col = 0; col < n; col++) {
    let dest = n * n - n + col;
    for (let i = dest; i >= 0; i -= n)
      if (!hit.has(i)) {
        next[dest] = board[i];
        dest -= n;
      }
    for (; dest >= 0; dest -= n) next[dest] = { id: run.nextId++, member: pick(stage.members, random) };
  }
  return next;
}

// Resolve one legal turn fully, including special chains. No asynchronous state in the rules.
export function play(
  stage: Stage,
  current: Run,
  a: number,
  b: number,
  random: Random = Math.random,
): Wave[] {
  const n = stage.size;
  if (current.moves <= 0 || won(stage, current) || !playable(current.board, n, a, b)) return [];
  const waves: Wave[] = [];
  let before = swapped(current.board, a, b);
  let run = { ...current, moves: current.moves - 1 };
  let matches = groups(before, n);
  do {
    const first = waves.length === 0;
    const pair = !!(first && before[a].power && before[b].power);
    const multiplier = Math.min(5, waves.length + 1);
    const hit = new Set<number>();
    const creations = new Map<number, Power>();
    const effects: Wave['effects'] = [];
    for (const group of matches) {
      group.cells.forEach((i) => hit.add(i));
      const power = powerFor(group);
      if (!power) continue;
      const preferred = first ? [b, a] : [];
      const at = [...preferred, ...group.cells].find((i) => group.cells.includes(i) && !before[i].power);
      if (at !== undefined) creations.set(at, power);
    }
    if (first && (before[a].power || before[b].power)) {
      hit.add(a);
      hit.add(b);
    }
    // Set iteration also visits newly enqueued positions. Each existing power fires once.
    for (const i of hit) {
      const power = before[i].power;
      if (!power) continue;
      effects.push({ at: i, power });
      const direct = first && (i === a || i === b);
      const target = direct ? before[i === a ? b : a].member : before[i].member;
      const boosted = direct && pair;
      for (let j = 0; j < n * n; j++) {
        const dx = Math.abs((i % n) - (j % n)),
          dy = Math.abs(Math.floor(i / n) - Math.floor(j / n));
        const line = boosted
          ? Math.min(dx, dy) <= 1
          : power === 'row'
            ? dy === 0
            : power === 'column'
              ? dx === 0
              : dx * dy === 0;
        if (
          power === 'spot'
            ? boosted || before[j].member === target
            : power === 'burst'
              ? dx * dx + dy * dy <= (boosted ? 10 : 4)
              : line
        )
          hit.add(j);
      }
    }
    const board = before.slice();
    run = {
      ...run,
      counts: { ...run.counts },
      creations: { ...run.creations },
      groups: run.groups + matches.length,
      combos: run.combos + Number(!first),
      pairs: run.pairs + Number(pair),
      bestChain: Math.max(run.bestChain, waves.length + 1),
    };
    for (const [i, power] of creations) {
      hit.delete(i);
      const member = board[i].member;
      run.creations[member] = (run.creations[member] || 0) + 1;
      board[i] = { ...board[i], power };
    }
    for (const i of hit) {
      const member = before[i].member;
      run.counts[member] = (run.counts[member] || 0) + 1;
    }
    run.marks = run.marks.filter((i) => !hit.has(i));
    run.score +=
      (hit.size * 30 + creations.size * 60 + effects.length * 90 + Number(pair) * 200) * multiplier;
    run.board = refill(stage, board, hit, run, random);
    matches = groups(run.board, n);
    const shuffled = waves.length >= 39 || (!matches.length && !hint(run.board, n));
    if (shuffled) {
      run.board = fresh(stage, run.nextId, random);
      run.nextId += n * n;
      matches = [];
    }
    waves.push({
      before,
      after: run,
      hit: [...hit],
      created: [...creations.keys()],
      effects,
      multiplier,
      shuffled,
    });
    before = run.board;
  } while (matches.length);
  return waves;
}

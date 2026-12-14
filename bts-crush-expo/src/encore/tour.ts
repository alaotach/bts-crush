import type { Goal, Stage } from './engine';

export const chapters = [
  { name: 'Practice Room', accent: '#bca6ff', sky: '#552da0' },
  { name: 'First Showcase', accent: '#ff9fcd', sky: '#942c74' },
  { name: 'City Lights', accent: '#6ef3f7', sky: '#105189' },
  { name: 'Main Stage', accent: '#ffbd73', sky: '#973f4d' },
  { name: 'World Tour', accent: '#8dffce', sky: '#04666e' },
  { name: 'After Midnight', accent: '#94bcff', sky: '#243c9a' },
  { name: 'Encore', accent: '#ffd873', sky: '#893397' },
];
const score = (target: number): Goal => ({ kind: 'score', target });
const collect = (member: number, target: number): Goal => ({ kind: 'collect', member, target });
const create = (target: number): Goal => ({ kind: 'create', target });
const lights = (target: number): Goal => ({ kind: 'lights', target });
const combo = (target: number): Goal => ({ kind: 'combo', target });
const pair: Goal = { kind: 'pair', target: 1 };
export const perChapter = 5;
export const chapterOf = (level: number) => Math.floor((level - 1) / perChapter);
export function stageFor(level: number): Stage {
  const c = chapterOf(level),
    track = (level - 1) % perChapter;
  if (!Number.isInteger(level) || !chapters[c]) throw Error('Unknown stage');
  const size = c < 2 ? 6 : 7;
  const members = Array.from({ length: c < 3 ? 5 : c < 6 ? 6 : 7 }, (_, i) => (c + i) % 7);
  const [lead, second, third] = members;
  const sets: Goal[][] = [
    [score(500)],
    [collect(lead, 9)],
    [lights(4)],
    [create(2)],
    [score(1200), collect(second, 8)],
    [collect(lead, 10)],
    [combo(2)],
    [lights(6)],
    [collect(lead, 8), collect(second, 8)],
    [create(2), score(1600)],
    [lights(8)],
    [collect(lead, 12)],
    [create(3)],
    [combo(3), score(1400)],
    [lights(6), collect(third, 9)],
    [score(2100)],
    [create(3), collect(lead, 8)],
    [lights(8)],
    [pair],
    [combo(4), collect(second, 10)],
    [collect(lead, 14)],
    [lights(10)],
    [combo(5)],
    [create(4), score(2200)],
    [lights(8), collect(lead, 11)],
    [collect(lead, 10), collect(second, 10)],
    [pair, score(1800)],
    [lights(12)],
    [create(4), combo(4)],
    [score(2500), collect(lead, 12)],
    [collect(lead, 12), create(3)],
    [lights(10), combo(3)],
    [collect(lead, 8), collect(second, 8), collect(third, 8)],
    [pair, create(3)],
    [score(3000), lights(12), collect(lead, 10)],
  ];
  const goals = sets[level - 1];
  const count = goals.find((g) => g.kind === 'lights')?.target ?? 0;
  const marks = Array.from({ length: count }, (_, i) => (i * 11 + level * 3) % (size * size));
  return {
    level,
    goals,
    marks,
    size,
    members,
    moves: [15, 19, 22, 25, 26, 27, 30][c] + (track === 4 ? 3 : 0),
    par: 1100 + c * 340 + track * 80,
  };
}
export const lastLevel = chapters.length * perChapter;
export type TourEvent = {
  id: string;
  kind: 'spotlight' | 'seven-days' | 'encore' | 'festival';
  opens: number;
  closes: number;
  stages: Stage[];
};
export function activeEvents(events: TourEvent[], now = Date.now()) {
  return events.filter((event) => event.opens <= now && now < event.closes);
}

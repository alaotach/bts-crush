import { useEffect, useState, useRef } from 'react';
import { Animated, Image, Pressable, View, ScrollView, useWindowDimensions } from 'react-native';
import { router, useLocalSearchParams, Redirect } from 'expo-router';
import { cast, motion } from '../constants/btsAssets';
import { useProfile, haptic } from '../encore/profile';
import { music } from '../encore/MusicManager';
import {
  Button,
  Scene,
  Label,
  Portrait,
  IconButton,
  Icon,
  native,
  Pulse,
  row,
  panel,
  berry,
  pale,
  format,
} from '../encore/ui';
import { Board, powerData, type Frame } from '../encore/board';
import { places } from '../encore/places';
import { freeStage, stageFor, chapters, chapterOf, lastLevel, perChapter } from '../encore/tour';
import {
  start,
  play,
  swapped,
  progress,
  won,
  rating,
  suggest,
  adjacent,
  type Stage,
  type Run,
  type Goal,
} from '../encore/engine';

const goals = {
  score: 'Score',
  lights: 'Lights',
  create: 'Specials',
  combo: 'Cascades',
  pair: 'Power pairs',
  collect: 'Collect',
};
function GoalView({ goal, stage, run }: { goal: Goal; stage: Stage; run: Run }) {
  const value = progress(stage, run, goal),
    complete = value >= goal.target;
  return (
    <View style={{ alignItems: 'center', flex: 1 }}>
      <Label size={13} color={pale}>
        {goal.member !== undefined ? cast[goal.member].displayName : goals[goal.kind]}
      </Label>
      <View style={[row, { gap: 3 }]}>
        {goal.member !== undefined && <Portrait size={21} member={goal.member} />}
        {complete ? (
          <Icon name="checkmark-circle" color="#287e65" />
        ) : (
          <Label title size={stage.goals.length === 3 ? 15 : 19}>
            {format(value)} / {format(goal.target)}
          </Label>
        )}
      </View>
      <View
        style={{
          width: '80%',
          maxWidth: 175,
          height: 5,
          marginTop: 5,
          borderRadius: 4,
          backgroundColor: '#eadff2',
        }}
      >
        <View
          style={{
            height: 5,
            borderRadius: 4,
            backgroundColor: complete ? '#69ad97' : '#ad7cc6',
            width: `${Math.min(1, value / goal.target) * 100}%`,
          }}
        />
      </View>
    </View>
  );
}
function tip(goal: Goal) {
  switch (goal.kind) {
    case 'score':
      return 'Swipe or tap neighbors to line up 3 portraits.';
    case 'lights':
      return 'Clear portraits on every gold square.';
    case 'collect':
      return 'Clear the portraits shown above.';
    case 'create':
      return 'Line up 4 or more to make a special.';
    case 'combo':
      return 'Trigger extra matches as portraits fall.';
    case 'pair':
      return 'Swap two neighboring specials together.';
  }
}
function Award({ earned, index }: { earned: boolean; index: number }) {
  const {
    data: {
      settings: { reducedMotion },
    },
  } = useProfile();
  const [v] = useState(() => new Animated.Value(reducedMotion ? 1 : 0));
  useEffect(() => {
    if (reducedMotion) return;
    const anim = Animated.spring(v, {
      toValue: 1,
      delay: 150 * index,
      useNativeDriver: native,
      friction: 4,
    });
    anim.start();
    return () => anim.stop();
  }, [v, index, reducedMotion]);
  return (
    <Animated.View style={{ transform: [{ scale: v }, { translateY: index === 1 ? -6 : 0 }] }}>
      <Icon
        name={earned ? 'star' : 'star-outline'}
        size={index === 1 ? 48 : 38}
        color={earned ? '#efa134' : '#beafc9'}
      />
    </Animated.View>
  );
}
function Overlay({
  stage,
  run,
  paused,
  reward,
  resume,
  retry,
}: {
  stage: Stage;
  run: Run;
  paused: boolean;
  reward?: number;
  resume: () => void;
  retry: () => void;
}) {
  const stars = rating(stage, run),
    last = stage.level === lastLevel;
  const member = stage.members.reduce((best, i) =>
    (run.counts[i] || 0) > (run.counts[best] || 0) ? i : best,
  );
  return (
    <View
      style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: '#49315699',
        zIndex: 20,
        justifyContent: 'center',
        paddingHorizontal: 19,
      }}
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingVertical: 18 }}>
        <View
          style={[
            panel,
            {
              alignItems: 'center',
              gap: 14,
              padding: 22,
              borderColor: '#fff8ff',
              backgroundColor: '#fffbff',
            },
          ]}
        >
          <Label color={pale} size={14}>
            {stage.endless
              ? 'FREE PLAY'
              : 'LEVEL ' + stage.level + ' · ' + chapters[chapterOf(stage.level)].name.toUpperCase()}
          </Label>
          <Label title size={31} color={berry}>
            {paused
              ? 'Intermission'
              : stars
                ? last
                  ? 'Tour complete!'
                  : 'Stage clear!'
                : 'One more try?'}
          </Label>
          {paused ? (
            <View style={{ gap: 9 }}>
              <Label>Swap neighbors to match 3. Swap a special with any neighbor to trigger it.</Label>
              <Label size={14} color={pale}>
                4 in line · Stage Line sweeps across the board
              </Label>
              <Label size={14} color={pale}>
                5 in line · Spotlight clears one member
              </Label>
              <Label size={14} color={pale}>
                T or L · Concert Burst clears nearby tiles
              </Label>
              <Label size={14} color={pale}>
                6 in line · Supernova clears both axes
              </Label>
              <Label size={14} color={berry}>
                Swap two specials for a stronger effect.
              </Label>
            </View>
          ) : (
            <>
              <View style={row}>
                {(stars ? [1, 0, 2] : [0]).map((offset, i) => (
                  <Pulse key={i} delay={130 * i} amount={stars ? 8 : 1}>
                    <Portrait
                      member={
                        stage.members[(stage.members.indexOf(member) + offset) % stage.members.length]
                      }
                      size={offset ? 55 : 83}
                      lit={!!stars && !offset}
                    />
                  </Pulse>
                ))}
              </View>
              {stars ? (
                <View style={row}>
                  {[0, 1, 2].map((i) => (
                    <Award key={i} earned={i < stars} index={i} />
                  ))}
                </View>
              ) : (
                <Label color={pale}>
                  {tip(stage.goals.find((g) => progress(stage, run, g) < g.target) ?? stage.goals[0])}
                </Label>
              )}
              {reward !== undefined && (
                <View style={{ width: '100%', gap: 6 }}>
                  <Image
                    source={places[reward].image}
                    style={{ width: '100%', height: 100, borderRadius: 15 }}
                  />
                  <Label color={berry} size={14}>
                    New postcard · {places[reward].name}
                  </Label>
                </View>
              )}
              <Label title size={23}>
                {format(run.score)} points
              </Label>
              <Label size={14} color={pale}>
                {cast[member].displayName} · {run.counts[member] || 0} portraits cleared
              </Label>
            </>
          )}
          <Button
            label={paused ? 'Resume' : !stars ? 'Try again' : last ? 'Back home' : 'Next level'}
            icon={paused ? 'play' : !stars ? 'refresh' : last ? 'home' : 'arrow-forward'}
            onPress={
              paused
                ? resume
                : !stars
                  ? retry
                  : last
                    ? () => router.dismissTo('/')
                    : () => router.replace('/play?level=' + (stage.level + 1))
            }
          />
          {reward !== undefined && (
            <Button
              label="View postcard"
              small
              secondary
              icon="mail"
              onPress={() => router.replace('/collection?postcard=' + reward)}
            />
          )}
          {stage.endless ? (
            <Button
              label="Back home"
              small
              secondary
              icon="home"
              onPress={() => router.dismissTo('/')}
            />
          ) : (
            <Button
              label="Level map"
              small
              secondary
              icon="map"
              onPress={() => router.replace('/map')}
            />
          )}
          {paused && <Button label="Restart" small secondary onPress={retry} />}
        </View>
      </ScrollView>
    </View>
  );
}
export default function PlayRoute() {
  const { level } = useLocalSearchParams<{ level: string }>();
  const { data } = useProfile();
  const [attempt, setAttempt] = useState(0);
  const id = Number(level);
  const stage = id === 0 ? freeStage : null;
  if (!Number.isInteger(id) || id < 0 || id > data.currentLevel || id > lastLevel)
    return <Redirect href="/map" />;
  return (
    <Game
      key={id + '-' + attempt}
      stage={stage ?? stageFor(id)}
      retry={() => setAttempt((v) => v + 1)}
    />
  );
}
function Game({ stage, retry }: { stage: Stage; retry: () => void }) {
  const { data, finish, checkpoint } = useProfile();
  const saved = data.boards?.[stage.level];
  const [reward, setReward] = useState<number>();
  const previous = saved?.previous;
  const usedUndo = saved?.usedUndo ?? false;
  const free = !!stage.endless;
  const [run, setRun] = useState(() => saved?.run ?? start(stage));
  const [frame, setFrame] = useState<Frame>({ tiles: run.board, duration: 0, phase: 'idle' });
  const [focus, setFocus] = useState<number[]>(() =>
    stage.level === 1 && !saved && !data.levelStars[1] ? (suggest(stage, run) ?? []) : [],
  );
  const [pause, setPause] = useState(false);
  const [over, setOver] = useState(false);
  const [notice, setNotice] = useState(
    focus.length === 2 ? 'Swap the two glowing portraits to start.' : '',
  );
  const busy = useRef(false),
    timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const { width, height } = useWindowDimensions();
  const n = stage.size,
    chapter = chapters[free ? 0 : chapterOf(stage.level)];
  const step = Math.max(
    27,
    Math.floor(Math.min(width - 54, Math.max(420, height * 0.63) - 54, height - 319, 493) / n),
  );
  const reduce = data.settings.reducedMotion;
  useEffect(() => {
    music.track(stage.endless ? 'menu' : stage.level % perChapter === 0 ? 'finale' : 'game');
    return () => {
      clearTimeout(timer.current);
      music.track('menu');
    };
  }, [stage.level, stage.endless]);
  async function show(f: Frame) {
    setFrame(f);
    await new Promise<void>((resolve) => {
      timer.current = setTimeout(resolve, f.duration + 22);
    });
  }
  async function swap(a: number, b: number) {
    if (!adjacent(a, b, n)) return;
    busy.current = true;
    setFocus([]);
    const waves = play(stage, run, a, b);
    const moved = swapped(run.board, a, b);
    music.cue('swap');
    haptic.trigger('tileSwap');
    await show({ tiles: moved, from: run.board, phase: 'swap', duration: reduce ? 0 : motion.swap });
    if (!waves.length) {
      music.cue('miss');
      haptic.trigger('invalidSwap');
      setNotice('Try another pair. You kept your move.');
      await show({ tiles: run.board, from: moved, phase: 'fall', duration: reduce ? 0 : motion.swap });
    }
    let latest = run;
    for (const [index, wave] of waves.entries()) {
      const power = wave.after.board.find((t) =>
        wave.created.some((i) => wave.before[i].id === t.id),
      )?.power;
      const combo = ['Lovely', 'Sweet', 'Beautiful', 'Encore'][Math.min(3, index - 1)];
      const message =
        index > 0
          ? combo + '  ×' + wave.multiplier
          : wave.effects.length > 1
            ? 'Encore'
            : power
              ? powerData[power][0]
              : undefined;
      setNotice(message ?? '');
      if (index < 3)
        music.cue(wave.effects.length ? 'activate' : power ? 'create' : index ? 'combo' : 'match');
      if (!index) haptic.trigger(wave.effects.length ? 'specialActivate' : 'match');
      if (wave.hit.length) music.reaction(wave.before[wave.hit[0]].member);
      await show({
        tiles: wave.before,
        wave,
        phase: 'pop',
        duration: reduce ? 90 : message ? 300 : motion.pop,
      });
      if (
        stage.goals.some(
          (g) => progress(stage, latest, g) < g.target && progress(stage, wave.after, g) >= g.target,
        )
      )
        music.cue('goal');

      latest = wave.after;
      setRun(latest);
      if (wave.shuffled) setNotice('Fresh board! No swaps were left.');
      await show({
        tiles: latest.board,
        from: wave.before,
        phase: 'fall',
        duration: reduce ? 0 : motion.fall,
      });
    }
    setFrame({ tiles: latest.board, duration: 0, phase: 'idle' });
    const duet = waves[waves.length - 1]?.duet;
    if (duet) {
      setFocus(duet);
      setNotice('A duet! Swap the glowing specials.');
    }
    const win = won(stage, latest);
    if (win || !latest.moves) {
      if (win && !data.levelStars[stage.level]?.completed) {
        const i = places.findIndex((place) => place.level === stage.level);
        if (i > 0) setReward(i);
      }
      finish(stage, latest);
      setOver(true);
      music.track(win ? 'victory' : 'defeat');

      haptic.trigger(win ? 'victory' : 'failure');
    } else {
      if (waves.length)
        checkpoint(stage.level, { run: latest, previous: usedUndo ? undefined : run, usedUndo });
      busy.current = false;
    }
  }
  function undo() {
    if (busy.current || !previous) return;
    setRun(previous);
    setFocus([]);
    setNotice('Last swap undone.');
    setFrame({ tiles: previous.board, duration: 0, phase: 'idle' });
    checkpoint(stage.level, { run: previous, usedUndo: !free });
  }
  function input(a: number, b?: number) {
    if (busy.current || over || pause) return;
    setNotice('');
    if (b !== undefined) {
      void swap(a, b);
      return;
    }
    if (focus.length === 1 && adjacent(focus[0], a, n)) {
      void swap(focus[0], a);
      return;
    }
    setFocus(focus.length === 1 && focus[0] === a ? [] : [a]);
    music.cue('tap');
    haptic.trigger('tileSelect');
  }
  const nextGoal = stage.goals.find((g) => progress(stage, run, g) < g.target);
  const selected = focus.length === 1 ? run.board[focus[0]].power : undefined;
  return (
    <Scene placeIndex={free ? undefined : chapterOf(stage.level)}>
      <View style={[row, { justifyContent: 'space-between', paddingTop: 6 }]}>
        <IconButton
          name="pause"
          label="Pause"
          onPress={() => {
            if (!busy.current) setPause(true);
          }}
        />
        <View>
          <Label color={berry} size={14}>
            {free ? 'Just for fun' : chapter.name}
          </Label>
          <Label title size={25}>
            {free ? 'Free play' : 'Level ' + stage.level}
          </Label>
        </View>
        <IconButton
          name="bulb"
          label="Hint"
          onPress={() => {
            if (!busy.current) {
              setFocus(suggest(stage, run) || []);
              setNotice('Swap the two glowing portraits.');
            }
          }}
        />
      </View>
      <View style={{ flex: 1, justifyContent: 'space-evenly', alignItems: 'center' }}>
        <View style={[row, panel, { width: '100%', maxWidth: 490, padding: 10, gap: 3 }]}>
          {free ? (
            <>
              <Icon name="infinite" size={26} color={berry} />
              <Label color={pale} size={15}>
                No move limit. Take your time.
              </Label>
            </>
          ) : (
            <>
              <View style={{ minWidth: 50 }}>
                <Label size={13} color={pale}>
                  Moves
                </Label>
                <Label title size={25} color={run.moves < 4 ? '#a63560' : berry}>
                  {run.moves}
                </Label>
              </View>
              <View style={{ width: 1, height: 38, backgroundColor: '#d9c5e3' }} />
              {stage.goals.map((g, i) => (
                <GoalView key={i} goal={g} stage={stage} run={run} />
              ))}
            </>
          )}
        </View>
        <Board size={n} step={step} frame={frame} marks={run.marks} focus={focus} onInput={input} />
        <View style={{ alignItems: 'center', gap: 7, width: '100%' }}>
          <View style={[row, { justifyContent: 'space-between', width: '100%', maxWidth: 470 }]}>
            <View style={row}>
              <Icon name="musical-notes" color={berry} size={20} />
              <Label title size={21}>
                {format(run.score)} pts
              </Label>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Undo"
              disabled={!previous || frame.phase !== 'idle'}
              onPress={undo}
              style={[
                row,
                {
                  paddingHorizontal: 15,
                  height: 44,
                  borderRadius: 20,
                  backgroundColor: '#fffbffdd',
                  opacity: previous ? 1 : 0.6,
                },
              ]}
            >
              <Icon name="arrow-undo" size={18} />
              <Label size={14}>{usedUndo ? 'Undo used' : free ? 'Undo' : 'Undo · 1'}</Label>
            </Pressable>
          </View>
          <Label size={14} color={berry} style={{ minHeight: 38 }}>
            {notice ||
              (selected
                ? powerData[selected][0] + ' · Swap with any neighbor'
                : nextGoal
                  ? tip(nextGoal)
                  : free
                    ? 'Match three, or try making a special.'
                    : 'All goals complete!')}
          </Label>
        </View>
      </View>
      {(pause || over) && (
        <Overlay
          stage={stage}
          run={run}
          paused={pause}
          reward={reward}
          retry={() => {
            checkpoint(stage.level);
            retry();
          }}
          resume={() => setPause(false)}
        />
      )}
    </Scene>
  );
}

import { useEffect, useState, useRef, memo } from 'react';
import {
  View,
  Animated,
  Easing,
  StyleSheet,
  type GestureResponderEvent,
  type ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Icon, Label, Portrait, center, gold, native, type IconName } from './ui';
import { useProfile } from './profile';
import { cast, motion } from '../constants/btsAssets';
import type { Power, Tile, Wave } from './engine';

export const powerData: Record<Power, [string, IconName]> = {
  row: ['Stage Line', 'swap-horizontal'],
  column: ['Stage Line', 'swap-vertical'],
  burst: ['Concert Burst', 'sunny'],
  spot: ['Spotlight', 'flashlight'],
  cross: ['Supernova', 'add'],
};
export type Frame = {
  tiles: Tile[];
  from?: Tile[];
  wave?: Wave;
  duration: number;
  phase: 'swap' | 'fall' | 'pop' | 'idle';
  message?: string;
};
type Props = {
  frame: Frame;
  size: number;
  step: number;
  marks: number[];
  focus: number[];
  onInput: (a: number, b?: number) => void;
};
function Flecks({ v, size, color }: { v: Animated.Value; size: number; color: string }) {
  return (
    <>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const angle = (i * Math.PI) / 3 + 0.25;
        return (
          <Animated.View
            key={i}
            style={{
              position: 'absolute',
              opacity: v.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 1, 0] }),
              transform: [
                { translateX: Animated.multiply(v, Math.cos(angle) * size * 0.85) },
                { translateY: Animated.multiply(v, Math.sin(angle) * size * 0.85) },
                { scale: Animated.add(v, 0.8) },
              ],
            }}
          >
            <Icon name="sparkles" size={12} color={i % 2 ? color : gold} />
          </Animated.View>
        );
      })}
    </>
  );
}
const Face = memo(function Face({ tile, size, lit }: { tile: Tile; size: number; lit: boolean }) {
  return (
    <>
      <Portrait member={tile.member} size={size} lit={lit} />
      {tile.power && (
        <View
          style={[
            center,
            {
              position: 'absolute',
              right: 0,
              bottom: 0,
              width: size * 0.51,
              height: size * 0.51,
              borderRadius: size,
              backgroundColor: '#6421a4',
              borderWidth: 2,
              borderColor: gold,
              boxShadow: '0 0 9px #ffe272',
            },
          ]}
        >
          <Icon name={powerData[tile.power][1]} color={gold} size={size * 0.33} />
        </View>
      )}
    </>
  );
});
function Cells({
  frame,
  size: n,
  step,
  focus,
  idle,
  reduce,
}: {
  frame: Frame;
  size: number;
  step: number;
  focus: number[];
  idle: Animated.Value;
  reduce: boolean;
}) {
  const [v] = useState(() => new Animated.Value(frame.duration ? 0 : 1));
  useEffect(() => {
    if (!frame.duration) return;
    const anim = Animated.timing(v, {
      toValue: 1,
      duration: frame.duration,
      easing: frame.phase === 'fall' ? Easing.out(Easing.back(1.35)) : Easing.inOut(Easing.quad),
      useNativeDriver: native,
    });
    anim.start();
    return () => anim.stop();
  }, [frame.duration, frame.phase, v]);
  const { wave } = frame,
    big = wave && (wave.multiplier >= 3 || wave.effects.length > 1 || wave.hit.length >= 9);
  const opacity = v.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 1, 0] });
  const glint = idle.interpolate({ inputRange: [0, 0.82, 0.92, 1], outputRange: [0, 0, 0.94, 0] });
  const bounce = v.interpolate({ inputRange: [0, 0.4, 1], outputRange: [1, big ? 1.46 : 1.2, 0.16] });
  const idleScale = idle.interpolate({ inputRange: [0, 1], outputRange: [1, 1.026] });
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {frame.tiles.map((tile, i) => {
        const x = i % n,
          y = Math.floor(i / n),
          prev = frame.from?.findIndex((t) => t.id === tile.id) ?? i;
        const dx = prev < 0 ? 0 : (prev % n) - x,
          dy = prev < 0 ? -y - 1 : Math.floor(prev / n) - y;
        const pop = wave?.hit.includes(i) && !reduce,
          selected = focus.includes(i);
        const offset = (d: number) => v.interpolate({ inputRange: [0, 1], outputRange: [d * step, 0] });
        return (
          <Animated.View
            key={tile.id}
            style={[
              center,
              {
                position: 'absolute',
                width: step,
                height: step,
                top: y * step,
                left: x * step,
                zIndex: selected || pop ? 3 : 1,
                transform: [
                  { translateX: dx ? offset(dx) : 0 },
                  { translateY: dy ? offset(dy) : Animated.multiply(idle, ((i % 3) - 1) * 0.85) },
                ],
              },
            ]}
          >
            <Animated.View
              style={[
                center,
                {
                  opacity: pop ? opacity : 1,
                  transform: [
                    { scale: pop ? bounce : selected ? 1.12 : idleScale },
                    {
                      scaleY: pop
                        ? v.interpolate({ inputRange: [0, 0.35, 1], outputRange: [1, 0.78, 1.3] })
                        : 1,
                    },
                  ],
                },
              ]}
            >
              <Face tile={tile} lit={selected || !!wave?.created.includes(i)} size={step * 0.83} />
            </Animated.View>
            {!reduce && i % 11 === 1 && (
              <Animated.View style={{ position: 'absolute', top: 1, right: 3, opacity: glint }}>
                <Icon name="sparkles" size={step * 0.3} />
              </Animated.View>
            )}
            {pop && <Flecks v={v} size={step} color={cast[tile.member].frame} />}
          </Animated.View>
        );
      })}
      {!reduce &&
        wave?.effects.map(({ at, power }) => {
          const vertical = power === 'column';
          const area = power === 'burst' || power === 'spot';
          const box: ViewStyle = area
            ? {
                width: step * 4,
                height: step * 4,
                borderRadius: step * 2,
                borderWidth: 7,
                borderColor: gold,
                top: (Math.floor(at / n) - 1.5) * step,
                left: ((at % n) - 1.5) * step,
              }
            : vertical
              ? { height: '100%', width: 10, left: ((at % n) + 0.5) * step - 5, backgroundColor: gold }
              : {
                  width: '100%',
                  height: 10,
                  top: (Math.floor(at / n) + 0.5) * step - 5,
                  backgroundColor: gold,
                };
          return (
            <Animated.View
              key={at}
              style={[
                box,
                {
                  position: 'absolute',
                  zIndex: 4,
                  opacity,
                  boxShadow: '0 0 20px #ff81ff',
                  transform: [{ scale: v }],
                },
              ]}
            />
          );
        })}
      {big && !reduce && (
        <Animated.View
          style={{
            position: 'absolute',
            height: '150%',
            width: '40%',
            top: '-25%',
            zIndex: 5,
            transform: [
              {
                translateX: v.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-step * 4, n * step + step],
                }),
              },
              { rotate: '24deg' },
            ],
          }}
        >
          <LinearGradient
            colors={['#ffffff00', '#fff8ce99', '#ffffff00']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={{ flex: 1 }}
          />
        </Animated.View>
      )}
      {frame.message && (
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            center,
            {
              zIndex: 9,
              transform: [
                {
                  scale: reduce
                    ? 1
                    : v.interpolate({ inputRange: [0, 0.28, 1], outputRange: [0.55, 1.13, 1] }),
                },
              ],
            },
          ]}
        >
          <Label
            title
            size={step * 0.49}
            color={gold}
            style={{
              backgroundColor: '#311258ed',
              borderRadius: 18,
              paddingHorizontal: 16,
              paddingVertical: 9,
            }}
          >
            {frame.message}
          </Label>
        </Animated.View>
      )}
    </View>
  );
}
export function Board({ frame, size, step, marks, focus, onInput }: Props) {
  const {
    data: {
      settings: { reducedMotion: reduce },
    },
  } = useProfile();
  const [idle] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (reduce) return;
    const beat = (toValue: number) =>
      Animated.timing(idle, {
        toValue,
        duration: motion.idle,
        isInteraction: false,
        useNativeDriver: native,
      });
    const loop = Animated.loop(Animated.sequence([beat(1), beat(0)]));
    loop.start();
    return () => loop.stop();
  }, [idle, reduce]);
  const finger = useRef<{ x: number; y: number; at: number } | null>(null);
  function release(e: GestureResponderEvent) {
    const down = finger.current;
    finger.current = null;
    if (!down) return;
    const dx = e.nativeEvent.pageX - down.x,
      dy = e.nativeEvent.pageY - down.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < step * 0.25) return onInput(down.at);
    const delta = Math.abs(dx) > Math.abs(dy) ? Math.sign(dx) : Math.sign(dy) * size;
    onInput(down.at, down.at + delta);
  }
  const dim = step * size;
  return (
    <View
      style={{
        padding: 6,
        backgroundColor: '#372363',
        borderRadius: 25,
        borderWidth: 2,
        borderColor: '#c7a7fc',
        boxShadow: '0 7px 0px #10092c, 0 0 24px #b373ff50',
      }}
    >
      <View
        style={{
          width: dim,
          height: dim,
          overflow: 'hidden',
          borderRadius: 18,
          backgroundColor: '#140d32',
          ...(!native ? { touchAction: 'none' } : {}),
        }}
      >
        {frame.tiles.map((tile, i) => {
          const marked = marks.includes(i);
          return (
            <View
              key={i}
              accessible
              accessibilityRole="button"
              accessibilityLabel={
                cast[tile.member].displayName +
                ' ' +
                (i + 1) +
                (tile.power ? ' ' + powerData[tile.power][0] : '') +
                (marked ? ' marked' : '')
              }
              onAccessibilityTap={() => onInput(i)}
              onStartShouldSetResponder={() => true}
              onResponderGrant={(e) => {
                finger.current = { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY, at: i };
              }}
              onResponderRelease={release}
              onResponderTerminate={() => {
                finger.current = null;
              }}
              style={{
                position: 'absolute',
                width: step - 2,
                height: step - 2,
                top: Math.floor(i / size) * step + 1,
                left: (i % size) * step + 1,
                borderRadius: step * 0.18,
                backgroundColor: marked
                  ? '#997337'
                  : (Math.floor(i / size) + (i % size)) % 2
                    ? '#36225b'
                    : '#28194a',
                borderWidth: marked ? 2 : 0,
                borderColor: gold,
                cursor: 'pointer',
              }}
            />
          );
        })}
        <Cells
          key={frame.phase + '-' + frame.tiles[0].id}
          frame={frame}
          size={size}
          step={step}
          focus={focus}
          idle={idle}
          reduce={reduce}
        />
      </View>
    </View>
  );
}

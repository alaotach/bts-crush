import React, { useEffect, useState } from 'react';
import {
  Animated,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type TextStyle,
  type ViewStyle,
  type StyleProp,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { cast, backdrop, motion } from '../constants/btsAssets';
import { useProfile, haptic } from './profile';
import { music } from './MusicManager';

export const gold = '#ffe589',
  pale = '#d1c5ef',
  ink = '#311850';
export const row: ViewStyle = {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 8,
};
export const panel: ViewStyle = {
  borderRadius: 24,
  borderWidth: 1.5,
  borderColor: '#ae8af088',
  backgroundColor: '#24174def',
  padding: 16,
};
export const center: ViewStyle = { alignItems: 'center', justifyContent: 'center' };
export const native = Platform.OS !== 'web';
export const format = (v: number) => v.toLocaleString('en-US');
export type IconName = React.ComponentProps<typeof Ionicons>['name'];
export function Icon({
  name,
  size = 22,
  color = 'white',
}: {
  name: IconName;
  size?: number;
  color?: string;
}) {
  return <Ionicons name={name} size={size} color={color} />;
}
export function Label({
  children,
  size = 16,
  color = 'white',
  title = false,
  style,
}: {
  children: React.ReactNode;
  size?: number;
  color?: string;
  title?: boolean;
  style?: StyleProp<TextStyle>;
}) {
  return (
    <Text
      selectable={false}
      maxFontSizeMultiplier={1.15}
      style={[
        {
          fontSize: size,
          fontFamily: title ? 'Display' : 'Body',
          color,
          textAlign: 'center',
          includeFontPadding: false,
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}
export function press(fn: () => void) {
  music.cue('tap');
  haptic.trigger('menuTap');
  fn();
}
export function IconButton({
  name,
  onPress,
  label,
}: {
  name: IconName;
  onPress: () => void;
  label: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => press(onPress)}
      style={({ pressed }) => [
        center,
        {
          width: 45,
          height: 45,
          borderRadius: 17,
          borderWidth: 1.5,
          borderColor: '#b8a1eb88',
          backgroundColor: pressed ? '#7442a1' : '#241840de',
          transform: [{ scale: pressed ? 0.92 : 1 }],
        },
      ]}
    >
      <Icon name={name} />
    </Pressable>
  );
}
export function Button({
  label,
  onPress,
  secondary = false,
  icon,
  small = false,
}: {
  label: string;
  onPress: () => void;
  secondary?: boolean;
  icon?: IconName;
  small?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => press(onPress)}
      style={({ pressed }) => ({
        width: '100%',
        borderRadius: 40,
        backgroundColor: secondary ? '#422380' : '#9f456b',
        paddingBottom: pressed ? 1 : 5,
        marginTop: pressed ? 4 : 0,
      })}
    >
      <LinearGradient
        colors={secondary ? ['#9562e5', '#6838ba'] : ['#fff3af', '#ffc76d']}
        style={[
          row,
          {
            height: small ? 45 : 59,
            borderColor: secondary ? '#bf9cff' : '#fff9cd',
            borderRadius: 40,
            borderWidth: 2,
          },
        ]}
      >
        {icon && <Icon name={icon} color={secondary ? 'white' : ink} size={small ? 20 : 25} />}
        <Label title color={secondary ? 'white' : ink} size={small ? 19 : 25}>
          {label}
        </Label>
      </LinearGradient>
    </Pressable>
  );
}
export function Portrait({
  member,
  size,
  lit = false,
  locked = false,
}: {
  member: number;
  size: number;
  lit?: boolean;
  locked?: boolean;
}) {
  const m = cast[member],
    [w, h, x, y, d] = m.crop;
  const border = Math.max(2, size * 0.065),
    inner = size - border * 2,
    scale = (inner / d) * 1.055;
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size,
        borderWidth: border,
        borderColor: lit ? gold : m.frame,
        backgroundColor: m.frame,
        opacity: locked ? 0.46 : 1,
        boxShadow: lit ? '0 0 14px #ffcf59' : '0 3px 3px #0a052a80',
      }}
    >
      <View style={{ width: inner, height: inner, borderRadius: inner, overflow: 'hidden' }}>
        <Image
          source={m.image}
          fadeDuration={0}
          resizeMode="stretch"
          style={{
            position: 'absolute',
            width: w * scale,
            height: h * scale,
            left: -x * scale - inner * 0.027,
            top: -y * scale - inner * 0.027,
          }}
        />
        <LinearGradient
          colors={['#ffffff52', '#ffffff00']}
          style={{
            position: 'absolute',
            top: 0,
            left: '14%',
            width: '72%',
            height: '23%',
            borderRadius: inner,
          }}
        />
      </View>
    </View>
  );
}
export function Pulse({
  children,
  delay = 0,
  amount = 3,
  style,
}: {
  children: React.ReactNode;
  delay?: number;
  amount?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const {
    data: {
      settings: { reducedMotion },
    },
  } = useProfile();
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (reducedMotion) return;
    const step = (toValue: number) =>
      Animated.timing(v, {
        toValue,
        duration: motion.idle + delay / 3,
        useNativeDriver: native,
        isInteraction: false,
      });
    const loop = Animated.loop(Animated.sequence([step(1), step(0)]));
    const id = setTimeout(() => loop.start(), delay);
    return () => {
      clearTimeout(id);
      loop.stop();
      v.setValue(0);
    };
  }, [reducedMotion, v, delay]);
  return (
    <Animated.View
      style={[
        style,
        {
          transform: [
            { translateY: Animated.multiply(v, -amount) },
            { scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.025] }) },
          ],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}
export function Stars({ count, size = 20 }: { count: number; size?: number }) {
  return (
    <View accessibilityLabel={count + ' stars'} style={[row, { gap: 1 }]}>
      {[0, 1, 2].map((i) => (
        <Icon
          key={i}
          name={i < count ? 'star' : 'star-outline'}
          size={size}
          color={i < count ? gold : '#9583bf'}
        />
      ))}
    </View>
  );
}
export function Scene({
  children,
  home = false,
  sky = '#45207a',
}: {
  children: React.ReactNode;
  home?: boolean;
  sky?: string;
}) {
  const { width, height } = useWindowDimensions();
  const widthPx = Math.min(width, Math.max(420, height * 0.63), 620);
  return (
    <View style={{ flex: 1, alignItems: 'center', backgroundColor: '#100925' }}>
      {width > widthPx && (
        <Image
          source={backdrop}
          blurRadius={40}
          style={[StyleSheet.absoluteFill, { width: '100%', height: '100%', opacity: 0.32 }]}
        />
      )}
      <View style={{ width: widthPx, flex: 1, overflow: 'hidden' }}>
        <Image
          source={backdrop}
          style={{ width: '100%', height: '100%', position: 'absolute' }}
          resizeMode="stretch"
        />
        <LinearGradient
          colors={
            home
              ? ['#130c3400', '#13052222', '#19073200', '#100826b0']
              : ['#0a072ae6', sky + 'cc', '#10072ada', '#10072af5']
          }
          style={StyleSheet.absoluteFill}
        />
        <SafeAreaView style={{ flex: 1, paddingHorizontal: 17, paddingVertical: 10 }}>
          {children}
        </SafeAreaView>
      </View>
    </View>
  );
}
export function Header({ title, right }: { title: string; right?: React.ReactNode }) {
  return (
    <View style={[row, { justifyContent: 'space-between', paddingVertical: 7 }]}>
      <IconButton label="Home" name="chevron-back" onPress={() => router.dismissTo('/')} />
      <Label size={26} title>
        {title}
      </Label>
      {right ?? <View style={{ width: 45 }} />}
    </View>
  );
}

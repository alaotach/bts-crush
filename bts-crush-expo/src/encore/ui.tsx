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
import { places, homeIndex } from './places';
import { cast, motion } from '../constants/btsAssets';
import { useProfile, haptic } from './profile';
import { music } from './MusicManager';

export const gold = '#ffd368',
  berry = '#814c89',
  pale = '#68547c',
  ink = '#402b57';
export const row: ViewStyle = {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 8,
};
export const panel: ViewStyle = {
  borderRadius: 24,
  borderWidth: 1.5,
  borderColor: '#fffaff',
  backgroundColor: '#fffbfff2',
  padding: 16,
};
export const center: ViewStyle = { alignItems: 'center', justifyContent: 'center' };
export const native = Platform.OS !== 'web';
export const format = (v: number) => v.toLocaleString('en-US');
export type IconName = React.ComponentProps<typeof Ionicons>['name'];
export function Icon({
  name,
  size = 22,
  color = ink,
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
  color = ink,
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
          borderColor: '#fff9ff',
          backgroundColor: pressed ? '#e0ccf7' : '#fff9fff0',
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
        backgroundColor: secondary ? '#b99dc9' : '#714e80',
        paddingBottom: pressed ? 1 : 5,
        marginTop: pressed ? 4 : 0,
      })}
    >
      <LinearGradient
        colors={secondary ? ['#fffbff', '#f3e7fc'] : ['#9970c1', '#765199']}
        style={[
          row,
          {
            height: small ? 45 : 59,
            borderColor: secondary ? '#fff' : '#fff4ff',
            borderRadius: 40,
            borderWidth: 2,
          },
        ]}
      >
        {icon && <Icon name={icon} color={secondary ? ink : 'white'} size={small ? 20 : 25} />}
        <Label title color={secondary ? ink : 'white'} size={small ? 19 : 25}>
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
        boxShadow: lit ? '0 0 0 2px #fff, 0 0 10px #f49443' : '0 2px 2px #70508056',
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
          color={i < count ? '#f5a235' : '#aa96bc'}
        />
      ))}
    </View>
  );
}
export function Scene({
  children,
  home = false,
  placeIndex,
}: {
  children: React.ReactNode;
  home?: boolean;
  placeIndex?: number;
}) {
  const { width, height } = useWindowDimensions();
  const { data } = useProfile();
  const index = placeIndex ?? homeIndex(data);
  const place = places[index];
  const wide = index !== 0 && index !== 7;
  const widthPx = Math.min(width, Math.max(420, height * 0.63), 620);
  return (
    <View style={{ flex: 1, alignItems: 'center', backgroundColor: place.sky }}>
      {width > widthPx && (
        <Image
          source={place.image}
          blurRadius={48}
          style={[StyleSheet.absoluteFill, { width: '100%', height: '100%', opacity: 0.65 }]}
        />
      )}
      <View style={{ width: widthPx, flex: 1, overflow: 'hidden', backgroundColor: place.base }}>
        {wide ? (
          <View style={StyleSheet.absoluteFill}>
            <Image
              source={place.image}
              resizeMode="cover"
              style={{ width: '100%', height: '100%', opacity: 0.24 }}
              blurRadius={28}
            />
            <View style={{ position: 'absolute', width: '100%', top: '15%', height: '46%' }}>
              <Image source={place.image} resizeMode="cover" style={{ width: '100%', height: '100%' }} />
              <LinearGradient
                colors={[place.sky, place.sky + '00', place.base + '00', place.base]}
                locations={[0, 0.22, 0.78, 1]}
                style={StyleSheet.absoluteFill}
              />
            </View>
            <LinearGradient
              colors={[place.sky, place.sky + '00', place.base + '00', place.base]}
              locations={[0.15, 0.32, 0.5, 0.61]}
              style={StyleSheet.absoluteFill}
            />
          </View>
        ) : (
          <Image
            source={place.image}
            resizeMode="stretch"
            style={[StyleSheet.absoluteFill, { width: '100%', height: '100%' }]}
          />
        )}
        {!home && (
          <LinearGradient
            colors={['#fcf1fcaa', '#ede4f5ac', '#f9e9f3cc']}
            style={StyleSheet.absoluteFill}
          />
        )}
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

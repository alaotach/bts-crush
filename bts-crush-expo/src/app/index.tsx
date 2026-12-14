import { useState, useEffect } from 'react';
import { View, Pressable, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import {
  Button,
  Label,
  Scene,
  Icon,
  IconButton,
  Portrait,
  Pulse,
  row,
  press,
  center,
  ink,
  berry,
  type IconName,
} from '../encore/ui';
import { starTotal, useProfile } from '../encore/profile';
import { chapterOf, chapters, lastLevel } from '../encore/tour';
import { homeIndex } from '../encore/places';

function Shortcut({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={() => press(onPress)}
      accessibilityRole="button"
      style={({ pressed }) => [center, { flex: 1, gap: 3, opacity: pressed ? 0.65 : 1 }]}
    >
      <Icon name={icon} size={24} color={berry} />
      <Label size={13}>{label}</Label>
    </Pressable>
  );
}
const notes = [
  'One song at a time.',
  'You’ve done enough for today.',
  'A little break counts, too.',
  'It’s okay to take it slow.',
  'Here’s a quiet minute for you.',
];
export default function Home() {
  const { data } = useProfile();
  const { height, width } = useWindowDimensions();
  const level = data.lastBoard ?? data.currentLevel,
    done = data.levelStars[lastLevel]?.completed;
  const dark = homeIndex(data) === 7;
  const scale = Math.min(1.2, width / 390, height / 820);
  const [note, setNote] = useState(-1);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!visible) return;
    const id = setTimeout(() => setVisible(false), 3200);
    return () => clearTimeout(id);
  }, [note, visible]);
  return (
    <Scene home>
      <View style={[row, { justifyContent: 'space-between', marginTop: 5 }]}>
        <View
          style={[
            row,
            {
              paddingHorizontal: 14,
              height: 39,
              borderRadius: 21,
              backgroundColor: '#fffaf5f2',
              borderWidth: 1.5,
              borderColor: 'white',
            },
          ]}
        >
          <Icon name="star" size={21} color="#f4a336" />
          <Label size={18} title>
            {starTotal(data)}
          </Label>
        </View>
        <IconButton name="settings-outline" label="Settings" onPress={() => router.push('/settings')} />
      </View>
      <View style={{ flex: 1, alignItems: 'center' }}>
        <View
          style={[row, { position: 'absolute', top: '5%', gap: 0, transform: [{ rotate: '-4deg' }] }]}
          accessible
          accessibilityLabel="BTS Crush"
        >
          <Label
            title
            size={67 * scale}
            color="#fffbec"
            style={{
              letterSpacing: -2,
              textShadowColor: '#805893',
              textShadowOffset: { width: 1, height: 5 },
              textShadowRadius: 1,
            }}
          >
            BTS
          </Label>
          <Label
            title
            size={62 * scale}
            color="#ffe4ee"
            style={{
              letterSpacing: -2,
              marginLeft: 10,
              textShadowColor: '#805893',
              textShadowOffset: { width: 1, height: 5 },
              textShadowRadius: 1,
            }}
          >
            Crush
          </Label>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="A little note"
          onPress={() =>
            press(() => {
              setNote((v) => (v + 1) % notes.length);
              setVisible(true);
            })
          }
          style={[center, { position: 'absolute', top: '19%', width: '100%', height: '31%' }]}
        >
          {visible && (
            <Pulse
              amount={2}
              style={{
                position: 'absolute',
                top: 0,
                backgroundColor: '#fffaf7fa',
                paddingHorizontal: 18,
                paddingVertical: 9,
                borderRadius: 24,
              }}
            >
              <Label size={15}>{notes[note]}</Label>
            </Pulse>
          )}
        </Pressable>
        <View style={{ position: 'absolute', bottom: '3%', alignItems: 'center', width: '100%' }}>
          <View style={[row, { gap: 0, height: 67 * scale, marginBottom: 14 * scale }]}>
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <Pulse
                delay={i * 170}
                key={i}
                amount={3}
                style={{ marginHorizontal: -2, marginTop: Math.abs(i - 3) ** 2 * 1.8 * scale }}
              >
                <Portrait member={i} size={(i === 3 ? 58 : 49) * scale} />
              </Pulse>
            ))}
          </View>
          <View style={{ width: Math.max(204, 260 * scale) }}>
            <Button
              icon="play"
              small={height < 690}
              label={data.boards?.[level] ? 'Resume' : done ? 'Replay' : level > 1 ? 'Continue' : 'Play'}
              onPress={() => router.push('/play?level=' + level)}
            />
          </View>
          <Label size={15} color={dark ? 'white' : ink} style={{ marginTop: 10 }}>
            {chapters[chapterOf(level)].name} · Level {level}
          </Label>
        </View>
      </View>
      <View
        style={[
          row,
          {
            alignSelf: 'center',
            width: '98%',
            maxWidth: 390,
            paddingVertical: height < 690 ? 7 : 12,
            backgroundColor: '#fff9fff2',
            borderRadius: 26,
            borderColor: '#fff',
            borderWidth: 2,
            boxShadow: '0 4px 0 #85579740',
          },
        ]}
      >
        <Shortcut label="Level map" icon="map-outline" onPress={() => router.push('/map')} />
        <Shortcut label="Free play" icon="infinite" onPress={() => router.push('/play?level=0')} />
        <Shortcut label="Album" icon="albums-outline" onPress={() => router.push('/collection')} />
      </View>
      <Label size={12} color={dark ? 'white' : ink} style={{ marginTop: 10 }}>
        Unofficial fan game
      </Label>
    </Scene>
  );
}

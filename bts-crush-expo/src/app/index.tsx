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
  gold,
  row,
  press,
  center,
  type IconName,
} from '../encore/ui';
import { starTotal, useProfile } from '../encore/profile';
import { chapterOf, chapters, lastLevel } from '../encore/tour';
function Shortcut({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={() => press(onPress)}
      accessibilityRole="button"
      style={({ pressed }) => [center, { flex: 1, gap: 4, opacity: pressed ? 0.65 : 1 }]}
    >
      <Icon name={icon} size={26} color="#f0daff" />
      <Label size={14}>{label}</Label>
    </Pressable>
  );
}
export default function Home() {
  const { data } = useProfile();
  const { height, width } = useWindowDimensions();
  const level = data.currentLevel,
    done = data.levelStars[lastLevel]?.completed;
  const scale = Math.min(1.18, width / 390, height / 805);
  return (
    <Scene home>
      <View style={[row, { justifyContent: 'space-between', marginTop: 6 }]}>
        <View
          style={[
            row,
            {
              paddingHorizontal: 14,
              height: 39,
              borderRadius: 21,
              backgroundColor: '#201647ee',
              borderWidth: 1,
              borderColor: '#aa87f977',
            },
          ]}
        >
          <Icon name="star" size={20} color={gold} />
          <Label size={18} title>
            {starTotal(data)}
          </Label>
        </View>
        <IconButton name="settings-sharp" label="Settings" onPress={() => router.push('/settings')} />
      </View>
      <View style={{ flex: 1 }} />
      <View style={{ alignItems: 'center', marginBottom: height * 0.018 }}>
        <View style={[row, { gap: 0, height: 95 * scale, transform: [{ rotate: '-4deg' }] }]}>
          {['B', 'T', 'S', ' ', 'C', 'r', 'u', 's', 'h'].map((letter, i) => (
            <Label
              key={i}
              title
              size={(i < 3 ? 74 : 63) * scale}
              color={i < 3 ? '#fff7fd' : '#ffc9f6'}
              style={{
                letterSpacing: -2 * scale,
                textShadowColor: '#7734bf',
                textShadowOffset: { width: 0, height: 5 },
                textShadowRadius: 1,
              }}
            >
              {letter}
            </Label>
          ))}
        </View>
        <View style={[row, { gap: 0, height: 74 * scale, marginBottom: 19 * scale }]}>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <Pulse
              delay={i * 170}
              key={i}
              amount={5}
              style={{ marginHorizontal: -2, marginTop: Math.abs(i - 3) ** 2 * 2.5 * scale }}
            >
              <Portrait member={i} size={(i === 3 ? 64 : 50) * scale} />
            </Pulse>
          ))}
        </View>
        <View style={{ width: 250 * scale }}>
          <Button
            icon="play"
            label={done ? 'Replay' : level > 1 ? 'Continue' : 'Play'}
            onPress={() => router.push('/play?level=' + level)}
          />
        </View>
        <Label size={15} style={{ marginTop: 10, textShadowColor: '#160728', textShadowRadius: 4 }}>
          {chapters[chapterOf(level)].name} · Level {level}
        </Label>
      </View>
      <View style={{ flex: 1.36 }} />
      <View
        style={[
          row,
          {
            alignSelf: 'center',
            width: '90%',
            maxWidth: 370,
            paddingVertical: 12,
            backgroundColor: '#180d36f2',
            borderRadius: 25,
            borderColor: '#ba8efa99',
            borderWidth: 1.5,
          },
        ]}
      >
        <Shortcut label="Level map" icon="map" onPress={() => router.push('/map')} />
        <View style={{ height: 31, width: 1, backgroundColor: '#ffffff40' }} />
        <Shortcut label="Collection" icon="albums" onPress={() => router.push('/collection')} />
      </View>
      <Label size={12} color="#e0c9fa" style={{ marginVertical: 7 }}>
        Unofficial fan game
      </Label>
    </Scene>
  );
}

import { Pressable, View, Switch, ScrollView } from 'react-native';
import { Scene, Header, Label, row, panel, pale, gold } from '../encore/ui';
import { useProfile } from '../encore/profile';
import { music } from '../encore/MusicManager';
import { voices } from '../constants/btsAssets';

export default function Settings() {
  const {
    data: { settings: s },
    settings,
  } = useProfile();
  return (
    <Scene>
      <Header title="Settings" />
      <ScrollView contentContainerStyle={{ paddingTop: 20, gap: 20, paddingBottom: 20 }}>
        <View style={[panel, { gap: 20 }]}>
          {(['music', 'sfx', 'voice'] as const).map((k, i) => {
            const key = k === 'sfx' ? 'sfxVolume' : k === 'music' ? 'musicVolume' : 'voiceVolume';
            const value =
              (k === 'music' && !s.musicEnabled) || (k === 'sfx' && !s.sfxEnabled) ? 0 : s[key];
            const name = ['Music', 'Sound effects', 'Voice'][i];
            return (
              <View key={k}>
                <View style={[row, { justifyContent: 'space-between' }]}>
                  <Label title size={20}>
                    {name}
                  </Label>
                  <Label color={gold}>{Math.round(value * 100)}%</Label>
                </View>
                <View style={[row, { gap: 4 }]}>
                  {Array.from({ length: 11 }, (_, j) => (
                    <Pressable
                      key={j}
                      accessibilityRole="button"
                      accessibilityLabel={name + ' ' + j * 10 + '%'}
                      style={{ flex: 1, height: 44, justifyContent: 'center' }}
                      onPress={() => {
                        settings({
                          [key]: j / 10,
                          ...(k === 'voice' ? {} : { [k + 'Enabled']: j > 0 }),
                        });
                        music.cue('tap');
                      }}
                    >
                      <View
                        style={{
                          height: 18,
                          borderRadius: 5,
                          backgroundColor: j === 0 ? '#ed8fb0' : value >= j / 10 ? '#c398ff' : '#524174',
                        }}
                      >
                        {j === 0 && <Label size={12}>×</Label>}
                      </View>
                    </Pressable>
                  ))}
                </View>
              </View>
            );
          })}
          {!Object.keys(voices).length && (
            <Label size={13} color={pale}>
              No voice clips installed.
            </Label>
          )}
        </View>
        <View style={[panel, { gap: 20 }]}>
          {(['hapticsEnabled', 'reducedMotion'] as const).map((key, i) => (
            <View key={key} style={[row, { justifyContent: 'space-between' }]}>
              <Label title size={19}>
                {i ? 'Reduce motion' : 'Haptics'}
              </Label>
              <Switch
                value={s[key]}
                onValueChange={(v) => settings({ [key]: v })}
                trackColor={{ true: '#a86bea' }}
              />
            </View>
          ))}
        </View>
        <Label size={13} color={pale}>
          BTS Crush is an unofficial fan game with no affiliation to BTS, BIGHIT MUSIC or HYBE.
        </Label>
      </ScrollView>
    </Scene>
  );
}

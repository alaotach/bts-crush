import { View, ScrollView } from 'react-native';
import { cast } from '../constants/btsAssets';
import { useProfile, unlockAt } from '../encore/profile';
import { Scene, Header, Portrait, Label, Icon, row, panel, gold, pale } from '../encore/ui';

export default function Collection() {
  const { data } = useProfile(),
    usage = data.stats.memberUsage;
  const total = cast.filter((m) => usage[m.id]?.matchCount >= unlockAt).length;
  return (
    <Scene>
      <Header title="Collection" right={<Label color={gold}>{total} / 7</Label>} />
      <Label size={14} color={pale} style={{ marginVertical: 12 }}>
        Clear {unlockAt} portraits to unlock a card. Create 5 specials with that member to earn a gold
        frame.
      </Label>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ gap: 11, paddingBottom: 25 }}
      >
        {cast.map((m, i) => {
          const stats = usage[m.id],
            count = stats?.matchCount || 0,
            unlocked = count >= unlockAt;
          const producer = !!data.achievements[m.id + '_producer']?.unlocked;
          return (
            <View
              key={m.id}
              style={[panel, row, { gap: 16, borderColor: producer ? gold : m.frame + '80' }]}
            >
              <Portrait size={64} member={i} locked={!unlocked} lit={producer} />
              <View style={{ flex: 1, gap: 5 }}>
                <View style={[row, { justifyContent: 'space-between' }]}>
                  <Label title size={21} color={m.frame}>
                    {m.displayName}
                  </Label>
                  <Icon
                    name={!unlocked ? 'lock-closed' : producer ? 'trophy' : 'checkmark-circle'}
                    color={producer ? gold : pale}
                    size={18}
                  />
                </View>
                <View style={{ height: 5, borderRadius: 8, backgroundColor: '#514074' }}>
                  <View
                    style={{
                      width: `${Math.min(1, count / unlockAt) * 100}%`,
                      height: 5,
                      borderRadius: 8,
                      backgroundColor: m.frame,
                    }}
                  />
                </View>
                <Label style={{ textAlign: 'left' }} size={13}>
                  {unlocked ? count + ' cleared' : count + ' / ' + unlockAt + ' to unlock'} ·{' '}
                  {stats?.timesUsed || 0} {stats?.timesUsed === 1 ? 'run' : 'runs'}
                </Label>
                <Label style={{ textAlign: 'left' }} size={12} color={producer ? gold : pale}>
                  {producer
                    ? '★ Producer  ·  ' + stats.specialsCreated + ' specials'
                    : 'Producer  ·  ' + (stats?.specialsCreated || 0) + ' / 5 specials'}
                </Label>
              </View>
            </View>
          );
        })}
      </ScrollView>
    </Scene>
  );
}

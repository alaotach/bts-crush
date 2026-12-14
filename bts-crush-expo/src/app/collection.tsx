import { View, ScrollView, Image, Pressable } from 'react-native';
import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { cast } from '../constants/btsAssets';
import { useProfile, unlockAt } from '../encore/profile';
import { places, homeIndex, available } from '../encore/places';
import {
  Scene,
  Header,
  Portrait,
  Label,
  Icon,
  row,
  panel,
  berry,
  ink,
  pale,
  Button,
  press,
} from '../encore/ui';

export default function Collection() {
  const { data, settings } = useProfile(),
    usage = data.stats.memberUsage;
  const { postcard } = useLocalSearchParams<{ postcard?: string }>();
  const [cards, setCards] = useState(postcard !== undefined);
  const [preview, setPreview] = useState(
    available(data, Number(postcard)) ? Number(postcard) : homeIndex(data),
  );
  const total = cards
    ? places.filter((_, i) => available(data, i)).length
    : cast.filter((m) => usage[m.id]?.matchCount >= unlockAt).length;
  const active = homeIndex(data);
  return (
    <Scene>
      <Header
        title="My album"
        right={
          <Label color={berry}>
            {total} / {cards ? places.length : cast.length}
          </Label>
        }
      />
      <View
        style={[row, { backgroundColor: '#e9daf2', borderRadius: 24, padding: 4, marginVertical: 12 }]}
      >
        {['Members', 'Postcards'].map((title, i) => (
          <Pressable
            key={title}
            accessibilityRole="tab"
            accessibilityState={{ selected: cards === !!i }}
            onPress={() => press(() => setCards(!!i))}
            style={{
              paddingVertical: 10,
              borderRadius: 22,
              flex: 1,
              backgroundColor: cards === !!i ? '#fffaf7' : 'transparent',
            }}
          >
            <Label color={cards === !!i ? ink : pale} title size={18}>
              {title}
            </Label>
          </Pressable>
        ))}
      </View>
      {cards ? (
        <ScrollView contentContainerStyle={{ gap: 16, paddingBottom: 24 }}>
          <View style={[panel, { padding: 11, gap: 10 }]}>
            <View style={{ width: '100%', aspectRatio: 1.65, borderRadius: 15, overflow: 'hidden' }}>
              <Image
                source={places[preview].image}
                style={{ position: 'absolute', width: '100%', height: '100%' }}
              />
            </View>
            <Label title size={22}>
              {places[preview].name}
            </Label>
            <Button
              small
              label={active === preview ? 'Back home' : 'Set as home'}
              icon={active === preview ? 'home' : 'heart'}
              onPress={() => {
                settings({ homeScene: preview });
                router.dismissTo('/');
              }}
            />
          </View>
          <View
            style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              rowGap: 12,
            }}
          >
            {places.map((place, i) => {
              const open = available(data, i);
              return (
                <Pressable
                  key={place.name}
                  disabled={!open}
                  accessibilityRole="button"
                  accessibilityLabel={open ? place.name : 'Clear level ' + place.level}
                  onPress={() => press(() => setPreview(i))}
                  style={[
                    panel,
                    {
                      width: '48%',
                      padding: 5,
                      gap: 5,
                      borderWidth: 2,
                      borderColor: preview === i ? berry : 'white',
                      borderRadius: 17,
                    },
                  ]}
                >
                  <View
                    style={{
                      borderRadius: 11,
                      width: '100%',
                      aspectRatio: 1.7,
                      overflow: 'hidden',
                      backgroundColor: '#efe2f2',
                    }}
                  >
                    <Image
                      source={place.image}
                      blurRadius={open ? 0 : 6}
                      style={{
                        position: 'absolute',
                        width: '100%',
                        height: '100%',
                        opacity: open ? 1 : 0.35,
                      }}
                    />
                    {!open && (
                      <View
                        style={{
                          position: 'absolute',
                          inset: 0,
                          justifyContent: 'center',
                          alignItems: 'center',
                        }}
                      >
                        <Icon name="lock-closed" color={berry} />
                      </View>
                    )}
                  </View>
                  <Label size={13}>{open ? place.name : 'Clear level ' + place.level}</Label>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ gap: 12, paddingBottom: 25 }}
        >
          <Label size={14} color={ink} style={{ paddingHorizontal: 6 }}>
            Collect {unlockAt} portraits on tour for a card. Make 5 specials with a member to earn their
            gold frame.
          </Label>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              rowGap: 14,
            }}
          >
            {cast.map((m, i) => {
              const stats = usage[m.id],
                count = stats?.matchCount || 0,
                unlocked = count >= unlockAt,
                producer = !!data.achievements[m.id + '_producer']?.unlocked;
              return (
                <View
                  key={m.id}
                  style={[
                    panel,
                    {
                      width: '48%',
                      padding: 8,
                      alignItems: 'center',
                      gap: 6,
                      borderWidth: 2,
                      borderColor: producer ? '#eaaa44' : '#fffefb',
                    },
                  ]}
                >
                  <View
                    style={{
                      width: '100%',
                      aspectRatio: 1.35,
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: m.frame + '55',
                      borderRadius: 16,
                      overflow: 'hidden',
                    }}
                  >
                    <Image
                      source={places[i].image}
                      style={{
                        position: 'absolute',
                        width: '100%',
                        height: '100%',
                        opacity: unlocked ? 0.7 : 0.25,
                      }}
                    />
                    <Portrait size={73} member={i} locked={!unlocked} lit={producer} />
                    <View
                      style={{
                        position: 'absolute',
                        bottom: 4,
                        right: 4,
                        padding: 4,
                        borderRadius: 14,
                        backgroundColor: '#fffaf6',
                      }}
                    >
                      <Icon
                        name={!unlocked ? 'lock-closed' : producer ? 'trophy' : 'heart'}
                        size={15}
                        color={berry}
                      />
                    </View>
                  </View>
                  <Label title size={19}>
                    {m.displayName}
                  </Label>
                  <View style={{ height: 5, width: '88%', borderRadius: 6, backgroundColor: '#eadff0' }}>
                    <View
                      style={{
                        height: 5,
                        width: `${Math.min(1, count / unlockAt) * 100}%`,
                        borderRadius: 6,
                        backgroundColor: berry,
                      }}
                    />
                  </View>
                  <Label size={12}>
                    {unlocked ? count + ' cleared' : count + ' / ' + unlockAt} · {stats?.timesUsed || 0}{' '}
                    {stats?.timesUsed === 1 ? 'run' : 'runs'}
                  </Label>
                  <Label size={12} color={berry}>
                    {producer ? '★ Gold frame' : (stats?.specialsCreated || 0) + ' / 5 specials'}
                  </Label>
                </View>
              );
            })}
          </View>
        </ScrollView>
      )}
    </Scene>
  );
}

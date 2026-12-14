import { useState } from 'react';
import { Image, View, Pressable, useWindowDimensions, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { chapterOf, chapters, perChapter, stageFor } from '../encore/tour';
import { places } from '../encore/places';
import { useProfile } from '../encore/profile';
import {
  Label,
  IconButton,
  Icon,
  Scene,
  Header,
  Portrait,
  Stars,
  Button,
  row,
  center,
  pale,
  gold,
  berry,
  ink,
  press,
} from '../encore/ui';

export default function MapScreen() {
  const { data } = useProfile();
  const [page, setPage] = useState(chapterOf(data.currentLevel));
  const { height } = useWindowDimensions();
  const { name, accent } = chapters[page];
  const h = Math.max(89, Math.min(126, (height - 298) / 5));
  const offset = [-1, 0, 1, 0, -1];
  const play = (level: number) => router.replace('/play?level=' + level);
  return (
    <Scene placeIndex={page}>
      <Header title="Level map" />
      <View style={[row, { justifyContent: 'space-between', marginVertical: 10 }]}>
        {page > 0 ? (
          <IconButton label="Previous chapter" name="arrow-back" onPress={() => setPage(page - 1)} />
        ) : (
          <View style={{ width: 45 }} />
        )}
        <View>
          <Label size={13} color={berry}>
            CHAPTER 0{page + 1} / 07
          </Label>
          <Label title size={24}>
            {name}
          </Label>
        </View>
        {page < chapters.length - 1 ? (
          <IconButton label="Next chapter" name="arrow-forward" onPress={() => setPage(page + 1)} />
        ) : (
          <View style={{ width: 45 }} />
        )}
      </View>
      <ScrollView key={page} contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}>
        <View style={{ height: h * 5 }}>
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              top: h * 0.16,
              left: '59%',
              width: '36%',
              transform: [{ rotate: '7deg' }],
              backgroundColor: '#fffaf6',
              borderRadius: 11,
              padding: 5,
              boxShadow: '0 3px 8px #885b8433',
            }}
          >
            <View style={{ width: '100%', aspectRatio: 1.6, borderRadius: 7, overflow: 'hidden' }}>
              <Image
                source={places[page].image}
                style={{ position: 'absolute', width: '100%', height: '100%' }}
              />
            </View>
            <Label size={11} style={{ marginVertical: 3 }}>
              {places[page].name}
            </Label>
          </View>
          {offset.map((x, i) => {
            const level = page * perChapter + i + 1,
              stat = data.levelStars[level],
              locked = level > data.currentLevel;
            const current = level === data.currentLevel;
            return (
              <View key={level} style={[center, { height: h }]}>
                {i < 4 &&
                  Array.from({ length: 4 }, (_, j) => (
                    <View
                      key={j}
                      style={{
                        position: 'absolute',
                        width: 6,
                        height: 6,
                        borderRadius: 4,
                        backgroundColor: stat ? gold : '#a78ab5',
                        top: h * (0.63 + j * 0.19),
                        transform: [{ translateX: (x + (offset[i + 1] - x) * (0.21 + 0.19 * j)) * 87 }],
                      }}
                    />
                  ))}
                <Pressable
                  disabled={locked}
                  accessibilityRole="button"
                  accessibilityLabel={'Level ' + level + (locked ? ', locked' : '')}
                  onPress={() => press(() => play(level))}
                  style={[center, { transform: [{ translateX: x * 87 }] }]}
                >
                  <View
                    style={[
                      center,
                      {
                        width: 62,
                        height: 62,
                        borderRadius: 31,
                        backgroundColor: locked ? '#f2eaf8' : current ? gold : '#fffcf9',
                        borderWidth: 3,
                        borderColor: locked ? '#fff9fc' : 'white',
                        boxShadow: current ? '0 0 25px ' + accent : '0 4px 0px #ae88b7',
                      },
                    ]}
                  >
                    {locked ? <Icon name="lock-closed" color={pale} size={16} /> : null}
                    <Label title size={locked ? 16 : 26} color={locked ? pale : ink}>
                      {level}
                    </Label>
                    {!locked && (
                      <View style={{ position: 'absolute', right: -25, top: -6 }}>
                        <Portrait size={33} member={stageFor(level).members[i]} />
                      </View>
                    )}
                  </View>
                  {stat && (
                    <View style={{ marginTop: 4 }}>
                      <Stars count={stat.stars} size={17} />
                    </View>
                  )}
                </Pressable>
              </View>
            );
          })}
        </View>
      </ScrollView>
      <View style={{ padding: 10 }}>
        <Button
          icon="play"
          label={'Play level ' + data.currentLevel}
          onPress={() => play(data.currentLevel)}
        />
      </View>
    </Scene>
  );
}

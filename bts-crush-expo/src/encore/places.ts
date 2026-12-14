import { backdrop } from '../constants/btsAssets';
import type { SaveData } from '../storage/SaveManager';
export const places = [
  { name: 'Wisteria Lake', image: backdrop, level: 0, sky: '#ada3e9', base: '#edc6df' },
  {
    name: 'Petal Hill',
    image: require('../../assets/places/card-0.jpg'),
    level: 1,
    sky: '#ffb3ba',
    base: '#f6c9cd',
  },
  {
    name: 'Rainy Reads',
    image: require('../../assets/places/card-1.jpg'),
    level: 5,
    sky: '#7fb0c0',
    base: '#c5dddf',
  },
  {
    name: 'Sunflower Walk',
    image: require('../../assets/places/card-2.jpg'),
    level: 10,
    sky: '#99c6f7',
    base: '#ffe2ac',
  },
  {
    name: 'Peach Harbour',
    image: require('../../assets/places/card-3.jpg'),
    level: 15,
    sky: '#eda0b2',
    base: '#efb2ba',
  },
  {
    name: 'Moonlit Snow',
    image: require('../../assets/places/card-4.jpg'),
    level: 20,
    sky: '#6866ac',
    base: '#aba6e4',
  },
  {
    name: 'Secret Garden',
    image: require('../../assets/places/card-5.jpg'),
    level: 25,
    sky: '#d5a0d9',
    base: '#ffd8c6',
  },
  {
    name: 'After the Show',
    image: require('../../assets/bg.png'),
    level: 30,
    sky: '#201347',
    base: '#402969',
  },
];
export function available(data: SaveData, index: number) {
  const place = places[index];
  return !!place && (!place.level || !!data.levelStars[place.level]?.completed);
}
export function homeIndex(data: SaveData) {
  const index = data.settings.homeScene ?? 0;
  return available(data, index) ? index : 0;
}

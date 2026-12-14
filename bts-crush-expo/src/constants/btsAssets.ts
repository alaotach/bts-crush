export type BTSMember = 'rm' | 'jin' | 'suga' | 'jhope' | 'jimin' | 'v' | 'jungkook';

export interface BTSMemberAsset {
  id: BTSMember;
  displayName: string;
  themeColor: string;
  image: any;
}

export const BTS_MEMBERS: Record<BTSMember, BTSMemberAsset> = {
  rm: {
    id: 'rm',
    displayName: 'RM',
    themeColor: '#3498db',
    image: require('../../assets/members/rm.png'),
  },
  jin: {
    id: 'jin',
    displayName: 'Jin',
    themeColor: '#ff9ff3',
    image: require('../../assets/members/jin.png'),
  },
  suga: {
    id: 'suga',
    displayName: 'SUGA',
    themeColor: '#9b59b6',
    image: require('../../assets/members/suga.png'),
  },
  jhope: {
    id: 'jhope',
    displayName: 'j-hope',
    themeColor: '#f1c40f',
    image: require('../../assets/members/jhope.png'),
  },
  jimin: {
    id: 'jimin',
    displayName: 'Jimin',
    themeColor: '#ffb8b8',
    image: require('../../assets/members/jimin.png'),
  },
  v: {
    id: 'v',
    displayName: 'V',
    themeColor: '#1abc9c',
    image: require('../../assets/members/v.png'),
  },
  jungkook: {
    id: 'jungkook',
    displayName: 'Jung Kook',
    themeColor: '#2980b9',
    image: require('../../assets/members/jungkook.png'),
  },
};

export const ALL_MEMBERS = Object.values(BTS_MEMBERS);

// Crops are normalized against the original, transparent Unity exports.
// [source width, source height, portrait left, portrait top, diameter]
const crops: Record<BTSMember, number[]> = {
  rm: [455, 549, 63, 112, 329],
  jin: [408, 612, 26, 143, 355],
  suga: [427, 585, 44, 91, 369],
  jhope: [377, 661, 8, 153, 359],
  jimin: [408, 612, 39, 118, 345],
  v: [469, 532, 52, 87, 366],
  jungkook: [377, 661, 3, 147, 371],
};
const frames = ['#6ac6ff', '#ff8bc5', '#c49aff', '#ffda56', '#ff936c', '#46efc5', '#657fff'];
export const cast = ALL_MEMBERS.map((asset, i) => ({
  ...asset,
  crop: crops[asset.id],
  frame: frames[i],
}));
export const backdrop = require('../../assets/places/lake.jpg');
export const motion = { idle: 3300, swap: 145, pop: 240, fall: 245 };
export const voices: Partial<Record<BTSMember, number>> = {};
export const tracks = {
  menu: require('../../assets/audio/menu.mp3'),
  game: require('../../assets/audio/game.mp3'),
  finale: require('../../assets/audio/finale.mp3'),
  victory: require('../../assets/audio/victory.mp3'),
  defeat: require('../../assets/audio/defeat.mp3'),
};
export const sounds = {
  tap: require('../../assets/audio/tap.mp3'),
  swap: require('../../assets/audio/swap.mp3'),
  miss: require('../../assets/audio/miss.mp3'),
  match: require('../../assets/audio/match.mp3'),
  create: require('../../assets/audio/create.mp3'),
  activate: require('../../assets/audio/activate.mp3'),
  combo: require('../../assets/audio/combo.mp3'),
  fall: require('../../assets/audio/fall.mp3'),
  goal: require('../../assets/audio/goal.mp3'),
  win: require('../../assets/audio/win.mp3'),
  loss: require('../../assets/audio/loss.mp3'),
};

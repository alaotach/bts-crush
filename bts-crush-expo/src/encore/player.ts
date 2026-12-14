import { createAudioPlayer } from 'expo-audio';
export const playerFor = (source: number) => createAudioPlayer(source);

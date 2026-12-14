import { playerFor } from './player';
import { Platform } from 'react-native';
import { sounds, tracks, voices, cast } from '../constants/btsAssets';
import type { GameSettings } from '../storage/SaveManager';
type AudioPlayer = ReturnType<typeof playerFor>;

type Track = keyof typeof tracks;
export class MusicManager {
  private song?: AudioPlayer;
  private name: Track = 'menu';
  private ready = Platform.OS !== 'web';
  private effects = new Map<number, AudioPlayer>();
  private music = 0;
  private sound = 0;
  private voice = 0;
  private background = false;

  configure(s: GameSettings) {
    this.music = s.musicEnabled ? s.musicVolume * 0.55 : 0;
    this.sound = s.sfxEnabled ? s.sfxVolume : 0;
    this.voice = s.voiceVolume;
    this.track(this.name);
  }
  track(name: Track) {
    if (name !== this.name) {
      this.song?.pause();
      this.song?.remove();
      this.song = undefined;
      this.name = name;
    }
    if (!this.ready || !this.music || this.background) {
      this.song?.pause();
      return;
    }
    if (!this.song) {
      this.song = playerFor(tracks[name]);
      this.song.loop = name !== 'victory' && name !== 'defeat';
    }
    this.song.volume = this.music;
    if (!this.song.playing) this.song.play();
  }
  private play(source: number, volume: number) {
    if (!this.ready || !volume || this.background) return;
    let player = this.effects.get(source);
    if (!player) {
      player = playerFor(source);
      this.effects.set(source, player);
    } else void player.seekTo(0).catch(() => {});
    player.volume = volume;
    player.play();
  }
  cue(key: keyof typeof sounds) {
    if (!this.ready) {
      this.ready = true;
      this.track(this.name);
    }
    const gain =
      key === 'tap' || key === 'swap' || key === 'miss'
        ? 0.4
        : key === 'combo' || key === 'fall'
          ? 0.45
          : 0.72;
    this.play(sounds[key], this.sound * gain);
  }
  reaction(member: number) {
    const clip = voices[cast[member].id];
    if (clip !== undefined) this.play(clip, this.voice);
  }
  suspend(background: boolean) {
    this.background = background;
    if (background) this.effects.forEach((p) => p.pause());
    this.track(this.name);
  }
  dispose() {
    this.song?.remove();
    this.song = undefined;
    this.effects.forEach((p) => p.remove());
    this.effects.clear();
  }
}
export const music = new MusicManager();

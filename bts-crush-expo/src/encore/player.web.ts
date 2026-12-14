import { Asset } from 'expo-asset';

// A route transition can pause an HTML audio element before play() has resolved.
// Handle that promise here so an interrupted track never becomes an unhandled error.
export function playerFor(source: number) {
  const media = new Audio(Asset.fromModule(source).uri);
  return {
    set volume(value: number) {
      media.volume = value;
    },
    set loop(value: boolean) {
      media.loop = value;
    },
    get playing() {
      return !media.paused;
    },
    play() {
      void media.play().catch((error: DOMException) => {
        if (error.name !== 'AbortError' && error.name !== 'NotAllowedError')
          console.warn('Audio failed', error);
      });
    },
    pause() {
      media.pause();
    },
    async seekTo(seconds: number) {
      media.currentTime = seconds;
    },
    remove() {
      media.pause();
      media.removeAttribute('src');
      media.load();
    },
  };
}

import React, { createContext, useContext, useState, useEffect } from 'react';
import { AppState } from 'react-native';
import { SaveManager, type SaveData, type GameSettings } from '../storage/SaveManager';
import { cast } from '../constants/btsAssets';
import { HapticManager } from '../haptics/HapticManager';
import { music } from './MusicManager';
import { lastLevel } from './tour';
import { rating, type Run, type Stage } from './engine';

export const haptic = HapticManager.getInstance();
const storage = SaveManager.getInstance();
type Profile = {
  data: SaveData;
  settings: (change: Partial<GameSettings>) => void;
  finish: (stage: Stage, run: Run) => void;
};
const Context = createContext<Profile | null>(null);
export const useProfile = () => useContext(Context)!;
export const unlockAt = 12;
export const starTotal = (data: SaveData) =>
  Object.values(data.levelStars).reduce((s, v) => s + v.stars, 0);
function configure(settings: GameSettings) {
  haptic.setEnabled(settings.hapticsEnabled);
  music.configure(settings);
}
export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<SaveData>();
  useEffect(() => {
    let live = true;
    storage.load().then((saved) => {
      if (!live) return;
      saved.currentLevel = Math.min(lastLevel, Math.max(1, saved.currentLevel));
      configure(saved.settings);
      setData({ ...saved });
    });
    const subscription = AppState.addEventListener('change', (s) => music.suspend(s !== 'active'));
    return () => {
      live = false;
      subscription.remove();
      music.dispose();
    };
  }, []);
  if (!data) return null;
  function settings(change: Partial<GameSettings>) {
    void storage.updateSettings(change);
    configure(storage.getSettings());
    setData({ ...storage.getData() });
  }
  function finish(stage: Stage, run: Run) {
    const saved = storage.getData(),
      stats = saved.stats;
    const stars = rating(stage, run);
    stats.gamesPlayed++;
    stats.totalMatches += run.groups;
    stats.totalCombos += run.combos;
    stats.specialCombos += run.pairs;
    stats.highestCombo = Math.max(stats.highestCombo, run.bestChain);
    stats.highestScore = Math.max(stats.highestScore, run.score);
    for (const i of stage.members) {
      const id = cast[i].id;
      const stat = (stats.memberUsage[id] ??= { matchCount: 0, timesUsed: 0, specialsCreated: 0 });
      stat.matchCount += run.counts[i] || 0;
      stat.timesUsed += Number(!!run.counts[i]);
      stat.specialsCreated += run.creations[i] || 0;
      stats.specialsCreated += run.creations[i] || 0;
      if (stat.specialsCreated >= 5)
        saved.achievements[id + '_producer'] ??= { unlocked: true, unlockedAt: Date.now() };
    }
    if (stars) {
      const prev = saved.levelStars[stage.level];
      if (!prev?.completed) stats.levelsCompleted++;
      saved.levelStars[stage.level] = {
        completed: true,
        stars: Math.max(prev?.stars || 0, stars),
        highScore: Math.max(prev?.highScore || 0, run.score),
      };
      const next = Math.min(lastLevel, stage.level + 1);
      if (!saved.unlockedLevels.includes(next)) saved.unlockedLevels.push(next);
      saved.currentLevel = Math.max(saved.currentLevel, next);
    }
    void storage.save();
    setData({ ...saved });
  }
  return <Context.Provider value={{ data, settings, finish }}>{children}</Context.Provider>;
}

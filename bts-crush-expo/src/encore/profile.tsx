import React, { createContext, useContext, useState, useEffect } from 'react';
import { AppState, View, Text } from 'react-native';
import { SaveManager, type Checkpoint, type SaveData, type GameSettings } from '../storage/SaveManager';
import { cast } from '../constants/btsAssets';
import { HapticManager } from '../haptics/HapticManager';
import { music } from './MusicManager';
import { lastLevel, freeStage, stageFor } from './tour';
import { canResume, rating, type Run, type Stage } from './engine';

export const haptic = HapticManager.getInstance();
const storage = SaveManager.getInstance();
type Profile = {
  data: SaveData;
  settings: (change: Partial<GameSettings>) => void;
  checkpoint: (level: number, board?: Checkpoint) => void;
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
  const [saveError, setSaveError] = useState(false);
  const [data, setData] = useState<SaveData>();
  useEffect(() => {
    let live = true;
    storage.onError = () => {
      if (live) setSaveError(true);
    };
    storage.load().then((saved) => {
      if (!live) return;
      saved.currentLevel = Math.min(lastLevel, Math.max(1, saved.currentLevel));
      const boards: Record<number, Checkpoint> = {};
      for (const [key, snap] of Object.entries(saved.boards ?? {})) {
        const level = Number(key);
        if (!Number.isInteger(level) || level < 0 || level > saved.currentLevel) continue;
        const stage = level === 0 ? freeStage : stageFor(level);
        if (!canResume(stage, snap?.run)) continue;
        const previous = !snap.usedUndo && canResume(stage, snap.previous) ? snap.previous : undefined;
        boards[level] = { ...snap, previous };
      }
      saved.boards = boards;
      if (!saved.lastBoard || !boards[saved.lastBoard]) delete saved.lastBoard;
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
  function checkpoint(level: number, board?: Checkpoint) {
    const saved = storage.getData();
    const boards = (saved.boards ??= {});
    if (board) {
      boards[level] = board;
      if (level) saved.lastBoard = level;
    } else {
      delete boards[level];
      if (saved.lastBoard === level) delete saved.lastBoard;
    }
    void storage.save();
    setData({ ...saved });
  }
  function finish(stage: Stage, run: Run) {
    const saved = storage.getData(),
      stats = saved.stats;
    if (stage.endless) return;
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
    checkpoint(stage.level);
  }
  return (
    <Context.Provider value={{ data, settings, finish, checkpoint }}>
      {children}
      {saveError && (
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            bottom: 4,
            alignSelf: 'center',
            backgroundColor: '#562648',
            padding: 6,
            borderRadius: 12,
          }}
        >
          <Text style={{ color: 'white' }}>Local save unavailable. Progress may be lost.</Text>
        </View>
      )}
    </Context.Provider>
  );
}

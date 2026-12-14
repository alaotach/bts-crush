import type { Run } from '../encore/engine';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * SaveManager — persistent game data using AsyncStorage.
 *
 * Handles saving/loading of all progression, settings, stats,
 * and collection data.
 */

export interface GameSettings {
  homeScene?: number;
  musicEnabled: boolean;
  musicVolume: number;
  sfxEnabled: boolean;
  sfxVolume: number;
  voiceVolume: number;
  hapticsEnabled: boolean;
  reducedMotion: boolean;
  notificationsEnabled: boolean;
}

export interface LevelStars {
  [levelId: number]: {
    stars: number;
    highScore: number;
    completed: boolean;
  };
}

export interface MemberStats {
  matchCount: number;
  specialsCreated: number;
  timesUsed: number;
}

export interface GameStats {
  gamesPlayed: number;
  levelsCompleted: number;
  totalMatches: number;
  totalCombos: number;
  highestCombo: number;
  highestScore: number;
  specialsCreated: number;
  specialCombos: number;
  memberUsage: Record<string, MemberStats>;
}

export interface AchievementData {
  [achievementId: string]: {
    unlocked: boolean;
    unlockedAt?: number;
    progress?: number;
  };
}

export type Checkpoint = { run: Run; previous?: Run; usedUndo: boolean };
export interface SaveData {
  boards?: Record<number, Checkpoint>;
  lastBoard?: number;
  currentLevel: number;
  unlockedLevels: number[];
  levelStars: LevelStars;
  settings: GameSettings;
  stats: GameStats;
  achievements: AchievementData;
  lastDailyChallenge?: string; // ISO date
  dailyChallengeScore?: number;
  // Daily login bonus tracking
  lastLoginDate?: string; // ISO date
  loginStreak?: number;
  loginBonusClaimedToday?: boolean;
}

const SAVE_KEY = '@bts_crush_save';

const DEFAULT_SETTINGS: GameSettings = {
  musicEnabled: true,
  musicVolume: 0.45,
  sfxEnabled: true,
  sfxVolume: 0.6,
  voiceVolume: 0.6,
  hapticsEnabled: true,
  reducedMotion: false,
  notificationsEnabled: true,
};

const DEFAULT_STATS: GameStats = {
  gamesPlayed: 0,
  levelsCompleted: 0,
  totalMatches: 0,
  totalCombos: 0,
  highestCombo: 0,
  highestScore: 0,
  specialsCreated: 0,
  specialCombos: 0,
  memberUsage: {},
};

function getDefaultSave(): SaveData {
  return {
    currentLevel: 1,
    unlockedLevels: [1],
    levelStars: {},
    settings: { ...DEFAULT_SETTINGS },
    stats: { ...DEFAULT_STATS, memberUsage: {} },
    achievements: {},
    // Daily login bonus tracking - initializing to undefined so we can detect first login
    lastLoginDate: undefined,
    loginStreak: undefined,
    loginBonusClaimedToday: undefined,
  };
}

export class SaveManager {
  private static instance: SaveManager;
  private data: SaveData;
  private loaded: boolean = false;
  private writes = Promise.resolve();
  private blocked = false;
  onError?: () => void;

  private constructor() {
    this.data = getDefaultSave();
  }

  static getInstance(): SaveManager {
    if (!SaveManager.instance) {
      SaveManager.instance = new SaveManager();
    }
    return SaveManager.instance;
  }

  async load(): Promise<SaveData> {
    try {
      const raw = await AsyncStorage.getItem(SAVE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SaveData>;
        this.data = {
          ...getDefaultSave(),
          ...parsed,
          settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) },
          stats: {
            ...DEFAULT_STATS,
            ...(parsed.stats || {}),
            memberUsage: parsed.stats?.memberUsage || {},
          },
          levelStars: parsed.levelStars || {},
          achievements: parsed.achievements || {},
          unlockedLevels: Array.isArray(parsed.unlockedLevels) ? parsed.unlockedLevels : [1],
          boards: parsed.boards && typeof parsed.boards === 'object' ? parsed.boards : {},
          currentLevel: Number.isInteger(parsed.currentLevel) ? parsed.currentLevel! : 1,
        };
      }
    } catch {
      // Never overwrite a save we failed to read.
      this.blocked = true;
      this.onError?.();
      this.data = getDefaultSave();
    }
    this.loaded = true;
    return this.data;
  }

  save(): Promise<void> {
    if (this.blocked) return Promise.resolve();
    const snapshot = JSON.stringify(this.data);
    this.writes = this.writes
      .then(() => AsyncStorage.setItem(SAVE_KEY, snapshot))
      .catch(() => {
        this.onError?.();
      });
    return this.writes;
  }

  getData(): SaveData {
    return this.data;
  }

  getSettings(): GameSettings {
    return this.data.settings;
  }

  async updateSettings(settings: Partial<GameSettings>): Promise<void> {
    this.data.settings = { ...this.data.settings, ...settings };
    await this.save();
  }

  async completeLevel(levelId: number, score: number, stars: number): Promise<void> {
    const existing = this.data.levelStars[levelId];
    this.data.levelStars[levelId] = {
      stars: Math.max(existing?.stars || 0, stars),
      highScore: Math.max(existing?.highScore || 0, score),
      completed: true,
    };

    // Unlock next level
    const nextLevel = levelId + 1;
    if (!this.data.unlockedLevels.includes(nextLevel)) {
      this.data.unlockedLevels.push(nextLevel);
    }

    this.data.currentLevel = Math.max(this.data.currentLevel, nextLevel);
    this.data.stats.levelsCompleted++;
    this.data.stats.highestScore = Math.max(this.data.stats.highestScore, score);
    this.data.stats.gamesPlayed++;

    await this.save();
  }

  async updateStats(update: Partial<GameStats>): Promise<void> {
    this.data.stats = { ...this.data.stats, ...update };
    await this.save();
  }

  async unlockAchievement(id: string): Promise<void> {
    if (!this.data.achievements[id]?.unlocked) {
      this.data.achievements[id] = {
        unlocked: true,
        unlockedAt: Date.now(),
      };
      await this.save();
    }
  }

  /**
   * Check if the player has logged in today
   * @returns true if last login was today, false otherwise
   */
  async hasLoggedInToday(): Promise<boolean> {
    if (!this.data.lastLoginDate) {
      return false;
    }

    const today = new Date().toISOString().split('T')[0];
    const lastLogin = new Date(this.data.lastLoginDate).toISOString().split('T')[0];

    return today === lastLogin;
  }

  /**
   * Update login streak and handle login bonus
   * @returns login bonus reward (coins) if available, 0 otherwise
   */
  async updateLoginStreak(): Promise<number> {
    const today = new Date().toISOString().split('T')[0];

    if (!this.data.lastLoginDate) {
      // First login ever
      this.data.lastLoginDate = new Date().toISOString();
      this.data.loginStreak = 1;
      this.data.loginBonusClaimedToday = false;
    } else {
      const lastLogin = new Date(this.data.lastLoginDate).toISOString().split('T')[0];
      const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0];

      if (lastLogin === today) {
        // Already logged in today
        if (!this.data.loginBonusClaimedToday) {
          // Bonus available to claim
          this.data.loginBonusClaimedToday = true;
          await this.save();
          return this.calculateLoginBonus(this.data.loginStreak || 0);
        }
        return 0; // Already claimed bonus today
      } else if (lastLogin === yesterday) {
        // Consecutive day
        this.data.loginStreak = (this.data.loginStreak || 0) + 1;
      } else {
        // Streak broken
        this.data.loginStreak = 1;
      }

      this.data.lastLoginDate = new Date().toISOString();
      this.data.loginBonusClaimedToday = false;
    }

    await this.save();
    return 0; // Will be able to claim bonus after update
  }

  /**
   * Claim the login bonus for today
   * @returns bonus coins awarded
   */
  async claimLoginBonus(): Promise<number> {
    if ((await this.hasLoggedInToday()) && !(this.data.loginBonusClaimedToday || false)) {
      this.data.loginBonusClaimedToday = true;
      await this.save();
      return this.calculateLoginBonus(this.data.loginStreak || 0);
    }
    return 0;
  }

  /**
   * Calculate login bonus based on streak
   * @param streak login streak count
   * @returns bonus coins
   */
  private calculateLoginBonus(streak: number): number {
    // Base bonus increases with streak, capped at 7 days (weekly bonus)
    const cappedStreak = Math.min(streak, 7);
    // Login bonus: 50 + (streak-1)*10, max 110 for 7-day streak
    return 50 + (cappedStreak - 1) * 10;
  }

  async resetAll(): Promise<void> {
    this.data = getDefaultSave();
    await this.writes;
    this.blocked = false;
    await AsyncStorage.removeItem(SAVE_KEY);
  }

  isLoaded(): boolean {
    return this.loaded;
  }
}

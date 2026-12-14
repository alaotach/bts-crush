import * as Haptics from 'expo-haptics';

/**
 * HapticManager — centralized haptic feedback system.
 *
 * All haptic calls go through here so they can be globally
 * toggled via settings without changing game code.
 */

type HapticType =
  | 'lightTap'
  | 'mediumTap'
  | 'heavyImpact'
  | 'tileSelect'
  | 'tileSwap'
  | 'invalidSwap'
  | 'match'
  | 'specialCreate'
  | 'specialActivate'
  | 'combo'
  | 'cascade'
  | 'victory'
  | 'failure'
  | 'menuTap';

export class HapticManager {
  private static instance: HapticManager;
  private enabled: boolean = true;

  private constructor() {}

  static getInstance(): HapticManager {
    if (!HapticManager.instance) {
      HapticManager.instance = new HapticManager();
    }
    return HapticManager.instance;
  }

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  trigger(type: HapticType): void {
    if (!this.enabled) return;

    // Keep even long cascades quiet. Unsupported haptics must never stop a turn.
    const feedback =
      type === 'victory' || type === 'specialCreate'
        ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
        : Haptics.impactAsync(
            type === 'specialActivate' || type === 'heavyImpact'
              ? Haptics.ImpactFeedbackStyle.Medium
              : Haptics.ImpactFeedbackStyle.Light,
          );
    void feedback.catch(() => {});
  }
}

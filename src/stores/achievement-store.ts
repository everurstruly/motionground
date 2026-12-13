import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Achievement {
  id: string;
  title: string;
  description: string;
  emoji: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  category: 'reviews' | 'points' | 'levels' | 'special';
}

interface AchievementProgress {
  [achievementId: string]: number;
}

interface AchievementStore {
  unlockedAchievements: string[];
  progress: AchievementProgress;
  
  // Actions
  unlockAchievement: (achievementId: string) => void;
  updateProgress: (achievementId: string, progress: number) => void;
  isUnlocked: (achievementId: string) => boolean;
  getUnlockedCount: () => number;
  
  // Reset for testing
  reset: () => void;
}

export const useAchievementStore = create<AchievementStore>()(
  persist(
    (set, get) => ({
      unlockedAchievements: [],
      progress: {},
      
      unlockAchievement: (achievementId: string) => {
        const { unlockedAchievements } = get();
        if (!unlockedAchievements.includes(achievementId)) {
          set(state => ({
            unlockedAchievements: [...state.unlockedAchievements, achievementId]
          }));
        }
      },
      
      updateProgress: (achievementId: string, progress: number) => {
        set(state => ({
          progress: {
            ...state.progress,
            [achievementId]: progress
          }
        }));
      },
      
      isUnlocked: (achievementId: string) => {
        return get().unlockedAchievements.includes(achievementId);
      },
      
      getUnlockedCount: () => {
        return get().unlockedAchievements.length;
      },
      
      reset: () => {
        set({ unlockedAchievements: [], progress: {} });
      },
    }),
    {
      name: 'achievement-storage',
    }
  )
);
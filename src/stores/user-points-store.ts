import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface UserLevel {
  key: string;
  label: string;
  minPoints: number;
  maxPoints: number;
}

export const USER_LEVELS: UserLevel[] = [
  { key: 'newcomer', label: 'Newcomer', minPoints: 0, maxPoints: 50 },
  { key: 'contributor', label: 'Contributor', minPoints: 51, maxPoints: 200 },
  { key: 'local_expert', label: 'Local Expert', minPoints: 201, maxPoints: 499 },
  { key: 'trusted_reviewer', label: 'Trusted Reviewer', minPoints: 500, maxPoints: Infinity },
];

interface UserPointsStore {
  totalPoints: number;
  reviewCount: number;
  
  // Actions
  addReview: (points: number) => void;
  getCurrentLevel: () => UserLevel;
  getProgressToNext: () => { current: number; needed: number; percentage: number } | null;
  
  // Reset for testing
  reset: () => void;
}

export const useUserPointsStore = create<UserPointsStore>()(
  persist(
    (set, get) => ({
      totalPoints: 0,
      reviewCount: 0,
      
      addReview: (points: number) => {
        set(state => ({
          totalPoints: state.totalPoints + points,
          reviewCount: state.reviewCount + 1,
        }));
      },
      
      getCurrentLevel: () => {
        const { totalPoints } = get();
        return USER_LEVELS.find(level => 
          totalPoints >= level.minPoints && totalPoints <= level.maxPoints
        ) || USER_LEVELS[0];
      },
      
      getProgressToNext: () => {
        const { totalPoints } = get();
        const currentLevel = get().getCurrentLevel();
        
        // Already at max level
        if (currentLevel.maxPoints === Infinity) return null;
        
        const nextLevel = USER_LEVELS.find(level => level.minPoints > currentLevel.maxPoints);
        if (!nextLevel) return null;
        
        const current = totalPoints - currentLevel.minPoints;
        const needed = nextLevel.minPoints - totalPoints;
        const total = nextLevel.minPoints - currentLevel.minPoints;
        const percentage = (current / total) * 100;
        
        return { current, needed, percentage };
      },
      
      reset: () => {
        set({ totalPoints: 0, reviewCount: 0 });
      },
    }),
    {
      name: 'user-points-storage',
    }
  )
);
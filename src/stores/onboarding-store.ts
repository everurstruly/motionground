import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface OnboardingState {
  hasOnboarded: boolean;
  selectedCampusId: string | null;
  setOnboarded: () => void;
  setSelectedCampus: (campusId: string | null) => void;
  reset: () => void;
}

export const useOnboardingStore = create<OnboardingState>()(
  persist(
    (set) => ({
      hasOnboarded: false,
      selectedCampusId: null,
      setOnboarded: () => set({ hasOnboarded: true }),
      setSelectedCampus: (campusId) => set({ selectedCampusId: campusId }),
      reset: () => set({ hasOnboarded: false, selectedCampusId: null }),
    }),
    { name: 'motiongrounds-onboarding' }
  )
);

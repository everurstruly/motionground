import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type VehicleNamingMode = 'local' | 'standard';

interface PreferencesState {
  vehicleNaming: VehicleNamingMode;
  setVehicleNaming: (mode: VehicleNamingMode) => void;
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      vehicleNaming: 'local',
      setVehicleNaming: (mode) => set({ vehicleNaming: mode }),
    }),
    {
      name: 'motiongrounds-preferences',
    }
  )
);

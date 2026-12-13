import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface HubState {
  selectedHubId: string | null;
  destinationHubId: string | null;
  setSelectedHub: (hubId: string | null) => void;
  setDestinationHub: (hubId: string | null) => void;
  swapRoute: () => void;
}

export const useHubStore = create<HubState>()(
  persist(
    (set) => ({
      selectedHubId: 'h1', // Default to South Gate
      destinationHubId: null,
      setSelectedHub: (hubId) =>
        set((state) => ({
          selectedHubId: hubId,
          destinationHubId: hubId && state.destinationHubId === hubId ? null : state.destinationHubId,
        })),
      setDestinationHub: (hubId) =>
        set((state) => ({
          destinationHubId: hubId,
          selectedHubId: hubId && state.selectedHubId === hubId ? null : state.selectedHubId,
        })),
      swapRoute: () =>
        set((state) => ({
          selectedHubId: state.destinationHubId,
          destinationHubId: state.selectedHubId,
        })),
    }),
    {
      name: 'motiongrounds-hub',
    }
  )
);

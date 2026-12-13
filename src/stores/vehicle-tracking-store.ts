import { create } from 'zustand';

export interface VehiclePosition {
  id: string;
  lat: number;
  lng: number;
  heading: number;
  speed: number;
  passengers: { id: string; name: string }[];
  destination: string;
  updatedAt: string;
}

interface SharingState {
  vehicleId: string | null;
  watchId: number | null;
}

interface VehicleTrackingStore {
  vehicles: VehiclePosition[];
  sharing: SharingState;
  setVehicles: (vehicles: VehiclePosition[]) => void;
  updateVehicle: (id: string, update: Partial<VehiclePosition>) => void;
  startSharing: (vehicleId: string) => void;
  stopSharing: () => void;
}

export const useVehicleTrackingStore = create<VehicleTrackingStore>((set, get) => ({
  vehicles: [],
  sharing: { vehicleId: null, watchId: null },

  setVehicles: (vehicles) => set({ vehicles }),

  updateVehicle: (id, update) =>
    set((state) => ({
      vehicles: state.vehicles.map((v) =>
        v.id === id ? { ...v, ...update, updatedAt: new Date().toISOString() } : v
      ),
    })),

  startSharing: (vehicleId) => {
    const { sharing } = get();
    if (sharing.watchId !== null) {
      navigator.geolocation.clearWatch(sharing.watchId);
    }

    if (!navigator.geolocation) {
      console.warn('Geolocation not supported');
      return;
    }

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        get().updateVehicle(vehicleId, {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          heading: position.coords.heading ?? 0,
          speed: (position.coords.speed ?? 0) * 3.6, // m/s to km/h
        });
      },
      (error) => console.warn('Geolocation error:', error),
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 15000 }
    );

    set({ sharing: { vehicleId, watchId } });
  },

  stopSharing: () => {
    const { sharing } = get();
    if (sharing.watchId !== null) {
      navigator.geolocation.clearWatch(sharing.watchId);
    }
    set({ sharing: { vehicleId: null, watchId: null } });
  },
}));

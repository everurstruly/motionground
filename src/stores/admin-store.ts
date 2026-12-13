import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { spots as mockSpots, hubs as mockHubs, queues as mockQueues } from '@/lib/mock-data';
import type { Spot, Hub, RideQueue } from '@/lib/mock-data';

interface AdminState {
  spots: Spot[];
  hubs: Hub[];
  queues: RideQueue[];
  addSpot: (spot: Omit<Spot, 'id' | 'rating' | 'review_count' | 'menu_images' | 'hours'>) => void;
  updateSpot: (id: string, data: Partial<Spot>) => void;
  deleteSpot: (id: string) => void;
  addHub: (hub: Omit<Hub, 'id' | 'active_queues'>) => void;
  updateHub: (id: string, data: Partial<Hub>) => void;
  deleteHub: (id: string) => void;
  cancelQueue: (id: string) => void;
  updateQueueStatus: (id: string, status: RideQueue['status']) => void;
}

export const useAdminStore = create<AdminState>()(
  persist(
    (set) => ({
      spots: mockSpots,
      hubs: mockHubs,
      queues: mockQueues,

      addSpot: (spot) =>
        set((state) => ({
          spots: [
            ...state.spots,
            {
              ...spot,
              id: `s-${Date.now()}`,
              rating: 0,
              review_count: 0,
              menu_images: [],
              hours: {
                monday: { open: '08:00', close: '20:00' },
                tuesday: { open: '08:00', close: '20:00' },
                wednesday: { open: '08:00', close: '20:00' },
                thursday: { open: '08:00', close: '20:00' },
                friday: { open: '08:00', close: '20:00' },
              },
            },
          ],
        })),

      updateSpot: (id, data) =>
        set((state) => ({
          spots: state.spots.map((s) => (s.id === id ? { ...s, ...data } : s)),
        })),

      deleteSpot: (id) =>
        set((state) => ({ spots: state.spots.filter((s) => s.id !== id) })),

      addHub: (hub) =>
        set((state) => ({
          hubs: [
            ...state.hubs,
            { ...hub, id: `h-${Date.now()}`, active_queues: 0 },
          ],
        })),

      updateHub: (id, data) =>
        set((state) => ({
          hubs: state.hubs.map((h) => (h.id === id ? { ...h, ...data } : h)),
        })),

      deleteHub: (id) =>
        set((state) => ({ hubs: state.hubs.filter((h) => h.id !== id) })),

      cancelQueue: (id) =>
        set((state) => ({
          queues: state.queues.map((q) =>
            q.id === id ? { ...q, status: 'CANCELLED' as const } : q
          ),
        })),

      updateQueueStatus: (id, status) =>
        set((state) => ({
          queues: state.queues.map((q) =>
            q.id === id ? { ...q, status } : q
          ),
        })),
    }),
    { name: 'admin-store' }
  )
);

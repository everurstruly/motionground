import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type NotificationType = 'ride_status' | 'achievement' | 'review_reaction';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  emoji: string;
  timestamp: string;
  read: boolean;
  targetUrl?: string;
}

interface NotificationStore {
  notifications: Notification[];
  addNotification: (n: Omit<Notification, 'id' | 'read' | 'timestamp'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clearAll: () => void;
  getUnreadCount: () => number;
}

const SEED_NOTIFICATIONS: Notification[] = [
  {
    id: 'seed-1',
    type: 'ride_status',
    title: 'Ride departed!',
    message: 'Your ride to Eastside Hub just left. Have a safe trip!',
    emoji: '🚗',
    timestamp: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
    read: false,
    targetUrl: '/rides',
  },
  {
    id: 'seed-2',
    type: 'achievement',
    title: 'Achievement unlocked',
    message: 'You earned "First Review" — keep exploring!',
    emoji: '🏆',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    read: false,
    targetUrl: '/profile',
  },
  {
    id: 'seed-3',
    type: 'review_reaction',
    title: 'Someone liked your review',
    message: 'Your review of Taco Stand got a 👍 reaction.',
    emoji: '💬',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    read: true,
    targetUrl: '/places',
  },
  {
    id: 'seed-4',
    type: 'ride_status',
    title: 'Ride cancelled',
    message: 'The ride to Downtown Hub was cancelled by the driver.',
    emoji: '❌',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    read: true,
    targetUrl: '/rides',
  },
];

export const useNotificationStore = create<NotificationStore>()(
  persist(
    (set, get) => ({
      notifications: SEED_NOTIFICATIONS,
      addNotification: (n) =>
        set((s) => ({
          notifications: [
            {
              ...n,
              id: crypto.randomUUID(),
              read: false,
              timestamp: new Date().toISOString(),
            },
            ...s.notifications,
          ],
        })),
      markAsRead: (id) =>
        set((s) => ({
          notifications: s.notifications.map((n) =>
            n.id === id ? { ...n, read: true } : n
          ),
        })),
      markAllAsRead: () =>
        set((s) => ({
          notifications: s.notifications.map((n) => ({ ...n, read: true })),
        })),
      clearAll: () => set({ notifications: [] }),
      getUnreadCount: () => get().notifications.filter((n) => !n.read).length,
    }),
    { name: 'notification-store' }
  )
);

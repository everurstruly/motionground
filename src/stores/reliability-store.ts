import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { formatDistanceToNow } from 'date-fns';

export interface UserReliability {
  userId: string;
  reliabilityScore: number;
  noShowCount: number;
  bannedUntil: string | null;
  totalRides: number;
  confirmedArrivals: number;
  lastActiveAt: string | null;
  estimatedArrivalMinutes: number | null;
}

interface ReliabilityState {
  users: Record<string, UserReliability>;
  currentUserId: string;

  initUser: (userId: string) => void;
  recordNoShow: (userId: string) => void;
  recordConfirmedArrival: (userId: string) => void;
  isUserBanned: (userId: string) => boolean;
  getBanTimeRemaining: (userId: string) => number | null;
  getUserReliability: (userId: string) => UserReliability | null;
  getEstimatedArrival: (userId: string) => string | null;
  getTimeAway: (userId: string) => string | null;
  getAverageReliability: (userIds: string[]) => number;
}

const BAN_THRESHOLDS = [
  { noShows: 2, banMinutes: 30 },
  { noShows: 4, banMinutes: 120 },
  { noShows: 6, banMinutes: 1440 },
  { noShows: 8, banMinutes: 10080 },
];

const calculateReliabilityScore = (confirmedArrivals: number, totalRides: number): number => {
  if (totalRides === 0) return 5.0;
  const rate = confirmedArrivals / totalRides;
  return Math.round(rate * 5 * 10) / 10;
};

const calculateBanDuration = (noShowCount: number): number | null => {
  for (let i = BAN_THRESHOLDS.length - 1; i >= 0; i--) {
    if (noShowCount >= BAN_THRESHOLDS[i].noShows) return BAN_THRESHOLDS[i].banMinutes;
  }
  return null;
};

const defaultUser = (userId: string): UserReliability => ({
  userId,
  reliabilityScore: 5.0,
  noShowCount: 0,
  bannedUntil: null,
  totalRides: 0,
  confirmedArrivals: 0,
  lastActiveAt: null,
  estimatedArrivalMinutes: null,
});

// Seed mock reliability data for existing users
const MOCK_RELIABILITY: Record<string, Partial<UserReliability>> = {
  'u1': { reliabilityScore: 4.8, totalRides: 25, confirmedArrivals: 24, noShowCount: 1, lastActiveAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), estimatedArrivalMinutes: 3 },
  'u2': { reliabilityScore: 4.2, totalRides: 15, confirmedArrivals: 13, noShowCount: 2, lastActiveAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(), estimatedArrivalMinutes: 5 },
  'u3': { reliabilityScore: 4.5, totalRides: 20, confirmedArrivals: 18, noShowCount: 2, lastActiveAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(), estimatedArrivalMinutes: 7 },
  'u4': { reliabilityScore: 5.0, totalRides: 30, confirmedArrivals: 30, noShowCount: 0, lastActiveAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(), estimatedArrivalMinutes: 1 },
  'u5': { reliabilityScore: 3.8, totalRides: 10, confirmedArrivals: 8, noShowCount: 2, lastActiveAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), estimatedArrivalMinutes: 6 },
  'u6': { reliabilityScore: 4.6, totalRides: 18, confirmedArrivals: 17, noShowCount: 1, lastActiveAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(), estimatedArrivalMinutes: 2 },
  'u7': { reliabilityScore: 3.5, totalRides: 12, confirmedArrivals: 9, noShowCount: 3, lastActiveAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), estimatedArrivalMinutes: 8 },
  'u-current': { reliabilityScore: 4.7, totalRides: 8, confirmedArrivals: 7, noShowCount: 1, lastActiveAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(), estimatedArrivalMinutes: 4 },
};

export const useReliabilityStore = create<ReliabilityState>()(
  persist(
    (set, get) => ({
      users: Object.fromEntries(
        Object.entries(MOCK_RELIABILITY).map(([id, data]) => [id, { ...defaultUser(id), ...data }])
      ),
      currentUserId: 'u-current',

      initUser: (userId: string) => {
        const { users } = get();
        if (!users[userId]) {
          set({ users: { ...users, [userId]: defaultUser(userId) } });
        }
      },

      recordNoShow: (userId: string) => {
        const { users } = get();
        const user = users[userId] || defaultUser(userId);
        const newNoShowCount = user.noShowCount + 1;
        const newTotalRides = user.totalRides + 1;
        const banMinutes = calculateBanDuration(newNoShowCount);
        const bannedUntil = banMinutes ? new Date(Date.now() + banMinutes * 60 * 1000).toISOString() : null;

        set({
          users: {
            ...users,
            [userId]: {
              ...user,
              noShowCount: newNoShowCount,
              totalRides: newTotalRides,
              reliabilityScore: calculateReliabilityScore(user.confirmedArrivals, newTotalRides),
              bannedUntil,
            },
          },
        });
      },

      recordConfirmedArrival: (userId: string) => {
        const { users } = get();
        const user = users[userId] || defaultUser(userId);
        const newConfirmed = user.confirmedArrivals + 1;
        const newTotal = user.totalRides + 1;

        set({
          users: {
            ...users,
            [userId]: {
              ...user,
              confirmedArrivals: newConfirmed,
              totalRides: newTotal,
              reliabilityScore: calculateReliabilityScore(newConfirmed, newTotal),
              lastActiveAt: new Date().toISOString(),
            },
          },
        });
      },

      isUserBanned: (userId: string) => {
        const user = get().users[userId];
        if (!user?.bannedUntil) return false;
        return new Date(user.bannedUntil) > new Date();
      },

      getBanTimeRemaining: (userId: string) => {
        const user = get().users[userId];
        if (!user?.bannedUntil) return null;
        const remaining = new Date(user.bannedUntil).getTime() - Date.now();
        return remaining > 0 ? Math.ceil(remaining / 60000) : null;
      },

      getUserReliability: (userId: string) => {
        return get().users[userId] || null;
      },

      getEstimatedArrival: (userId: string) => {
        const user = get().users[userId];
        if (!user?.estimatedArrivalMinutes) return null;
        return `~${user.estimatedArrivalMinutes} min away`;
      },

      getTimeAway: (userId: string) => {
        const user = get().users[userId];
        if (!user?.lastActiveAt) return null;
        return formatDistanceToNow(new Date(user.lastActiveAt), { addSuffix: true });
      },

      getAverageReliability: (userIds: string[]) => {
        const { users } = get();
        const scores = userIds.map(id => users[id]?.reliabilityScore ?? 5.0);
        if (scores.length === 0) return 5.0;
        return Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10;
      },
    }),
    { name: 'motiongrounds-reliability' }
  )
);

export const useCurrentUserReliability = () => {
  const store = useReliabilityStore();
  const userId = store.currentUserId;

  return {
    ...store.getUserReliability(userId),
    isBanned: store.isUserBanned(userId),
    banTimeRemaining: store.getBanTimeRemaining(userId),
    recordNoShow: () => store.recordNoShow(userId),
    recordConfirmedArrival: () => store.recordConfirmedArrival(userId),
  };
};

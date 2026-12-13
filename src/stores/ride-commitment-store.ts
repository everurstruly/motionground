import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { QueueMember, RideQueue } from '@/lib/mock-data';
import { hapticJoinRide } from '@/lib/haptics';

const COMMITMENT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_PERSONAL_WAIT_MS = 30 * 60 * 1000; // 30 minutes cap

interface KickVotes {
  [queueId: string]: Record<string, string[]>;
}

interface RideCommitmentState {
  activeRideId: string | null;
  commitmentDeadline: string | null;
  joinedAt: string | null;
  committedMembers: Record<string, QueueMember[]>;
  committedStatuses: Record<string, string>;
  kickVotes: KickVotes;
  personalWaitDeadline: string | null;
  createdQueues: Record<string, import('@/lib/mock-data').RideQueue>;
  completedRides: import('@/lib/mock-data').RideQueue[];

  joinRide: (queueId: string, members?: QueueMember[]) => void;
  leaveRide: () => void;
  completeRide: () => void;
  addCreatedQueue: (queue: import('@/lib/mock-data').RideQueue) => void;

  getCommitmentTimeRemaining: () => number | null;
  isCommitmentExpired: () => boolean;

  setCommittedMembers: (queueId: string, members: QueueMember[]) => void;
  getCommittedMembers: (queueId: string) => QueueMember[] | null;

  setQueueStatus: (queueId: string, status: string) => void;
  getQueueStatus: (queueId: string) => string | null;

  castKickVote: (queueId: string, targetMemberId: string, voterUserId: string) => void;
  getKickVotes: (queueId: string, targetMemberId: string) => string[];
  hasVotedToKick: (queueId: string, targetMemberId: string, voterUserId: string) => boolean;
  shouldBeKicked: (queueId: string, targetMemberId: string, totalMembers: number, captainId: string) => boolean;
  clearKickVotes: (queueId: string, memberId: string) => void;

  // Personal wait timer
  setPersonalWait: (minutes: number) => void;
  extendPersonalWait: (minutes: number) => void;
  getPersonalWaitRemaining: () => number | null;
  isPersonalWaitExpired: () => boolean;
}

export const useRideCommitmentStore = create<RideCommitmentState>()(
  persist(
    (set, get) => ({
      activeRideId: null,
      commitmentDeadline: null,
      joinedAt: null,
      committedMembers: {},
      committedStatuses: {},
      kickVotes: {},
      personalWaitDeadline: null,
      createdQueues: {},
      completedRides: [],

      joinRide: (queueId: string, members?: QueueMember[]) => {
        hapticJoinRide();
        const now = new Date();
        const deadline = new Date(now.getTime() + COMMITMENT_WINDOW_MS);
        const update: Partial<RideCommitmentState> = {
          activeRideId: queueId,
          joinedAt: now.toISOString(),
          commitmentDeadline: deadline.toISOString(),
        };
        if (members) {
          update.committedMembers = { ...get().committedMembers, [queueId]: members };
        }
        set(update);
      },

      leaveRide: () => set({ activeRideId: null, commitmentDeadline: null, joinedAt: null, personalWaitDeadline: null }),
      completeRide: () => {
        const { activeRideId, createdQueues, committedMembers, committedStatuses } = get();
        if (activeRideId) {
          // Try to build a history entry from created queues or committed state
          const created = createdQueues[activeRideId];
          if (created) {
            const members = committedMembers[activeRideId] || created.members;
            const status = (committedStatuses[activeRideId] || 'DEPARTED') as RideQueue['status'];
            set((s) => ({
              completedRides: [{ ...created, members, status }, ...s.completedRides],
            }));
          }
        }
        set({ activeRideId: null, commitmentDeadline: null, joinedAt: null, personalWaitDeadline: null });
      },
      addCreatedQueue: (queue) => set((s) => ({
        createdQueues: { ...s.createdQueues, [queue.id]: queue },
      })),

      getCommitmentTimeRemaining: () => {
        const { commitmentDeadline } = get();
        if (!commitmentDeadline) return null;
        const remaining = new Date(commitmentDeadline).getTime() - Date.now();
        if (remaining <= 0) return 0;
        return Math.ceil(remaining / 1000);
      },

      isCommitmentExpired: () => {
        const { commitmentDeadline } = get();
        if (!commitmentDeadline) return false;
        return new Date(commitmentDeadline).getTime() <= Date.now();
      },

      setCommittedMembers: (queueId, members) => {
        set({ committedMembers: { ...get().committedMembers, [queueId]: members } });
      },

      getCommittedMembers: (queueId) => {
        return get().committedMembers[queueId] || null;
      },

      setQueueStatus: (queueId, status) => {
        set({ committedStatuses: { ...get().committedStatuses, [queueId]: status } });
      },

      getQueueStatus: (queueId) => {
        return get().committedStatuses[queueId] || null;
      },

      castKickVote: (queueId, targetMemberId, voterUserId) => {
        const { kickVotes } = get();
        const queueVotes = kickVotes[queueId] || {};
        const memberVotes = queueVotes[targetMemberId] || [];
        if (memberVotes.includes(voterUserId)) return;
        set({
          kickVotes: {
            ...kickVotes,
            [queueId]: { ...queueVotes, [targetMemberId]: [...memberVotes, voterUserId] },
          },
        });
      },

      getKickVotes: (queueId, targetMemberId) => {
        return get().kickVotes[queueId]?.[targetMemberId] || [];
      },

      hasVotedToKick: (queueId, targetMemberId, voterUserId) => {
        return (get().kickVotes[queueId]?.[targetMemberId] || []).includes(voterUserId);
      },

      shouldBeKicked: (queueId, targetMemberId, totalMembers, captainId) => {
        const voters = get().kickVotes[queueId]?.[targetMemberId] || [];
        const effectiveVotes = voters.reduce((sum, voterId) => sum + (voterId === captainId ? 2 : 1), 0);
        const requiredVotes = Math.ceil((totalMembers - 1) / 2);
        return effectiveVotes >= requiredVotes;
      },

      clearKickVotes: (queueId, memberId) => {
        const { kickVotes } = get();
        const queueVotes = { ...(kickVotes[queueId] || {}) };
        delete queueVotes[memberId];
        set({ kickVotes: { ...kickVotes, [queueId]: queueVotes } });
      },

      // Personal wait timer
      setPersonalWait: (minutes: number) => {
        const now = new Date();
        const deadline = new Date(now.getTime() + minutes * 60 * 1000);
        set({ personalWaitDeadline: deadline.toISOString() });
      },

      extendPersonalWait: (minutes: number) => {
        const { personalWaitDeadline, joinedAt } = get();
        if (!personalWaitDeadline || !joinedAt) return;
        const currentDeadline = new Date(personalWaitDeadline).getTime();
        const joinTime = new Date(joinedAt).getTime();
        const maxDeadline = joinTime + MAX_PERSONAL_WAIT_MS;
        const newDeadline = Math.min(currentDeadline + minutes * 60 * 1000, maxDeadline);
        set({ personalWaitDeadline: new Date(newDeadline).toISOString() });
      },

      getPersonalWaitRemaining: () => {
        const { personalWaitDeadline } = get();
        if (!personalWaitDeadline) return null;
        const remaining = new Date(personalWaitDeadline).getTime() - Date.now();
        if (remaining <= 0) return 0;
        return Math.ceil(remaining / 1000);
      },

      isPersonalWaitExpired: () => {
        const { personalWaitDeadline } = get();
        if (!personalWaitDeadline) return false;
        return new Date(personalWaitDeadline).getTime() <= Date.now();
      },
    }),
    {
      name: 'motiongrounds-ride-commitment',
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        const now = Date.now();
        const freshMembers: Record<string, QueueMember[]> = {};
        const freshStatuses: Record<string, string> = { ...state.committedStatuses };

        for (const [queueId, members] of Object.entries(state.committedMembers)) {
          const hasActive = members.some(
            (m) => m.waitDeadline && new Date(m.waitDeadline).getTime() > now
          );
          if (hasActive) {
            freshMembers[queueId] = members;
          } else {
            delete freshStatuses[queueId];
          }
        }

        state.committedMembers = freshMembers;
        state.committedStatuses = freshStatuses;
      },
    }
  )
);

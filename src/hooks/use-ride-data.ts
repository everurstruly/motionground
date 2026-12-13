import {
  queues,
  calculateSplit,
  getQueueVehicle,
  getVehicleMaxSeats,
  type RideQueue,
  type QueueMember,
} from '@/lib/mock-data';
import { useRideCommitmentStore } from '@/stores/ride-commitment-store';
import { useReliabilityStore } from '@/stores/reliability-store';

export interface RideData {
  queue: RideQueue | null;
  displayMembers: QueueMember[];
  displayStatus: string;
  split: ReturnType<typeof calculateSplit>;
  maxSeats: number;
  seatsFilled: number;
  avgReliability: number;
}

/**
 * Central hook for ride data — merges static mock data with live store state.
 * Used by QueueCard, YourRideCard, QueueLobby, RidesList.
 */
export function useRideData(queueId: string): RideData {
  const { getCommittedMembers, getQueueStatus, createdQueues } = useRideCommitmentStore();
  const { getAverageReliability } = useReliabilityStore();

  // Look up from mock data first, then from user-created queues
  const queue = queues.find(q => q.id === queueId) || createdQueues[queueId] || null;

  if (!queue) {
    return {
      queue: null,
      displayMembers: [],
      displayStatus: 'EXPIRED',
      split: { captainShare: 0, passengerShare: 0, maxSeats: 4, baseShare: 0 },
      maxSeats: 4,
      seatsFilled: 0,
      avgReliability: 0,
    };
  }

  const storedMembers = getCommittedMembers(queueId);
  const displayMembers = (storedMembers && storedMembers.length > 0 ? storedMembers : queue.members).map(m => {
    if (!m.waitDeadline) {
      const original = queue.members.find(qm => qm.user_id === m.user_id);
      if (original?.waitDeadline) return { ...m, waitDeadline: original.waitDeadline };
    }
    return m;
  });

  const storedStatus = getQueueStatus(queueId);
  const displayStatus = storedStatus || queue.status;

  const vehicle = getQueueVehicle(queue);
  const maxSeats = getVehicleMaxSeats(vehicle, queue.max_seats);
  const seatsFilled = displayMembers.length;
  const split = calculateSplit(queue.total_cost, vehicle, seatsFilled, maxSeats);
  const avgReliability = getAverageReliability(displayMembers.map(m => m.user_id));

  return { queue, displayMembers, displayStatus, split, maxSeats, seatsFilled, avgReliability };
}

/**
 * Returns all queues (mock + user-created), with live store state merged.
 */
export function useAllQueues() {
  const { createdQueues, getCommittedMembers, getQueueStatus } = useRideCommitmentStore();

  const allQueues = [
    ...queues,
    ...Object.values(createdQueues),
  ];

  const activeQueues = allQueues.filter(q => {
    const liveStatus = getQueueStatus(q.id) || q.status;
    const liveMembers = getCommittedMembers(q.id);
    if (['EXPIRED', 'CANCELLED', 'DEPARTED'].includes(liveStatus)) return false;
    if (liveMembers && liveMembers.length === 0) return false;
    if (liveStatus !== 'OPEN') return false;
    return true;
  });

  return { allQueues, activeQueues };
}

import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Check, Navigation, Clock, Users, AlertTriangle, ThumbsDown, LogOut, Star, Timer, Plus, CheckCircle2, MapPin } from 'lucide-react';
import { queues, calculateSplit, getQueueVehicle, getVehicleLabel, getVehicleMaxSeats } from '@/lib/mock-data';
import { usePreferencesStore } from '@/stores/preferences-store';
import VehicleIcon from '@/components/VehicleIcon';
import StatusBadge from '@/components/StatusBadge';
import ReliabilityBadge, { BanNotice } from '@/components/ReliabilityBadge';
import ProximityGate from '@/components/ProximityGate';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { useReliabilityStore } from '@/stores/reliability-store';
import { useRideCommitmentStore } from '@/stores/ride-commitment-store';
import { useHubProximity } from '@/hooks/use-hub-proximity';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { hapticJoinRide, hapticTap, hapticSuccess } from '@/lib/haptics';

const WAIT_OPTIONS = [5, 10, 15, 20];

export default function QueueLobby() {
  const { queueId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { createdQueues: createdQueuesMap } = useRideCommitmentStore();
  const queue = queues.find(q => q.id === queueId) || (queueId ? createdQueuesMap[queueId] : undefined);
  const hasShownJoinToast = useRef(false);
  const { isNearHub, distanceToHub, hub: originHub, loading: geoLoading, error: geoError, threshold } = useHubProximity(queue?.origin_hub_id || null);

  const {
    initUser, isUserBanned, getBanTimeRemaining, recordNoShow,
    recordConfirmedArrival, getUserReliability, currentUserId, getEstimatedArrival, getAverageReliability
  } = useReliabilityStore();

  const {
    activeRideId, joinRide, leaveRide, completeRide,
    castKickVote, getKickVotes, hasVotedToKick, shouldBeKicked, clearKickVotes,
    getCommittedMembers, setCommittedMembers, getCommitmentTimeRemaining,
    setPersonalWait, extendPersonalWait, getPersonalWaitRemaining, isPersonalWaitExpired,
    setQueueStatus
  } = useRideCommitmentStore();

  // Load members from store if available, else from mock data
  const storedMembers = queueId ? getCommittedMembers(queueId) : null;
  const [localMembers, setLocalMembers] = useState(storedMembers || queue?.members || []);
  const [status, setStatus] = useState(queue?.status || 'OPEN');
  const [confirmationTimer, setConfirmationTimer] = useState<number | null>(null);
  const [commitmentSeconds, setCommitmentSeconds] = useState<number | null>(null);
  const [personalWaitSeconds, setPersonalWaitSeconds] = useState<number | null>(null);
  const [pendingKick, setPendingKick] = useState<{ memberId: string; memberName: string; reliability: number | null; votes: number; needed: number } | null>(null);
  const [showWaitSelector, setShowWaitSelector] = useState(false);
  const [selectedWaitMinutes, setSelectedWaitMinutes] = useState<number | null>(null);

  const isBanned = isUserBanned(currentUserId);
  const banTimeRemaining = getBanTimeRemaining(currentUserId);
  const userReliability = getUserReliability(currentUserId);

  useEffect(() => { initUser(currentUserId); }, [currentUserId, initUser]);

  // Persist members and status to store whenever they change
  useEffect(() => {
    if (queueId) {
      if (localMembers.length > 0) {
        setCommittedMembers(queueId, localMembers);
      }
      setQueueStatus(queueId, status);
    }
  }, [localMembers, status, queueId]);

  // Auto-join/recognize on mount — no toast on re-entry
  useEffect(() => {
    if (!queue || isBanned) return;
    const alreadyIn = localMembers.some(m => m.user_id === currentUserId);
    if (alreadyIn) return;

    const maxSeats = getVehicleMaxSeats(getQueueVehicle(queue), queue.max_seats);
    const isCommitted = activeRideId === queueId;

    if (isCommitted) {
      const newMember = {
        id: `m-new-${Date.now()}`, user_id: currentUserId, name: 'You',
        avatar: '', arrival_confirmed: false, status: 'active' as const,
      };
      const updated = [...localMembers, newMember];
      setLocalMembers(updated);
      if (updated.length >= maxSeats) setStatus('FULL');
    }
    // Don't auto-join anymore — user must pick wait time first
  }, []);

  // Commitment countdown ticker
  useEffect(() => {
    const tick = () => {
      const remaining = getCommitmentTimeRemaining();
      setCommitmentSeconds(remaining);
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [getCommitmentTimeRemaining]);

  // Personal wait countdown ticker + auto-remove on expiry
  useEffect(() => {
    const tick = () => {
      const remaining = getPersonalWaitRemaining();
      setPersonalWaitSeconds(remaining);

      // Auto-remove if expired and ride not full
      if (remaining === 0 && status !== 'FULL' && status !== 'DEPARTED' && status !== 'EXPIRED') {
        const isInQueue = localMembers.some(m => m.user_id === currentUserId);
        if (isInQueue) {
          leaveRide();
          const updated = localMembers.filter(m => m.user_id !== currentUserId);
          setLocalMembers(updated);
          if (updated.length === 0) {
            setStatus('EXPIRED');
          } else {
            setStatus('OPEN');
          }
          toast({ title: 'Wait time expired', description: 'You\'ve been removed — no penalty.' });
        }
      }
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [getPersonalWaitRemaining, localMembers, status, currentUserId]);

  // Auto-remove mock members whose waitDeadline expired
  useEffect(() => {
    if (status === 'FULL' || status === 'DEPARTED' || status === 'EXPIRED') return;
    const now = Date.now();
    const expired = localMembers.filter(m =>
      m.user_id !== currentUserId && m.waitDeadline && new Date(m.waitDeadline).getTime() <= now
    );
    if (expired.length > 0) {
      const updated = localMembers.filter(m => !expired.some(e => e.id === m.id));
      setLocalMembers(updated);
      if (updated.length === 0) {
        setStatus('EXPIRED');
      }
      toast({ title: 'Rider left', description: `${expired.map(m => m.name).join(', ')}'s wait time expired.` });
    }
  }, [personalWaitSeconds]); // piggyback on the 1s tick

  // Confirmation timer when queue becomes FULL
  useEffect(() => {
    const userInQueue = localMembers.some(m => m.user_id === currentUserId);
    if (status === 'FULL' && confirmationTimer === null && userInQueue) setConfirmationTimer(120);
  }, [status, confirmationTimer, localMembers, currentUserId]);

  // Countdown
  useEffect(() => {
    if (confirmationTimer === null || confirmationTimer <= 0) return;
    const interval = setInterval(() => {
      setConfirmationTimer(prev => {
        if (prev === null || prev <= 1) { handleTimerExpired(); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [confirmationTimer]);

  // Check for kick removals
  useEffect(() => {
    if (!queueId || !queue || !isInQueue) return;
    const toKick = localMembers.filter(m =>
      m.user_id !== currentUserId &&
      shouldBeKicked(queueId, m.id, localMembers.length, queue.captain_id)
    );
    if (toKick.length > 0) {
      toKick.forEach(m => clearKickVotes(queueId, m.id));
      const updated = localMembers.filter(m => !toKick.some(k => k.id === m.id));
      setLocalMembers(updated);
      if (updated.length < getVehicleMaxSeats(getQueueVehicle(queue), queue.max_seats)) setStatus('OPEN');
      toast({ title: 'Rider removed', description: `${toKick.map(m => m.name).join(', ')} was voted out.` });
    }
  }, [localMembers, queueId]);

  const handleTimerExpired = () => {
    const noShows = localMembers.filter(m => !m.arrival_confirmed);
    noShows.forEach(member => {
      if (member.user_id === currentUserId) {
        recordNoShow(currentUserId);
        leaveRide();
        toast({ title: 'No-show recorded ⚠️', description: 'Your reliability score has decreased.', variant: 'destructive' });
      }
    });
    const confirmedMembers = localMembers.filter(m => m.arrival_confirmed);
    setLocalMembers(confirmedMembers);
    if (confirmedMembers.length < localMembers.length) {
      setStatus('OPEN');
      toast({ title: 'Queue reopened', description: `${noShows.length} rider${noShows.length > 1 ? 's' : ''} didn't confirm.` });
    }
  };

  if (!queue) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-6 text-center">
        <div className="text-5xl mb-2">🔍</div>
        <h1 className="text-xl font-bold text-foreground">Ride not found</h1>
        <p className="text-sm text-muted-foreground">This ride may have expired or been cancelled.</p>
        <Button variant="outline" onClick={() => navigate('/rides')}>
          <ArrowLeft className="w-4 h-4 mr-2" />Back to rides
        </Button>
      </div>
    );
  }

  const vehicle = getQueueVehicle(queue);
  const maxSeats = getVehicleMaxSeats(vehicle, queue.max_seats);
  const split = calculateSplit(queue.total_cost, vehicle, localMembers.length, maxSeats);
  const allConfirmed = localMembers.every(m => m.arrival_confirmed);
  const isInQueue = localMembers.some(m => m.user_id === currentUserId);
  const hasConfirmed = localMembers.find(m => m.user_id === currentUserId)?.arrival_confirmed;
  const progressPercent = (localMembers.length / maxSeats) * 100;
  const avgReliability = getAverageReliability(localMembers.map(m => m.user_id));

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getMemberWaitRemaining = (waitDeadline?: string) => {
    if (!waitDeadline) return null;
    const remaining = new Date(waitDeadline).getTime() - Date.now();
    if (remaining <= 0) return 0;
    return Math.ceil(remaining / 1000);
  };

  const handleJoinWithWait = () => {
    if (!selectedWaitMinutes) return;
    if (isBanned) {
      toast({ title: 'Cannot join', description: `You're suspended for ${banTimeRemaining} more minutes.`, variant: 'destructive' });
      return;
    }
    hapticJoinRide();
    if (localMembers.length < maxSeats) {
      const waitDeadline = new Date(Date.now() + selectedWaitMinutes * 60 * 1000).toISOString();
      const newMember = {
        id: `m-new-${Date.now()}`, user_id: currentUserId, name: 'You',
        avatar: '', arrival_confirmed: false, status: 'active' as const,
        waitDeadline,
      };
      const updated = [...localMembers, newMember];
      setLocalMembers(updated);
      setPersonalWait(selectedWaitMinutes);
      joinRide(queue.id, updated);
      if (updated.length >= maxSeats) setStatus('FULL');
      setShowWaitSelector(false);
      setSelectedWaitMinutes(null);
      toast({ title: 'Joined!', description: `You'll wait up to ${selectedWaitMinutes} min for this ride.` });
    }
  };

  const handleLeave = () => {
    leaveRide();
    setLocalMembers(prev => {
      const updated = prev.filter(m => m.user_id !== currentUserId);
      if (updated.length === 0) {
        setStatus('EXPIRED');
      } else if (status === 'FULL') {
        setStatus('OPEN');
      }
      return updated;
    });
    toast({ title: 'Left ride', description: 'You can now browse available rides.' });
  };

  const handleExtendWait = () => {
    extendPersonalWait(5);
    // Also update the member's waitDeadline in localMembers
    const newDeadline = useRideCommitmentStore.getState().personalWaitDeadline;
    if (newDeadline) {
      setLocalMembers(prev => prev.map(m =>
        m.user_id === currentUserId ? { ...m, waitDeadline: newDeadline } : m
      ));
    }
    toast({ title: 'Extended +5 min', description: 'Your wait time has been extended.' });
  };

  const handleConfirm = () => {
    hapticSuccess();
    setLocalMembers(prev => prev.map(m =>
      m.user_id === currentUserId ? { ...m, arrival_confirmed: true } : m
    ));
    recordConfirmedArrival(currentUserId);
    toast({ title: 'Arrival confirmed ✓', description: 'Your reliability improved!' });
  };

  const handleDepart = () => {
    setStatus('DEPARTED');
    completeRide();
    toast({ title: 'Departed! 🚗', description: 'Safe travels!' });
  };

  const handleKickVote = (memberId: string, memberName: string) => {
    if (!queueId) return;
    castKickVote(queueId, memberId, currentUserId);
    setPendingKick(null);
    toast({ title: 'Vote cast', description: `Voted to remove ${memberName}.` });
  };

  const openKickDialog = (memberId: string, memberName: string) => {
    const kickInfo = getKickInfo(memberId);
    const reliability = getUserReliability(localMembers.find(m => m.id === memberId)?.user_id || '')?.reliabilityScore ?? null;
    setPendingKick({ memberId, memberName, reliability, votes: kickInfo.votes, needed: kickInfo.needed });
  };

  const getKickInfo = (memberId: string) => {
    if (!queueId) return { votes: 0, needed: 0, hasVoted: false };
    const voters = getKickVotes(queueId, memberId);
    const effectiveVotes = voters.reduce((sum, v) => sum + (v === queue.captain_id ? 2 : 1), 0);
    const needed = Math.ceil((localMembers.length - 1) / 2);
    return { votes: effectiveVotes, needed, hasVoted: hasVotedToKick(queueId, memberId, currentUserId) };
  };

  // Check if extend is possible (cap at 30 min from join)
  const canExtend = (() => {
    const state = useRideCommitmentStore.getState();
    if (!state.personalWaitDeadline || !state.joinedAt) return false;
    const maxDeadline = new Date(state.joinedAt).getTime() + 30 * 60 * 1000;
    const currentDeadline = new Date(state.personalWaitDeadline).getTime();
    return currentDeadline < maxDeadline - 30000; // at least 30s room
  })();

  // Departed Success View
  if (status === 'DEPARTED') {
    return (
      <div className="min-h-screen pb-32">
        {/* Header */}
        <div className="px-4 pt-4 pb-3 sm:pt-5 top-safe">
          <button onClick={() => navigate('/rides')} className="flex items-center gap-1 text-muted-foreground mb-3">
            <ArrowLeft className="w-4 h-4" /><span className="text-sm">Back to rides</span>
          </button>
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
            <StatusBadge status="DEPARTED" />
          </motion.div>
        </div>

        {/* Success Hero */}
        <div className="px-4 mb-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="glass-card p-8 text-center border-primary/20 bg-primary/5"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
              className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/20 flex items-center justify-center"
            >
              <CheckCircle2 className="w-10 h-10 text-primary" />
            </motion.div>
            <h1 className="text-2xl font-display font-bold text-foreground mb-2">You're on your way!</h1>
            <p className="text-muted-foreground">Have a safe trip 🚗</p>
          </motion.div>
        </div>

        {/* Trip Summary */}
        <div className="px-4 mb-6">
          <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3">Trip Summary</h3>
          <div className="glass-card p-5 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center mt-0.5">
                <MapPin className="w-4 h-4 text-muted-foreground" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">From</p>
                <p className="font-semibold text-foreground">{queue.origin_name}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center mt-0.5">
                <Navigation className="w-4 h-4 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">To</p>
                <p className="font-semibold text-foreground">{queue.destination_name}</p>
              </div>
            </div>
            <div className="pt-3 border-t border-border/50 flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Your share</span>
              <span className="text-xl font-display font-bold text-primary">₦{split.passengerShare}</span>
            </div>
          </div>
        </div>

        {/* Riders Summary */}
        <div className="px-4 mb-6">
          <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3">Riders ({localMembers.length})</h3>
          <div className="glass-card p-4">
            <div className="flex items-center gap-2 flex-wrap">
              {localMembers.map(member => (
                <div
                  key={member.id}
                  className={cn(
                    'w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm',
                    member.user_id === queue.captain_id
                      ? 'bg-captain-badge/20 text-captain-badge border border-captain-badge/40'
                      : 'bg-primary/15 text-primary border border-primary/30'
                  )}
                  title={member.name}
                >
                  {member.name.charAt(0)}
                </div>
              ))}
            </div>
            <div className="mt-3 pt-3 border-t border-border/50 flex items-center gap-2 text-sm text-muted-foreground">
              <Star className="w-4 h-4 text-primary" />
              <span>Group reliability: <span className="font-semibold text-foreground">{avgReliability}/5</span></span>
            </div>
          </div>
        </div>

        {/* Back to Rides Button */}
        <div className="fixed bottom-0 left-0 right-0 p-4 glass-card rounded-none border-t border-border/50 bottom-safe">
          <div className="max-w-lg mx-auto flex gap-3">
            <Button variant="outline" onClick={() => navigate('/rides')} className="flex-1 h-14 text-base font-display font-bold">
              <ArrowLeft className="w-5 h-5 mr-2" />Rides
            </Button>
            <Button onClick={() => navigate(`/ride-complete/${queueId}`)} className="flex-1 h-14 text-base font-display font-bold">
              <Star className="w-5 h-5 mr-2" />Rate Ride
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-32">
      {/* Header */}
      <div className="px-4 pt-4 pb-3 sm:pt-5 top-safe">
        <button onClick={() => window.history.length > 1 ? navigate(-1) : navigate('/rides')} className="flex items-center gap-1 text-muted-foreground mb-3">
          <ArrowLeft className="w-4 h-4" /><span className="text-sm">Back</span>
        </button>
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center justify-between mb-2">
            <StatusBadge status={status} />
            <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <VehicleIcon vehicle={vehicle} className="w-3.5 h-3.5" />
              <span>{getVehicleLabel(vehicle, usePreferencesStore.getState().vehicleNaming)}</span>
            </span>
          </div>
          <h1 className="text-2xl font-display font-bold text-foreground">→ {queue.destination_name}</h1>
          <p className="text-sm text-muted-foreground">From {queue.origin_name}</p>
        </motion.div>
      </div>

      {/* Ban Notice */}
      {isBanned && banTimeRemaining && (
        <div className="px-4 mb-4"><BanNotice minutesRemaining={banTimeRemaining} /></div>
      )}

      {/* Proximity Gate */}
      {!isInQueue && (
        <div className="px-4 mb-4">
          <ProximityGate
            isNearHub={isNearHub}
            distanceToHub={distanceToHub}
            loading={geoLoading}
            error={geoError}
            hubName={originHub?.name}
            threshold={threshold}
          />
        </div>
      )}

      {/* Personal Wait Timer Banner */}
      {isInQueue && personalWaitSeconds !== null && personalWaitSeconds > 0 && status !== 'FULL' && (
        <div className="px-4 mb-4">
          <div className="glass-card border-primary/30 bg-primary/5 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Timer className="w-5 h-5 text-primary" />
                <span className="font-semibold text-primary text-sm">Your wait timer</span>
              </div>
              <span className="text-xl font-display font-bold text-primary">{formatTimer(personalWaitSeconds)}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">You'll be auto-removed when time runs out — no penalty</p>
            {canExtend && (
              <button
                onClick={handleExtendWait}
                className="mt-2 flex items-center gap-1 text-xs font-semibold text-primary hover:text-primary/80 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" /> Extend +5 min
              </button>
            )}
          </div>
        </div>
      )}

      {/* Commitment Timer Banner (during FULL phase) */}
      {isInQueue && commitmentSeconds !== null && commitmentSeconds > 0 && status === 'FULL' && (
        <div className="px-4 mb-4">
          <div className="glass-card border-primary/30 bg-primary/5 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Timer className="w-5 h-5 text-primary" />
                <span className="font-semibold text-primary text-sm">Commitment timer</span>
              </div>
              <span className="text-xl font-display font-bold text-primary">{formatTimer(commitmentSeconds)}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">Get to the hub before time runs out</p>
          </div>
        </div>
      )}


      {/* Confirmation Timer */}
      {status === 'FULL' && isInQueue && confirmationTimer !== null && confirmationTimer > 0 && (
        <div className="px-4 mb-4">
          <div className="glass-card border-warning/30 bg-warning/10 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-warning" />
                <span className="font-semibold text-warning">Confirm arrival</span>
              </div>
              <span className="text-2xl font-display font-bold text-warning">{formatTimer(confirmationTimer)}</span>
            </div>
            <p className="text-xs text-warning/80 mt-2">All riders must confirm. Failure = no-show penalty.</p>
          </div>
        </div>
      )}

      {/* Seat Progress */}
      <div className="px-4 mb-6">
        <div className="glass-card p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Seats</span>
            </div>
            <span className="text-3xl font-display font-bold text-foreground">
              {localMembers.length}<span className="text-lg text-muted-foreground">/{maxSeats}</span>
            </span>
          </div>
          <div className="w-full h-3 bg-muted rounded-full overflow-hidden">
            <motion.div className="h-full bg-primary rounded-full" initial={{ width: 0 }} animate={{ width: `${progressPercent}%` }} transition={{ duration: 0.5, ease: 'easeOut' }} />
          </div>
        </div>
      </div>

      {/* Cost Split */}
      <div className="px-4 mb-6">
        <div className="glass-card p-5">
          <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3">Cost Split</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <p className="text-2xl font-display font-bold text-captain-badge">₦{split.captainShare}</p>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider mt-0.5">Captain (20% off)</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-display font-bold text-primary">₦{split.passengerShare}</p>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider mt-0.5">Per Passenger</p>
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-border/50 text-center">
            <p className="text-xs text-muted-foreground">Total trip: ₦{queue.total_cost}</p>
          </div>
        </div>
      </div>

      {/* Members */}
      <div className="px-4 mb-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Riders</h3>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Star className="w-3 h-3 text-primary" />
            <span>Avg: <span className="font-semibold text-foreground">{avgReliability}</span>/5</span>
          </div>
        </div>
        <div className="space-y-2">
          <AnimatePresence>
            {localMembers.map((member, i) => {
              const kickInfo = getKickInfo(member.id);
              const canVoteKick = isInQueue && member.user_id !== currentUserId && (status === 'OPEN' || status === 'FULL');
              const memberReliability = getUserReliability(member.user_id);
              const eta = getEstimatedArrival(member.user_id);
              const memberWaitRemaining = status !== 'FULL' ? getMemberWaitRemaining(member.waitDeadline) : null;

              return (
                <motion.div
                  key={member.id}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 12, height: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="glass-card p-3 flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      'w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm',
                      member.user_id === queue.captain_id
                        ? 'bg-captain-badge/20 text-captain-badge border border-captain-badge/40'
                        : 'bg-primary/15 text-primary border border-primary/30'
                    )}>
                      {member.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        {member.name}
                        {member.user_id === queue.captain_id && (
                          <span className="text-[10px] text-captain-badge ml-1.5">CAPT</span>
                        )}
                      </p>
                      <div className="flex items-center gap-2">
                        {memberReliability && (
                          <span className={cn(
                            'flex items-center gap-1 text-[11px] font-bold px-1.5 py-0.5 rounded-full border',
                            memberReliability.reliabilityScore >= 4.5
                              ? 'text-primary bg-primary/10 border-primary/25'
                              : memberReliability.reliabilityScore >= 3.5
                                ? 'text-captain-badge bg-captain-badge/10 border-captain-badge/25'
                                : 'text-warning bg-warning/10 border-warning/25'
                          )}>
                            <Star className="w-3 h-3 fill-current" />{memberReliability.reliabilityScore.toFixed(1)}
                          </span>
                        )}
                        {/* Per-rider wait countdown — visible to all */}
                        {memberWaitRemaining !== null && memberWaitRemaining > 0 && (
                          <span className={cn(
                            'flex items-center gap-1 text-[11px] font-semibold px-1.5 py-0.5 rounded-full',
                            memberWaitRemaining < 60
                              ? 'text-destructive bg-destructive/10'
                              : memberWaitRemaining < 180
                                ? 'text-warning bg-warning/10'
                                : 'text-muted-foreground bg-muted'
                          )}>
                            <Timer className="w-3 h-3" /> {formatTimer(memberWaitRemaining)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {/* Show "Here" only during FULL confirmation phase, otherwise show time away */}
                    {isInQueue && status === 'FULL' && confirmationTimer !== null && confirmationTimer > 0 ? (
                      member.arrival_confirmed ? (
                        <span className="flex items-center gap-1 text-xs font-medium text-primary">
                          <Check className="w-3.5 h-3.5" /> Here
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-xs text-warning">
                          <AlertTriangle className="w-3.5 h-3.5" /> Unconfirmed
                        </span>
                      )
                    ) : (
                      eta && (
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="w-3.5 h-3.5" /> {eta}
                        </span>
                      )
                    )}
                    {canVoteKick && (
                      <button
                        onClick={() => openKickDialog(member.id, member.name)}
                        disabled={kickInfo.hasVoted}
                        className={cn(
                          'ml-1 p-1.5 rounded-lg transition-colors',
                          kickInfo.hasVoted
                            ? 'text-destructive/40 cursor-not-allowed'
                            : 'text-muted-foreground hover:text-destructive hover:bg-destructive/10'
                        )}
                        title={`Vote to kick (${kickInfo.votes}/${kickInfo.needed})`}
                      >
                        <ThumbsDown className="w-3.5 h-3.5" />
                        {kickInfo.votes > 0 && (
                          <span className="text-[9px] block -mt-0.5">{kickInfo.votes}/{kickInfo.needed}</span>
                        )}
                      </button>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
          {/* Empty slots */}
          {Array.from({ length: maxSeats - localMembers.length }).map((_, i) => (
            <div key={`empty-${i}`} className="glass-card p-3 flex items-center gap-3 opacity-40">
              <div className="w-9 h-9 rounded-full border-2 border-dashed border-border flex items-center justify-center">
                <span className="text-muted-foreground text-xs">?</span>
              </div>
              <span className="text-sm text-muted-foreground">Open seat</span>
            </div>
          ))}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="fixed bottom-0 left-0 right-0 p-4 glass-card rounded-none border-t border-border/50 bottom-safe">
        <div className="max-w-lg mx-auto space-y-2">
          {/* Wait time selector */}
          {showWaitSelector && !isInQueue && status === 'OPEN' && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mb-3">
              <p className="text-xs font-semibold text-muted-foreground mb-2">How long will you wait?</p>
              <div className="flex gap-2 mb-3">
                {WAIT_OPTIONS.map(min => (
                  <button
                    key={min}
                    onClick={() => {
                      hapticTap();
                      setSelectedWaitMinutes(min);
                    }}
                    className={cn(
                      'flex-1 py-2.5 rounded-xl text-sm font-semibold transition-colors border',
                      selectedWaitMinutes === min
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-muted text-muted-foreground border-border hover:border-primary/50'
                    )}
                  >
                    {min}m
                  </button>
                ))}
              </div>
              <Button
                onClick={handleJoinWithWait}
                disabled={!selectedWaitMinutes}
                className="w-full h-12 text-base font-display font-bold"
              >
                <Navigation className="w-5 h-5 mr-2" />
                Join — wait {selectedWaitMinutes || '?'} min
              </Button>
            </motion.div>
          )}

          {status === 'OPEN' && !isInQueue && !isBanned && !showWaitSelector && (
            <Button
              onClick={() => {
                hapticTap();
                setShowWaitSelector(true);
              }}
              disabled={!isNearHub}
              className="w-full h-14 text-base font-display font-bold"
            >
              <Navigation className="w-5 h-5 mr-2" />Join This Ride
            </Button>
          )}
          {status === 'OPEN' && !isInQueue && isBanned && (
            <Button disabled className="w-full h-14 text-base font-display font-bold opacity-50">
              <AlertTriangle className="w-5 h-5 mr-2" />Suspended — Cannot Join
            </Button>
          )}
          {status === 'FULL' && isInQueue && !hasConfirmed && (
            <Button onClick={handleConfirm} className="w-full h-14 text-base font-display font-bold animate-pulse">
              <Check className="w-5 h-5 mr-2" />I'm Here — Confirm Arrival
            </Button>
          )}
          {isInQueue && (status === 'FULL' || status === 'LOCKED') && allConfirmed && (
            <Button onClick={handleDepart} className="w-full h-14 text-base font-display font-bold bg-captain-badge text-primary-foreground hover:bg-captain-badge/90">
              <Navigation className="w-5 h-5 mr-2" />Depart 🚗
            </Button>
          )}
          {status === 'EXPIRED' && (
            <div className="text-center py-3">
              <p className="text-muted-foreground font-display font-bold">Ride expired — all wait times ran out</p>
            </div>
          )}
          {status === 'OPEN' && isInQueue && (
            <div className="text-center py-1">
              <p className="text-sm text-muted-foreground animate-pulse-live">Waiting for riders to join...</p>
            </div>
          )}
          {status === 'FULL' && isInQueue && hasConfirmed && !allConfirmed && (
            <div className="text-center py-1">
              <p className="text-sm text-primary">You're confirmed! Waiting for others...</p>
            </div>
          )}

          {/* Leave Ride Button */}
          {isInQueue && status !== 'EXPIRED' && (
            <button
              onClick={handleLeave}
              className="w-full flex items-center justify-center gap-2 py-2.5 text-sm text-destructive hover:text-destructive/80 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Leave ride</span>
            </button>
          )}
        </div>
      </div>
      {/* Vote-out Confirmation Dialog */}
      <AlertDialog open={!!pendingKick} onOpenChange={(open) => !open && setPendingKick(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Vote to remove {pendingKick?.memberName}?</AlertDialogTitle>
            <AlertDialogDescription>
              {pendingKick?.reliability !== null && (
                <span className="flex items-center gap-1 mb-2">
                  Reliability: <Star className="w-3.5 h-3.5 fill-primary text-primary" /> {pendingKick?.reliability?.toFixed(1)}/5
                </span>
              )}
              Current votes: {pendingKick?.votes}/{pendingKick?.needed} needed. Your vote cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => pendingKick && handleKickVote(pendingKick.memberId, pendingKick.memberName)}
            >
              <ThumbsDown className="w-4 h-4 mr-1" /> Vote to remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

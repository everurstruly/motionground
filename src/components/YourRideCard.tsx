import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Star, LogOut, Timer } from 'lucide-react';
import { RideQueue, getQueueVehicle, getVehicleLabel } from '@/lib/mock-data';
import { useRideData } from '@/hooks/use-ride-data';
import SeatRing from '@/components/SeatRing';
import VehicleIcon from '@/components/VehicleIcon';
import { useRideCommitmentStore } from '@/stores/ride-commitment-store';
import { usePreferencesStore } from '@/stores/preferences-store';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface YourRideCardProps {
  queue: RideQueue;
}

export default function YourRideCard({ queue }: YourRideCardProps) {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { leaveRide, getCommitmentTimeRemaining } = useRideCommitmentStore();
  const vehicleNaming = usePreferencesStore((s) => s.vehicleNaming);
  const { displayMembers, displayStatus, split, maxSeats, seatsFilled, avgReliability } = useRideData(queue.id);
  const vehicle = getQueueVehicle(queue);
  const vehicleLabel = getVehicleLabel(vehicle, vehicleNaming);

  const [countdown, setCountdown] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setCountdown(getCommitmentTimeRemaining());
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [getCommitmentTimeRemaining]);

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleLeave = (e: React.MouseEvent) => {
    e.stopPropagation();
    leaveRide();
    toast({ title: 'Left ride', description: 'You can now browse available rides.' });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-5"
    >
      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">
        Your active ride
      </p>
      <div
        onClick={() => navigate(`/queue/${queue.id}`)}
        className="bg-card rounded-2xl p-4 border border-primary/20 shadow-sm cursor-pointer active:scale-[0.98] transition-transform"
      >
        <div className="flex items-start justify-between mb-1">
          <div className="flex-1 min-w-0 pr-3">
            <p className="text-xs text-muted-foreground mb-1">To</p>
            <h3 className="text-foreground font-semibold text-lg leading-tight truncate">
              {queue.destination_name}
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1 truncate">
              <span className="truncate">from {queue.origin_name}</span>
              <span aria-hidden="true">·</span>
              <VehicleIcon vehicle={vehicle} className="w-3.5 h-3.5 shrink-0" />
              <span className="shrink-0">{vehicleLabel}</span>
            </p>
          </div>
          <div className="text-right shrink-0">
            <p className="text-2xl font-bold text-foreground">₦{split.passengerShare}</p>
            <p className="text-[10px] text-muted-foreground">per seat</p>
            <div className="flex items-center justify-end gap-1 mt-1">
              <Star className="w-3.5 h-3.5 text-primary" fill="currentColor" />
              <span className="text-xs font-semibold text-foreground">{avgReliability}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 mt-3">
          <div className="flex items-center gap-1 sm:gap-1.5 flex-wrap">
            {Array.from({ length: maxSeats }).map((_, i) => (
              i < seatsFilled ? (
                <SeatRing key={i} member={displayMembers[i]} createdAt={queue.created_at} />
              ) : (
                <div
                  key={i}
                  className="w-10 h-10 rounded-full bg-muted flex items-center justify-center shrink-0"
                />
              )
            ))}
          </div>

          <div className={cn(
            'px-3 py-1 rounded-full text-xs font-medium',
            displayStatus === 'OPEN' && 'bg-primary/10 text-primary',
            displayStatus === 'FULL' && 'bg-warning/10 text-warning'
          )}>
            {displayStatus === 'OPEN' ? 'Open' : displayStatus}
          </div>
        </div>

        {countdown !== null && countdown > 0 && (
          <div className="flex items-center gap-2 mt-3 px-3 py-2 rounded-xl bg-primary/5 border border-primary/15">
            <Timer className="w-4 h-4 text-primary" />
            <span className="text-sm font-semibold text-primary">You leave in {formatTimer(countdown)}</span>
          </div>
        )}

        <button
          onClick={handleLeave}
          className="mt-4 flex items-center gap-1.5 text-xs text-destructive hover:text-destructive/80 transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          Leave ride
        </button>
      </div>
    </motion.div>
  );
}

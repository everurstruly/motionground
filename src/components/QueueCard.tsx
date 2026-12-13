import { motion } from 'framer-motion';
import { Star } from 'lucide-react';
import { RideQueue, getQueueVehicle, getVehicleLabel } from '@/lib/mock-data';
import { useRideData } from '@/hooks/use-ride-data';
import { usePreferencesStore } from '@/stores/preferences-store';
import { cn } from '@/lib/utils';
import SeatRing from '@/components/SeatRing';
import VehicleIcon from '@/components/VehicleIcon';
import { hapticTap } from '@/lib/haptics';

interface QueueCardProps {
  queue: RideQueue;
  onClick: () => void;
}

export default function QueueCard({ queue, onClick }: QueueCardProps) {
  const { displayMembers, displayStatus, split, maxSeats, seatsFilled, avgReliability } = useRideData(queue.id);
  const vehicleNaming = usePreferencesStore((s) => s.vehicleNaming);
  const vehicle = getQueueVehicle(queue);
  const vehicleLabel = getVehicleLabel(vehicle, vehicleNaming);

  const handleClick = () => {
    hapticTap();
    onClick();
  };

  return (
    <motion.button
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      onClick={handleClick}
      className="w-full bg-card rounded-2xl p-4 text-left active:scale-[0.98] transition-transform shadow-sm"
    >
      <div className="flex items-start justify-between mb-4">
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

      <div className="flex items-center justify-between gap-2">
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
    </motion.button>
  );
}

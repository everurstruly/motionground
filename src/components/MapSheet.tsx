import { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, LocateFixed, Navigation, Users, X } from 'lucide-react';
import { hubs, RideQueue } from '@/lib/mock-data';
import { VehiclePosition } from '@/stores/vehicle-tracking-store';
import LiveMap, { LiveMapHandle } from '@/components/LiveMap';
import {
  Drawer,
  DrawerContent,
  DrawerTitle,
} from '@/components/ui/drawer';
import { hapticTap } from '@/lib/haptics';

interface MapSheetProps {
  open: boolean;
  selectedHubId: string | null;
  destinationHubId: string | null;
  activeQueues: RideQueue[];
  onOpenChange: (open: boolean) => void;
  onSelectHubPin: (hubId: string) => void;
}

export default function MapSheet({
  open,
  selectedHubId,
  destinationHubId,
  activeQueues,
  onOpenChange,
  onSelectHubPin,
}: MapSheetProps) {
  const mapRef = useRef<LiveMapHandle>(null);
  const [selectedVehicle, setSelectedVehicle] = useState<VehiclePosition | null>(null);
  const currentHub = hubs.find((h) => h.id === selectedHubId);
  const destHub = hubs.find((h) => h.id === destinationHubId);

  const subtitle =
    currentHub && destHub
      ? `${currentHub.name} → ${destHub.name}`
      : currentHub
        ? currentHub.name
        : destHub
          ? `To ${destHub.name}`
          : 'All hubs';

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) setSelectedVehicle(null);
    onOpenChange(nextOpen);
  };

  return (
    <Drawer open={open} onOpenChange={handleOpenChange} handleOnly>
      <DrawerContent className="h-[85vh] bg-background border-0 rounded-t-[24px] flex flex-col overflow-hidden">
        {/* Sheet Header */}
        <div className="px-5 pt-3 pb-3 flex items-center justify-between shrink-0">
          <div>
            <DrawerTitle className="text-lg font-bold text-foreground">
              Live Map
            </DrawerTitle>
            <p className="text-xs text-muted-foreground mt-0.5">
              {subtitle} · Tap a hub to set pickup
            </p>
          </div>
          <button
            type="button"
            aria-label="Close map"
            onClick={() => {
              hapticTap();
              handleOpenChange(false);
            }}
            className="w-9 h-9 rounded-full bg-card flex items-center justify-center text-muted-foreground hover:text-foreground active:scale-95 transition-transform"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Interactive Map Container */}
        <div className="relative flex-1 mx-4 mb-4 rounded-2xl overflow-hidden bg-card">
          {open && (
            <LiveMap
              ref={mapRef}
              selectedHubId={selectedHubId}
              destinationHubId={destinationHubId}
              activeQueues={activeQueues}
              bottomPaddingPx={40}
              selectedVehicle={selectedVehicle}
              onSelectVehicle={setSelectedVehicle}
              onSelectHubPin={(hubId) => {
                setSelectedVehicle(null);
                onSelectHubPin(hubId);
              }}
            />
          )}

          {/* Single Recenter FAB */}
          <button
            type="button"
            onClick={() => mapRef.current?.recenter()}
            aria-label="Center on current location"
            className="absolute right-3 bottom-3 z-[500] w-11 h-11 rounded-full bg-card/95 backdrop-blur-md text-foreground shadow-[0_2px_8px_rgba(0,0,0,0.2)] flex items-center justify-center active:scale-95 transition-transform"
          >
            <LocateFixed className="w-[18px] h-[18px]" />
          </button>

          {/* Compact Vehicle Detail Card */}
          <AnimatePresence>
            {selectedVehicle && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: 0.16 }}
                className="absolute left-3 right-16 bottom-3 z-[500] bg-card/95 backdrop-blur-md rounded-2xl p-3.5 shadow-[0_4px_16px_rgba(0,0,0,0.24)]"
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-primary/15 text-primary flex items-center justify-center shrink-0">
                      <Navigation className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-foreground truncate">
                        To {selectedVehicle.destination}
                      </p>
                      <p className="text-xs text-muted-foreground tabular-nums">
                        {selectedVehicle.speed > 0
                          ? `${Math.round(selectedVehicle.speed)} km/h · Moving`
                          : 'Stationary'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label="Close vehicle details"
                    onClick={() => {
                      hapticTap();
                      setSelectedVehicle(null);
                    }}
                    className="w-7 h-7 rounded-full bg-secondary flex items-center justify-center text-muted-foreground shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="inline-flex items-center gap-1 text-xs font-medium bg-secondary rounded-full px-2.5 py-1 text-foreground">
                    <Users className="w-3 h-3 text-primary" />
                    {selectedVehicle.passengers.length}
                  </span>
                  {selectedVehicle.passengers.map((p) => (
                    <span
                      key={p.id}
                      className="text-xs bg-background/60 rounded-full px-2.5 py-1 text-muted-foreground"
                    >
                      {p.name}
                    </span>
                  ))}
                  <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground ml-auto">
                    <Clock className="w-3 h-3" />
                    {new Date(selectedVehicle.updatedAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </DrawerContent>
    </Drawer>
  );
}

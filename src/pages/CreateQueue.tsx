import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Check, ChevronDown, MapPin, Minus, Plus } from 'lucide-react';
import { hubs, VEHICLE_META, VEHICLE_OPTIONS, getVehicleLabel, type VehicleType } from '@/lib/mock-data';
import { useHubStore } from '@/stores/hub-store';
import { usePreferencesStore } from '@/stores/preferences-store';
import { Button } from '@/components/ui/button';
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from '@/components/ui/drawer';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { useRideCommitmentStore } from '@/stores/ride-commitment-store';
import { useHubProximity } from '@/hooks/use-hub-proximity';
import ProximityGate from '@/components/ProximityGate';
import VehicleIcon from '@/components/VehicleIcon';
import { hapticJoinRide, hapticTap } from '@/lib/haptics';

export default function CreateQueue() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { selectedHubId, destinationHubId } = useHubStore();
  const vehicleNaming = usePreferencesStore((s) => s.vehicleNaming);
  const { joinRide, addCreatedQueue } = useRideCommitmentStore();
  const currentHub = hubs.find(h => h.id === selectedHubId);
  const { isNearHub, distanceToHub, hub: proximityHub, loading: geoLoading, error: geoError, threshold } = useHubProximity(selectedHubId);
  const otherHubs = hubs.filter(h => h.id !== selectedHubId);
  const favouriteHubs = otherHubs.slice(0, 3);

  const [destHub, setDestHub] = useState(() =>
    destinationHubId && destinationHubId !== selectedHubId ? destinationHubId : ''
  );
  const [destSheetOpen, setDestSheetOpen] = useState(false);
  const [vehicle, setVehicle] = useState<VehicleType>('tricycle');
  const selectedDestHub = otherHubs.find((h) => h.id === destHub);
  const [seats, setSeats] = useState(VEHICLE_META.tricycle.maxSeats);
  const [cost, setCost] = useState(VEHICLE_META.tricycle.defaultFare);

  const handleVehicleChange = (value: VehicleType) => {
    setVehicle(value);
    setSeats(VEHICLE_META[value].maxSeats);
    setCost(VEHICLE_META[value].defaultFare);
  };

  const handleCreate = () => {
    if (!destHub) {
      toast({ title: 'Select a destination', variant: 'destructive' });
      return;
    }
    const destHubObj = hubs.find(h => h.id === destHub);
    const newQueueId = `q-new-${Date.now()}`;
    const newQueue = {
      id: newQueueId,
      origin_hub_id: selectedHubId || 'h1',
      dest_hub_id: destHub,
      captain_id: 'u-current',
      captain_name: 'You',
      captain_reliability: 4.5,
      vehicle_type: vehicle,
      max_seats: seats,
      status: 'OPEN' as const,
      created_at: new Date().toISOString(),
      total_cost: cost,
      destination_name: destHubObj?.name || 'Unknown',
      origin_name: currentHub?.name || 'Unknown',
      members: [{
        id: `m-new-${Date.now()}`,
        user_id: 'u-current',
        name: 'You',
        avatar: '',
        arrival_confirmed: false,
        status: 'active' as const,
        waitDeadline: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
      }],
    };
    addCreatedQueue(newQueue);
    hapticJoinRide();
    joinRide(newQueueId, newQueue.members);
    toast({ title: 'Ride created', description: 'Waiting for others to join...' });
    navigate('/rides');
  };

  return (
    <div className="min-h-screen bg-background pb-32">
      {/* Header */}
      <div className="px-5 pt-4 pb-3 sm:pt-5 top-safe">
        <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-muted-foreground mb-4">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
          <p className="text-sm text-muted-foreground">From {currentHub?.name || 'your location'}</p>
          <h1 className="text-3xl font-bold text-foreground mt-1">Start a ride</h1>
        </motion.div>
      </div>

      {/* Favourite Hubs */}
      <div className="mb-3">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3 px-5">
          Where to?
        </p>
        <div className="flex gap-2 overflow-x-auto py-1 px-5">
          {favouriteHubs.map(h => (
            <button
              key={h.id}
              onClick={() => setDestHub(h.id)}
              className={cn(
                'shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all bg-secondary text-secondary-foreground',
                destHub === h.id && 'ring-2 ring-primary bg-primary/10 text-primary'
              )}
            >
              {h.name}
            </button>
          ))}
        </div>
      </div>

      {/* Destination Sheet Trigger */}
      <div className="px-5 mb-6">
        <button
          type="button"
          onClick={() => {
            hapticTap();
            setDestSheetOpen(true);
          }}
          className="w-full rounded-2xl h-12 px-4 bg-card border border-border/50 flex items-center justify-between text-sm transition-colors active:scale-[0.99]"
        >
          <span className={cn(selectedDestHub ? 'text-foreground font-medium' : 'text-muted-foreground')}>
            {selectedDestHub ? selectedDestHub.name : 'Or choose another destination'}
          </span>
          <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />
        </button>
      </div>

      <Drawer open={destSheetOpen} onOpenChange={setDestSheetOpen}>
        <DrawerContent className="bg-background border-0 rounded-t-[24px] max-w-lg mx-auto">
          <DrawerHeader className="px-5 pt-3 pb-2 text-left">
            <DrawerTitle className="text-base font-bold tracking-tight text-foreground">
              Choose destination
            </DrawerTitle>
          </DrawerHeader>
          <div className="px-5 pb-7 max-h-[56vh] overflow-y-auto no-scrollbar divide-y divide-border/40">
            {otherHubs.map((hub) => {
              const isSelected = destHub === hub.id;
              return (
                <button
                  key={hub.id}
                  type="button"
                  onClick={() => {
                    hapticTap();
                    setDestHub(hub.id);
                    setDestSheetOpen(false);
                  }}
                  className="w-full min-h-[52px] flex items-center justify-between py-3 transition-colors active:opacity-75"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <MapPin
                      className={cn(
                        'w-4 h-4 shrink-0',
                        isSelected ? 'text-primary' : 'text-muted-foreground'
                      )}
                    />
                    <div className="text-left min-w-0">
                      <span
                        className={cn(
                          'font-medium text-sm block truncate',
                          isSelected ? 'text-primary font-semibold' : 'text-foreground'
                        )}
                      >
                        {hub.name}
                      </span>
                      <span className="text-xs text-muted-foreground tabular-nums">
                        {hub.active_queues} active ride{hub.active_queues !== 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>
                  {isSelected && <Check className="w-4 h-4 text-primary shrink-0" />}
                </button>
              );
            })}
          </div>
        </DrawerContent>
      </Drawer>

      {/* Vehicle */}
      <div className="px-5 mb-6">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">
          Vehicle
        </p>
        <div className="grid grid-cols-6 sm:grid-cols-5 gap-2.5">
          {VEHICLE_OPTIONS.map((option, idx) => {
            const selected = vehicle === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => handleVehicleChange(option.value)}
                className={cn(
                  'bg-card rounded-2xl p-3.5 text-center transition-colors active:scale-[0.98]',
                  idx < 3 ? 'col-span-2 sm:col-span-1' : 'col-span-3 sm:col-span-1',
                  selected && 'bg-primary/15 ring-1 ring-primary/40'
                )}
              >
                <VehicleIcon
                  vehicle={option.value}
                  className={cn(
                    'w-6 h-6 mx-auto mb-1.5',
                    selected ? 'text-primary' : 'text-muted-foreground'
                  )}
                />
                <p
                  className={cn(
                    'text-sm font-semibold truncate',
                    selected ? 'text-primary' : 'text-foreground'
                  )}
                >
                  {getVehicleLabel(option.value, vehicleNaming)}
                </p>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  {option.maxSeats} seats
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Seats Counter */}
      <div className="px-5 mb-6">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">
          Seats
        </p>
        <div className="bg-card rounded-2xl p-4 flex items-center justify-between">
          <button
            onClick={() => setSeats(Math.max(2, seats - 1))}
            className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-foreground transition-colors hover:bg-secondary/80"
          >
            <Minus className="w-5 h-5" />
          </button>
          <span className="text-2xl font-bold text-foreground">{seats}</span>
          <button
            onClick={() => setSeats(Math.min(14, seats + 1))}
            className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-foreground transition-colors hover:bg-secondary/80"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Total Cost */}
      <div className="px-5 mb-6">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">
          Total trip cost (₦)
        </p>
        <div className="bg-card rounded-2xl p-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setCost(Math.max(200, cost - 100))}
              className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-foreground transition-colors hover:bg-secondary/80"
            >
              <Minus className="w-5 h-5" />
            </button>
            <span className="text-4xl font-bold text-foreground">₦{cost.toLocaleString()}</span>
            <button
              onClick={() => setCost(cost + 100)}
              className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-foreground transition-colors hover:bg-secondary/80"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>
          <p className="text-xs text-muted-foreground text-center mt-2">This will be split between riders</p>
        </div>
      </div>

      {/* Proximity Gate */}
      <div className="px-5 mb-4">
        <ProximityGate
          isNearHub={isNearHub}
          distanceToHub={distanceToHub}
          loading={geoLoading}
          error={geoError}
          hubName={proximityHub?.name}
          threshold={threshold}
        />
      </div>

      {/* CTA */}
      <div className="fixed bottom-0 left-0 right-0 p-5 bg-background/95 backdrop-blur-xl border-t border-border/30">
        <Button onClick={handleCreate} disabled={!isNearHub} className="w-full h-14 rounded-2xl text-base font-semibold">
          Start ride
        </Button>
      </div>
    </div>
  );
}
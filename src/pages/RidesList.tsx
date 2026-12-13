import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowDownNarrowWide,
  ArrowUpDown,
  Check,
  ChevronDown,
  Clock,
  MapPin,
  Plus,
  RotateCcw,
} from 'lucide-react';
import {
  hubs,
  VEHICLE_OPTIONS,
  getQueueVehicle,
  getVehicleLabel,
  type VehicleType,
} from '@/lib/mock-data';
import { useHubStore } from '@/stores/hub-store';
import { useAutoHub } from '@/hooks/use-auto-hub';
import { useRideCommitmentStore } from '@/stores/ride-commitment-store';
import { usePreferencesStore } from '@/stores/preferences-store';
import { useAllQueues } from '@/hooks/use-ride-data';
import QueueCard from '@/components/QueueCard';
import YourRideCard from '@/components/YourRideCard';
import BottomNav from '@/components/BottomNav';
import SpatialRouteHero, { PickupOverrideDrawer } from '@/components/SpatialRouteHero';
import MapSheet from '@/components/MapSheet';
import VehicleIcon from '@/components/VehicleIcon';
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer';
import { cn } from '@/lib/utils';
import { hapticTap } from '@/lib/haptics';

type VehicleFilter = 'all' | VehicleType;
type SortMode = 'newest' | 'cheapest';

export default function RidesPage() {
  const navigate = useNavigate();
  const { destinationHubId, setDestinationHub } = useHubStore();
  const { selectedHubId, detecting, detectNearest, selectManualHub } = useAutoHub();
  const { activeRideId } = useRideCommitmentStore();
  const vehicleNaming = usePreferencesStore((s) => s.vehicleNaming);
  const { allQueues, activeQueues } = useAllQueues();

  const [vehicleFilter, setVehicleFilter] = useState<VehicleFilter>('all');
  const [sortMode, setSortMode] = useState<SortMode>('newest');
  const [vehicleSheetOpen, setVehicleSheetOpen] = useState(false);
  const [sortSheetOpen, setSortSheetOpen] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [pickupDrawerOpen, setPickupDrawerOpen] = useState(false);

  const currentHub = hubs.find((h) => h.id === selectedHubId) ?? null;

  const activeQueue = activeRideId
    ? allQueues.find((q) => q.id === activeRideId) || null
    : null;
  const isCommitted = !!activeQueue && ['OPEN', 'FULL', 'LOCKED'].includes(activeQueue.status);

  const filteredQueues = useMemo(() => {
    return activeQueues
      .filter((q) => vehicleFilter === 'all' || getQueueVehicle(q) === vehicleFilter)
      .sort((a, b) =>
        sortMode === 'cheapest'
          ? a.total_cost - b.total_cost
          : new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
  }, [activeQueues, vehicleFilter, sortMode]);

  const { matchingQueues, otherQueues } = useMemo(() => {
    const matches = (q: (typeof filteredQueues)[number]) => {
      const originOk = !selectedHubId || q.origin_hub_id === selectedHubId;
      const destOk = !destinationHubId || q.dest_hub_id === destinationHubId;
      return originOk && destOk;
    };

    const matched = filteredQueues.filter(matches);
    const others =
      selectedHubId || destinationHubId ? filteredQueues.filter((q) => !matches(q)) : [];

    return { matchingQueues: matched, otherQueues: others };
  }, [filteredQueues, selectedHubId, destinationHubId]);

  const hasActiveFilters = vehicleFilter !== 'all' || sortMode !== 'newest';

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="max-w-3xl mx-auto">
        {/* Header: Rides + quiet auto-detected location whisper + top-right New action */}
        <div className="px-5 pt-4 pb-4 sm:pt-5 top-safe flex items-start justify-between gap-4">
          <div className="min-w-0">
            <motion.h1
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18 }}
              className="text-3xl font-bold tracking-tight text-foreground leading-none"
            >
              Rides
            </motion.h1>

            {/* Explicit pickup hub selector — auto-detected, tappable to change */}
            <button
              type="button"
              onClick={() => {
                hapticTap();
                setPickupDrawerOpen(true);
              }}
              aria-label={currentHub ? `Pickup at ${currentHub.name}. Change pickup hub` : 'Pickup from any hub. Choose pickup hub'}
              className="mt-2 inline-flex items-center gap-1.5 text-[13px] active:opacity-70 transition-opacity max-w-full"
            >
              <MapPin
                className={cn(
                  'w-3.5 h-3.5 shrink-0',
                  currentHub ? 'text-primary' : 'text-muted-foreground',
                  detecting && 'animate-pulse'
                )}
              />
              {detecting ? (
                <span className="text-muted-foreground">Finding pickup…</span>
              ) : (
                <span className="inline-flex items-center gap-1 min-w-0">
                  <span className="text-muted-foreground shrink-0">Pickup:</span>
                  <span className="font-semibold text-foreground truncate">
                    {currentHub ? currentHub.name : 'Any hub'}
                  </span>
                </span>
              )}
              <ChevronDown className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
            </button>
          </div>

          {!isCommitted && (
            <button
              type="button"
              onClick={() => {
                hapticTap();
                navigate('/create-ride');
              }}
              aria-label="Start a new ride"
              className="h-10 px-4 rounded-full bg-primary text-primary-foreground text-sm font-semibold inline-flex items-center gap-1.5 shrink-0 active:scale-[0.97] transition-transform"
            >
              <Plus className="w-4 h-4" strokeWidth={2.5} />
              <span>New</span>
            </button>
          )}
        </div>

        {/* Unified Spatial Hero: Live Minimap seamlessly fused with "Where to?" */}
        <div className="px-5 mb-4">
          <SpatialRouteHero
            selectedHubId={selectedHubId}
            destinationHubId={destinationHubId}
            activeQueues={activeQueues}
            onSelectDestination={setDestinationHub}
            onOpenPickupPicker={() => setPickupDrawerOpen(true)}
            onExpandMap={() => setMapOpen(true)}
          />
        </div>

        {/* Single Filter Rail + quiet open count */}
        {!isCommitted && (
          <div className="px-5 mb-4 flex items-center gap-2 overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => {
                hapticTap();
                setVehicleSheetOpen(true);
              }}
              aria-label="Filter by vehicle type"
              className="h-9 px-3.5 rounded-full bg-card text-xs text-foreground inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors active:scale-[0.97] outline-none"
            >
              <VehicleIcon
                vehicle={vehicleFilter}
                className={cn(
                  'w-3.5 h-3.5 shrink-0',
                  vehicleFilter !== 'all' ? 'text-primary' : 'text-muted-foreground'
                )}
              />
              <span className="text-muted-foreground">Vehicle:</span>
              <span
                className={cn(
                  'font-semibold',
                  vehicleFilter !== 'all' ? 'text-primary' : 'text-foreground'
                )}
              >
                {vehicleFilter === 'all' ? 'All' : getVehicleLabel(vehicleFilter, vehicleNaming)}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => {
                hapticTap();
                setSortSheetOpen(true);
              }}
              aria-label="Sort rides"
              className="h-9 px-3.5 rounded-full bg-card text-xs text-foreground inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors active:scale-[0.97] outline-none"
            >
              <ArrowUpDown
                className={cn(
                  'w-3.5 h-3.5 shrink-0',
                  sortMode !== 'newest' ? 'text-primary' : 'text-muted-foreground'
                )}
              />
              <span className="text-muted-foreground">Sort:</span>
              <span
                className={cn(
                  'font-semibold',
                  sortMode !== 'newest' ? 'text-primary' : 'text-foreground'
                )}
              >
                {sortMode === 'newest' ? 'Newest' : 'Cheapest'}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
            </button>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  hapticTap();
                  setVehicleFilter('all');
                  setSortMode('newest');
                }}
                aria-label="Reset filters"
                className="h-9 px-3 rounded-full text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors active:scale-[0.97]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}

            <span className="ml-auto text-xs text-muted-foreground tabular-nums whitespace-nowrap pl-2 shrink-0">
              {matchingQueues.length} open
            </span>
          </div>
        )}

        {/* Rides List */}
        {isCommitted && activeQueue ? (
          <YourRideCard queue={activeQueue} />
        ) : (
          <div className="px-5">
            {matchingQueues.length === 0 ? (
              <div className="bg-card rounded-2xl p-8 text-center">
                <p className="text-sm font-medium text-foreground">
                  {destinationHubId ? 'No active rides on this route yet' : 'No active rides nearby'}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Tap New above to start one and split the fare.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {matchingQueues.map((q) => (
                  <QueueCard
                    key={q.id}
                    queue={q}
                    onClick={() => navigate(`/queue/${q.id}`)}
                  />
                ))}
              </div>
            )}

            {otherQueues.length > 0 && (
              <>
                <div className="flex items-center justify-between mb-3 mt-7">
                  <h2 className="text-xs font-medium text-muted-foreground uppercase tracking-wider tabular-nums">
                    {otherQueues.length} ride{otherQueues.length !== 1 ? 's' : ''} on other routes
                  </h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 opacity-80">
                  {otherQueues.map((q) => (
                    <QueueCard
                      key={q.id}
                      queue={q}
                      onClick={() => navigate(`/queue/${q.id}`)}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Vehicle Filter Bottom Sheet */}
      <Drawer open={vehicleSheetOpen} onOpenChange={setVehicleSheetOpen}>
        <DrawerContent className="bg-background border-0 rounded-t-[24px] max-w-lg mx-auto">
          <DrawerHeader className="px-5 pt-3 pb-3 flex flex-row items-baseline justify-between space-y-0">
            <DrawerTitle className="text-base font-bold tracking-tight text-foreground">
              Vehicle
            </DrawerTitle>
            <span className="text-xs text-muted-foreground tabular-nums">
              {activeQueues.length} open
            </span>
          </DrawerHeader>
          <div className="px-5 pb-7 grid grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => {
                hapticTap();
                setVehicleFilter('all');
                setVehicleSheetOpen(false);
              }}
              className={cn(
                'relative flex flex-col items-center justify-center rounded-2xl px-2 py-4 min-h-[92px] transition-all active:scale-[0.97]',
                vehicleFilter === 'all'
                  ? 'bg-primary/15 ring-1 ring-primary'
                  : 'bg-card hover:bg-secondary/70'
              )}
            >
              {vehicleFilter === 'all' && (
                <Check className="w-3.5 h-3.5 text-primary absolute top-2.5 right-2.5" strokeWidth={2.5} />
              )}
              <VehicleIcon
                vehicle="all"
                allAsGrid
                className={cn(
                  'w-6 h-6 mb-2',
                  vehicleFilter === 'all' ? 'text-primary' : 'text-muted-foreground'
                )}
              />
              <span
                className={cn(
                  'text-[13px] font-semibold leading-tight',
                  vehicleFilter === 'all' ? 'text-primary' : 'text-foreground'
                )}
              >
                All
              </span>
              <span className="text-[11px] text-muted-foreground mt-0.5">Any type</span>
            </button>

            {VEHICLE_OPTIONS.map((option) => {
              const isSelected = vehicleFilter === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => {
                    hapticTap();
                    setVehicleFilter(option.value);
                    setVehicleSheetOpen(false);
                  }}
                  className={cn(
                    'relative flex flex-col items-center justify-center rounded-2xl px-2 py-4 min-h-[92px] transition-all active:scale-[0.97]',
                    isSelected
                      ? 'bg-primary/15 ring-1 ring-primary'
                      : 'bg-card hover:bg-secondary/70'
                  )}
                >
                  {isSelected && (
                    <Check className="w-3.5 h-3.5 text-primary absolute top-2.5 right-2.5" strokeWidth={2.5} />
                  )}
                  <VehicleIcon
                    vehicle={option.value}
                    className={cn(
                      'w-6 h-6 mb-2',
                      isSelected ? 'text-primary' : 'text-muted-foreground'
                    )}
                  />
                  <span
                    className={cn(
                      'text-[13px] font-semibold leading-tight truncate max-w-full',
                      isSelected ? 'text-primary' : 'text-foreground'
                    )}
                  >
                    {getVehicleLabel(option.value, vehicleNaming)}
                  </span>
                  <span className="text-[11px] text-muted-foreground mt-0.5 tabular-nums">
                    {option.maxSeats} seats
                  </span>
                </button>
              );
            })}
          </div>
        </DrawerContent>
      </Drawer>

      {/* Sort Bottom Sheet */}
      <Drawer open={sortSheetOpen} onOpenChange={setSortSheetOpen}>
        <DrawerContent className="bg-background border-0 rounded-t-[24px] max-w-lg mx-auto">
          <DrawerHeader className="px-5 pt-3 pb-3 text-left">
            <DrawerTitle className="text-base font-bold tracking-tight text-foreground">
              Sort rides
            </DrawerTitle>
          </DrawerHeader>
          <div className="px-5 pb-7 grid grid-cols-2 gap-2.5">
            {([
              {
                mode: 'newest' as SortMode,
                label: 'Newest',
                description: 'Latest started first',
                icon: Clock,
              },
              {
                mode: 'cheapest' as SortMode,
                label: 'Cheapest',
                description: 'Lowest fare first',
                icon: ArrowDownNarrowWide,
              },
            ]).map(({ mode, label, description, icon: Icon }) => {
              const isSelected = sortMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => {
                    hapticTap();
                    setSortMode(mode);
                    setSortSheetOpen(false);
                  }}
                  className={cn(
                    'relative flex flex-col items-start rounded-2xl p-4 min-h-[88px] text-left transition-all active:scale-[0.97]',
                    isSelected
                      ? 'bg-primary/15 ring-1 ring-primary'
                      : 'bg-card hover:bg-secondary/70'
                  )}
                >
                  {isSelected && (
                    <Check className="w-3.5 h-3.5 text-primary absolute top-3 right-3" strokeWidth={2.5} />
                  )}
                  <Icon
                    className={cn(
                      'w-5 h-5 mb-2.5',
                      isSelected ? 'text-primary' : 'text-muted-foreground'
                    )}
                  />
                  <span
                    className={cn(
                      'text-sm font-semibold leading-tight',
                      isSelected ? 'text-primary' : 'text-foreground'
                    )}
                  >
                    {label}
                  </span>
                  <span className="text-[11px] text-muted-foreground mt-0.5">{description}</span>
                </button>
              );
            })}
          </div>
        </DrawerContent>
      </Drawer>

      {/* Pickup override drawer (10% edge case when user wants to change detected pickup) */}
      <PickupOverrideDrawer
        open={pickupDrawerOpen}
        onOpenChange={setPickupDrawerOpen}
        selectedHubId={selectedHubId}
        detecting={detecting}
        onDetectNearest={() => detectNearest(true)}
        onSelectHub={selectManualHub}
      />

      {/* Expanded Interactive Map Bottom Sheet */}
      <MapSheet
        open={mapOpen}
        selectedHubId={selectedHubId}
        destinationHubId={destinationHubId}
        activeQueues={activeQueues}
        onOpenChange={setMapOpen}
        onSelectHubPin={(hubId) => {
          selectManualHub(hubId);
          setMapOpen(false);
        }}
      />

      <BottomNav />
    </div>
  );
}

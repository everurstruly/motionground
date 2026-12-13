import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  ArrowRight,
  Check,
  Compass,
  LocateFixed,
  MapPin,
  Maximize2,
  Search,
  X,
} from 'lucide-react';
import { hubs, RideQueue } from '@/lib/mock-data';
import { useVehicleTrackingStore, VehiclePosition } from '@/stores/vehicle-tracking-store';
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer';
import { cn } from '@/lib/utils';
import { hapticTap } from '@/lib/haptics';

const CAMPUS_CENTER: [number, number] = [7.3032, 5.1386];

const SEED_VEHICLES: VehiclePosition[] = [
  {
    id: 'v1',
    lat: 7.3048,
    lng: 5.1382,
    heading: 185,
    speed: 26,
    passengers: [
      { id: 'p1', name: 'Chidi A.' },
      { id: 'p2', name: 'Aisha B.' },
    ],
    destination: 'South Gate',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'v2',
    lat: 7.3016,
    lng: 5.1362,
    heading: 42,
    speed: 18,
    passengers: [
      { id: 'p3', name: 'Emeka O.' },
      { id: 'p4', name: 'Funke D.' },
      { id: 'p5', name: 'Bola K.' },
    ],
    destination: 'North Gate',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'v3',
    lat: 7.3056,
    lng: 5.1404,
    heading: 260,
    speed: 31,
    passengers: [{ id: 'p6', name: 'Sade M.' }],
    destination: 'Main Cafeteria',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'v4',
    lat: 7.3022,
    lng: 5.1398,
    heading: 110,
    speed: 14,
    passengers: [
      { id: 'p7', name: 'Tunde R.' },
      { id: 'p8', name: 'Ngozi E.' },
    ],
    destination: 'South Gate',
    updatedAt: new Date().toISOString(),
  },
];

function createMiniVehicleIcon() {
  return L.divIcon({
    className: 'mg-mini-vehicle',
    html: `<div style="
      width: 9px;
      height: 9px;
      border-radius: 9999px;
      background: hsl(145, 72%, 50%);
      box-shadow: 0 0 0 3px hsla(145, 72%, 50%, 0.24);
    "></div>`,
    iconSize: [9, 9],
    iconAnchor: [4.5, 4.5],
  });
}

function createMiniHubIcon(role: 'origin' | 'destination' | 'default') {
  const size = role === 'default' ? 7 : 10;
  const bg =
    role === 'origin'
      ? 'hsl(145, 72%, 50%)'
      : role === 'destination'
        ? 'hsl(0, 0%, 98%)'
        : 'hsl(38, 92%, 50%)';
  const radius = role === 'destination' ? '3px' : '9999px';
  const shadow =
    role === 'origin'
      ? '0 0 0 4px hsla(145, 72%, 50%, 0.26)'
      : role === 'destination'
        ? '0 0 0 4px rgba(255, 255, 255, 0.18)'
        : 'none';

  return L.divIcon({
    className: 'mg-mini-hub',
    html: `<div style="
      width: ${size}px;
      height: ${size}px;
      border-radius: ${radius};
      background: ${bg};
      box-shadow: ${shadow};
    "></div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

interface SpatialRouteHeroProps {
  selectedHubId: string | null;
  destinationHubId: string | null;
  activeQueues: RideQueue[];
  onSelectDestination: (hubId: string | null) => void;
  onOpenPickupPicker: () => void;
  onExpandMap: () => void;
}

export default function SpatialRouteHero({
  selectedHubId,
  destinationHubId,
  activeQueues,
  onSelectDestination,
  onOpenPickupPicker,
  onExpandMap,
}: SpatialRouteHeroProps) {
  const { vehicles, setVehicles } = useVehicleTrackingStore();
  const [destDrawerOpen, setDestDrawerOpen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const vehicleMarkersRef = useRef<Map<string, L.Marker>>(new Map());
  const hubMarkersRef = useRef<Map<string, L.Marker>>(new Map());
  const routeLineRef = useRef<L.Polyline | null>(null);

  const fromHub = hubs.find((h) => h.id === selectedHubId) ?? null;
  const toHub = hubs.find((h) => h.id === destinationHubId) ?? null;

  useEffect(() => {
    if (useVehicleTrackingStore.getState().vehicles.length === 0) {
      setVehicles(SEED_VEHICLES);
    }
  }, [setVehicles]);

  // Initialize calm non-interactive map preview (never blocks vertical scrolling)
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const initialCenter: [number, number] = fromHub
      ? [fromHub.lat, fromHub.lng]
      : CAMPUS_CENTER;

    const map = L.map(containerRef.current, {
      center: initialCenter,
      zoom: 15,
      zoomControl: false,
      attributionControl: false,
      dragging: false,
      scrollWheelZoom: false,
      doubleClickZoom: false,
      touchZoom: false,
      boxZoom: false,
      keyboard: false,
    });

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
    }).addTo(map);

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync hub markers, dashed corridor arc, and camera framing
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (routeLineRef.current) {
      routeLineRef.current.remove();
      routeLineRef.current = null;
    }

    const origin = hubs.find((h) => h.id === selectedHubId);
    const dest = hubs.find((h) => h.id === destinationHubId);

    if (origin && dest) {
      routeLineRef.current = L.polyline(
        [
          [origin.lat, origin.lng],
          [dest.lat, dest.lng],
        ],
        {
          color: 'hsl(145, 72%, 50%)',
          weight: 2.5,
          opacity: 0.9,
          dashArray: '5 6',
          lineCap: 'round',
        }
      ).addTo(map);

      map.fitBounds(
        L.latLngBounds([
          [origin.lat, origin.lng],
          [dest.lat, dest.lng],
        ]),
        { padding: [26, 26], maxZoom: 15, animate: true }
      );
    } else if (origin) {
      map.flyTo([origin.lat, origin.lng], 15, { duration: 0.5 });
    } else if (dest) {
      map.flyTo([dest.lat, dest.lng], 15, { duration: 0.5 });
    } else {
      map.flyTo(CAMPUS_CENTER, 14, { duration: 0.5 });
    }

    hubs.forEach((h) => {
      const role: 'origin' | 'destination' | 'default' =
        h.id === selectedHubId
          ? 'origin'
          : h.id === destinationHubId
            ? 'destination'
            : 'default';
      const icon = createMiniHubIcon(role);
      const existing = hubMarkersRef.current.get(h.id);
      if (existing) {
        existing.setIcon(icon);
      } else {
        const marker = L.marker([h.lat, h.lng], { icon, interactive: false }).addTo(map);
        hubMarkersRef.current.set(h.id, marker);
      }
    });
  }, [selectedHubId, destinationHubId]);

  // Sync live vehicles
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const icon = createMiniVehicleIcon();
    const currentIds = new Set(vehicles.map((v) => v.id));

    vehicleMarkersRef.current.forEach((marker, id) => {
      if (!currentIds.has(id)) {
        marker.remove();
        vehicleMarkersRef.current.delete(id);
      }
    });

    vehicles.forEach((v) => {
      const existing = vehicleMarkersRef.current.get(v.id);
      if (existing) {
        existing.setLatLng([v.lat, v.lng]);
      } else {
        const marker = L.marker([v.lat, v.lng], {
          icon,
          interactive: false,
          zIndexOffset: 200,
        }).addTo(map);
        vehicleMarkersRef.current.set(v.id, marker);
      }
    });
  }, [vehicles]);

  // Live open ride count for each destination from the active pickup hub
  const destinationCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const h of hubs) counts.set(h.id, 0);
    for (const q of activeQueues) {
      if (q.status !== 'OPEN' && q.status !== 'FULL') continue;
      if (!selectedHubId || q.origin_hub_id === selectedHubId) {
        counts.set(q.dest_hub_id, (counts.get(q.dest_hub_id) ?? 0) + 1);
      }
    }
    return counts;
  }, [activeQueues, selectedHubId]);

  const destinationOptions = useMemo(
    () => hubs.filter((h) => h.id !== selectedHubId),
    [selectedHubId]
  );

  return (
    <>
      {/* Single unified Spatial Hero surface: Live Minimap seamlessly fused into the "Where to?" dock */}
      <div className="rounded-2xl overflow-hidden bg-card">
        {/* Top half: Live Minimap preview */}
        <button
          type="button"
          onClick={() => {
            hapticTap();
            onExpandMap();
          }}
          aria-label="Expand live map"
          className="group relative w-full h-32 block overflow-hidden text-left active:opacity-95 transition-opacity"
        >
          <div ref={containerRef} className="pointer-events-none absolute inset-0 z-0" />
          {/* Gentle fade into the fused dock below */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-card via-card/40 to-transparent z-10" />

          {/* Subtle expand icon top-right */}
          <span className="absolute top-2.5 right-2.5 z-20 w-8 h-8 rounded-full bg-background/70 backdrop-blur-md text-foreground flex items-center justify-center group-hover:scale-105 transition-transform">
            <Maximize2 className="w-3.5 h-3.5" />
          </span>
        </button>

        {/* Fused bottom dock: the single question a rider actually came to answer */}
        <div className="px-4 py-3 flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              hapticTap();
              setDestDrawerOpen(true);
            }}
            className="flex-1 min-w-0 flex items-center gap-3 text-left active:opacity-75 transition-opacity"
          >
            <span
              className={cn(
                'w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-colors',
                toHub
                  ? 'bg-primary/15 text-primary'
                  : 'bg-secondary text-foreground'
              )}
            >
              {toHub ? <ArrowRight className="w-4 h-4" /> : <Search className="w-4 h-4" />}
            </span>

            <div className="min-w-0">
              {toHub ? (
                <>
                  <span className="block text-[11px] font-medium text-muted-foreground leading-none">
                    Heading to
                  </span>
                  <span className="block text-[15px] font-bold tracking-tight text-foreground truncate mt-1 leading-tight">
                    {toHub.name}
                  </span>
                </>
              ) : (
                <>
                  <span className="block text-[15px] font-semibold tracking-tight text-foreground leading-tight">
                    Where to?
                  </span>
                  <span className="block text-xs text-muted-foreground truncate mt-0.5">
                    {fromHub ? `Rides departing ${fromHub.name}` : 'Filter rides by destination'}
                  </span>
                </>
              )}
            </div>
          </button>

          {toHub && (
            <button
              type="button"
              aria-label="Clear destination"
              onClick={() => {
                hapticTap();
                onSelectDestination(null);
              }}
              className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground active:scale-95 transition-all shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Destination Picker Sheet */}
      <Drawer open={destDrawerOpen} onOpenChange={setDestDrawerOpen}>
        <DrawerContent className="bg-background border-0 rounded-t-[24px]">
          <DrawerHeader className="px-5 pt-3 pb-2 text-left">
            <DrawerTitle className="text-lg font-bold tracking-tight text-foreground">
              Where to?
            </DrawerTitle>
            {/* Pickup context with 1-tap override */}
            <div className="flex items-center justify-between pt-1">
              <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                <span>
                  Pickup:{' '}
                  <strong className="font-semibold text-foreground">
                    {fromHub ? fromHub.name : 'Any hub'}
                  </strong>
                </span>
              </span>
              <button
                type="button"
                onClick={() => {
                  hapticTap();
                  setDestDrawerOpen(false);
                  setTimeout(() => onOpenPickupPicker(), 160);
                }}
                className="text-xs font-semibold text-primary active:opacity-70 transition-opacity"
              >
                Change
              </button>
            </div>
          </DrawerHeader>

          <div className="px-5 pb-8 pt-2 space-y-1.5 max-h-[56vh] overflow-y-auto">
            {/* Anywhere option */}
            <button
              type="button"
              onClick={() => {
                hapticTap();
                onSelectDestination(null);
                setDestDrawerOpen(false);
              }}
              className={cn(
                'w-full min-h-[54px] flex items-center justify-between px-3.5 py-2.5 rounded-2xl transition-colors active:scale-[0.99]',
                !destinationHubId ? 'bg-primary/15' : 'bg-card hover:bg-secondary/60'
              )}
            >
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    'w-9 h-9 rounded-full flex items-center justify-center shrink-0',
                    !destinationHubId
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-secondary text-muted-foreground'
                  )}
                >
                  <Compass className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <span className="font-semibold text-sm block text-foreground">
                    Anywhere
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Show all rides{fromHub ? ` from ${fromHub.name}` : ''}
                  </span>
                </div>
              </div>
              {!destinationHubId && <Check className="w-4 h-4 text-primary shrink-0" />}
            </button>

            {destinationOptions.map((hub) => {
              const isSelected = destinationHubId === hub.id;
              const openCount = destinationCounts.get(hub.id) ?? 0;

              return (
                <button
                  key={hub.id}
                  type="button"
                  onClick={() => {
                    hapticTap();
                    onSelectDestination(hub.id);
                    setDestDrawerOpen(false);
                  }}
                  className={cn(
                    'w-full min-h-[54px] flex items-center justify-between px-3.5 py-2.5 rounded-2xl transition-colors active:scale-[0.99]',
                    isSelected ? 'bg-primary/15' : 'bg-card hover:bg-secondary/60'
                  )}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={cn(
                        'w-9 h-9 rounded-full flex items-center justify-center shrink-0',
                        isSelected
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-secondary text-muted-foreground'
                      )}
                    >
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div className="text-left min-w-0">
                      <span className="font-semibold text-sm block text-foreground truncate">
                        {hub.name}
                      </span>
                      <span className="text-xs text-muted-foreground tabular-nums">
                        {openCount > 0
                          ? `${openCount} open ride${openCount !== 1 ? 's' : ''}`
                          : 'Start the first ride'}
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
    </>
  );
}

interface PickupOverrideDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedHubId: string | null;
  detecting: boolean;
  onDetectNearest: () => void;
  onSelectHub: (hubId: string | null) => void;
}

export function PickupOverrideDrawer({
  open,
  onOpenChange,
  selectedHubId,
  detecting,
  onDetectNearest,
  onSelectHub,
}: PickupOverrideDrawerProps) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="bg-background border-0 rounded-t-[24px]">
        <DrawerHeader className="px-5 pt-3 pb-2 text-left">
          <DrawerTitle className="text-lg font-bold tracking-tight text-foreground">
            Your pickup hub
          </DrawerTitle>
          <p className="text-xs text-muted-foreground">
            We detect your nearest hub automatically, or pick another below.
          </p>
        </DrawerHeader>

        <div className="px-5 pb-8 pt-1.5 space-y-1.5 max-h-[56vh] overflow-y-auto">
          <button
            type="button"
            onClick={() => {
              hapticTap();
              onDetectNearest();
              onOpenChange(false);
            }}
            className="w-full min-h-[54px] flex items-center gap-3 px-3.5 py-2.5 rounded-2xl bg-card hover:bg-secondary/60 active:scale-[0.99] transition-all text-left"
          >
            <div className="w-9 h-9 rounded-full bg-primary/15 text-primary flex items-center justify-center shrink-0">
              <LocateFixed className={cn('w-4 h-4', detecting && 'animate-spin')} />
            </div>
            <div>
              <span className="font-semibold text-sm block text-foreground">
                Use my current location
              </span>
              <span className="text-xs text-muted-foreground">
                Snap to the closest hub automatically
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              hapticTap();
              onSelectHub(null);
              onOpenChange(false);
            }}
            className={cn(
              'w-full min-h-[54px] flex items-center justify-between px-3.5 py-2.5 rounded-2xl transition-colors active:scale-[0.99]',
              !selectedHubId ? 'bg-primary/15' : 'bg-card hover:bg-secondary/60'
            )}
          >
            <div className="flex items-center gap-3">
              <div
                className={cn(
                  'w-9 h-9 rounded-full flex items-center justify-center shrink-0',
                  !selectedHubId
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-secondary text-muted-foreground'
                )}
              >
                <Compass className="w-4 h-4" />
              </div>
              <div className="text-left">
                <span className="font-semibold text-sm block text-foreground">All hubs</span>
                <span className="text-xs text-muted-foreground">Show rides across campus</span>
              </div>
            </div>
            {!selectedHubId && <Check className="w-4 h-4 text-primary shrink-0" />}
          </button>

          {hubs.map((hub) => {
            const isSelected = selectedHubId === hub.id;
            return (
              <button
                key={hub.id}
                type="button"
                onClick={() => {
                  hapticTap();
                  onSelectHub(hub.id);
                  onOpenChange(false);
                }}
                className={cn(
                  'w-full min-h-[54px] flex items-center justify-between px-3.5 py-2.5 rounded-2xl transition-colors active:scale-[0.99]',
                  isSelected ? 'bg-primary/15' : 'bg-card hover:bg-secondary/60'
                )}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={cn(
                      'w-9 h-9 rounded-full flex items-center justify-center shrink-0',
                      isSelected
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-secondary text-muted-foreground'
                    )}
                  >
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div className="text-left min-w-0">
                    <span className="font-semibold text-sm block text-foreground truncate">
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
  );
}

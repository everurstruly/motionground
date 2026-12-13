import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { hubs, RideQueue } from '@/lib/mock-data';
import { useVehicleTrackingStore, VehiclePosition } from '@/stores/vehicle-tracking-store';
import { hapticTap } from '@/lib/haptics';

const CAMPUS_CENTER: [number, number] = [7.3032, 5.1386];

const MOCK_VEHICLES: VehiclePosition[] = [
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

export interface LiveMapHandle {
  recenter: () => void;
}

interface LiveMapProps {
  selectedHubId: string | null;
  destinationHubId: string | null;
  activeQueues: RideQueue[];
  bottomPaddingPx: number;
  selectedVehicle: VehiclePosition | null;
  onSelectVehicle: (vehicle: VehiclePosition | null) => void;
  onSelectHubPin: (hubId: string) => void;
  onMapTap?: () => void;
}

/**
 * Moving vehicle marker: directional emerald pointer with passenger count
 * and forward motion chevron so active transit stands apart from stationary seat-finders.
 */
function createVehicleIcon(passengerCount: number, heading: number, speed: number, isSelected: boolean) {
  const isMoving = speed > 0;
  const size = isSelected ? 34 : 28;
  const box = size + 16;

  return L.divIcon({
    className: 'mg-vehicle-marker',
    html: `
      <div style="
        width: ${box}px;
        height: ${box}px;
        display: flex;
        align-items: center;
        justify-content: center;
        position: relative;
      ">
        <div style="
          position: absolute;
          inset: 0;
          transform: rotate(${heading}deg);
          display: flex;
          align-items: flex-start;
          justify-content: center;
          transition: transform 0.8s ease;
        ">
          ${
            isMoving
              ? `<div style="
                  width: 0;
                  height: 0;
                  margin-top: 1px;
                  border-left: 5px solid transparent;
                  border-right: 5px solid transparent;
                  border-bottom: 8px solid hsl(145, 72%, 50%);
                  filter: drop-shadow(0 1px 2px rgba(0,0,0,0.28));
                "></div>`
              : ''
          }
        </div>
        <div style="
          width: ${size}px;
          height: ${size}px;
          border-radius: 9999px;
          background: hsl(145, 72%, 50%);
          color: hsl(220, 20%, 7%);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 1px;
          font-family: Inter, system-ui, sans-serif;
          font-weight: 800;
          font-size: ${isSelected ? 12 : 11}px;
          box-shadow: ${
            isSelected
              ? '0 0 0 5px hsla(145, 72%, 50%, 0.2), 0 4px 12px rgba(0,0,0,0.28)'
              : '0 2px 8px rgba(0,0,0,0.24)'
          };
          position: relative;
          z-index: 2;
        ">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;">
            <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/>
            <circle cx="7" cy="17" r="2"/>
            <circle cx="17" cy="17" r="2"/>
          </svg>
          <span>${passengerCount}</span>
        </div>
      </div>
    `,
    iconSize: [box, box],
    iconAnchor: [box / 2, box / 2],
  });
}

/**
 * Seat-finder hub marker: stationary dark tonal pill with open-seat / waiting-rider signal.
 * Clearly communicates origin/destination role + people looking for seats at that hub.
 */
function createHubSeatFinderIcon(
  name: string,
  seatFinderCount: number,
  openQueueCount: number,
  role: 'origin' | 'destination' | 'default'
) {
  const shortName = name.length > 15 ? `${name.slice(0, 14)}…` : name;
  const dotBg =
    role === 'origin'
      ? 'hsl(145, 72%, 50%)'
      : role === 'destination'
        ? 'hsl(0, 0%, 98%)'
        : openQueueCount > 0
          ? 'hsl(38, 92%, 50%)'
          : 'hsl(220, 10%, 55%)';

  const dotShape = role === 'destination' ? 'border-radius: 3px;' : 'border-radius: 9999px;';

  const pillBg =
    role === 'origin'
      ? 'hsl(220, 18%, 14%)'
      : role === 'destination'
        ? 'hsl(220, 18%, 15%)'
        : 'hsl(220, 18%, 11%)';

  const badgeHtml =
    seatFinderCount > 0
      ? `<span style="
          display: inline-flex;
          align-items: center;
          gap: 3px;
          padding: 2px 6px;
          border-radius: 9999px;
          background: ${role === 'origin' ? 'hsla(145, 72%, 50%, 0.18)' : 'hsla(38, 92%, 50%, 0.16)'};
          color: ${role === 'origin' ? 'hsl(145, 72%, 55%)' : 'hsl(38, 92%, 60%)'};
          font-size: 10px;
          font-weight: 700;
          line-height: 1;
          white-space: nowrap;
        ">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
            <circle cx="9" cy="7" r="4"/>
            <path d="M22 21v-2a4 4 0 0 0-3-3.87"/>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
          </svg>
          ${seatFinderCount}
        </span>`
      : '';

  return L.divIcon({
    className: 'mg-hub-marker',
    html: `
      <div style="
        display: flex;
        flex-direction: column;
        align-items: center;
        transform: translate(-50%, -100%);
        pointer-events: auto;
      ">
        <div style="
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 10px;
          border-radius: 9999px;
          background: ${pillBg};
          color: hsl(0, 0%, 98%);
          font-family: Inter, system-ui, sans-serif;
          font-size: 11px;
          font-weight: 600;
          white-space: nowrap;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2), 0 6px 16px rgba(0, 0, 0, 0.16);
        ">
          <span style="
            width: 8px;
            height: 8px;
            ${dotShape}
            background: ${dotBg};
            flex-shrink: 0;
            box-shadow: ${role === 'origin' ? '0 0 0 3px hsla(145, 72%, 50%, 0.2)' : 'none'};
          "></span>
          <span>${shortName}</span>
          ${badgeHtml}
        </div>
        <div style="
          width: 2px;
          height: 8px;
          background: ${dotBg};
          opacity: 0.7;
        "></div>
        <div style="
          width: 8px;
          height: 8px;
          ${dotShape}
          background: ${dotBg};
          box-shadow: 0 0 0 3px rgba(0, 0, 0, 0.2);
        "></div>
      </div>
    `,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
}

function createUserLocationIcon() {
  return L.divIcon({
    className: 'mg-user-marker',
    html: `
      <div style="
        width: 22px;
        height: 22px;
        display: flex;
        align-items: center;
        justify-content: center;
        position: relative;
      ">
        <div style="
          position: absolute;
          inset: 0;
          border-radius: 9999px;
          background: hsla(212, 100%, 60%, 0.28);
        "></div>
        <div style="
          width: 11px;
          height: 11px;
          border-radius: 9999px;
          background: hsl(212, 100%, 60%);
          box-shadow: 0 0 0 2.5px hsl(0, 0%, 100%), 0 2px 8px rgba(0,0,0,0.45);
          position: relative;
        "></div>
      </div>
    `,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
  });
}

function useSimulatedMovement() {
  const { setVehicles, updateVehicle } = useVehicleTrackingStore();

  useEffect(() => {
    const current = useVehicleTrackingStore.getState().vehicles;
    if (current.length === 0) {
      setVehicles(MOCK_VEHICLES);
    }
  }, [setVehicles]);

  useEffect(() => {
    const interval = setInterval(() => {
      const { vehicles } = useVehicleTrackingStore.getState();
      vehicles.forEach((v) => {
        if (v.speed > 0) {
          const jitter = () => (Math.random() - 0.5) * 0.00035;
          updateVehicle(v.id, {
            lat: v.lat + jitter(),
            lng: v.lng + jitter(),
            heading: (v.heading + (Math.random() - 0.5) * 24 + 360) % 360,
          });
        }
      });
    }, 3000);
    return () => clearInterval(interval);
  }, [updateVehicle]);
}

const LiveMap = forwardRef<LiveMapHandle, LiveMapProps>(function LiveMap(
  {
    selectedHubId,
    destinationHubId,
    activeQueues,
    bottomPaddingPx,
    selectedVehicle,
    onSelectVehicle,
    onSelectHubPin,
    onMapTap,
  },
  ref
) {
  const { vehicles } = useVehicleTrackingStore();
  const [userCoords, setUserCoords] = useState<[number, number] | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const vehicleMarkersRef = useRef<Map<string, L.Marker>>(new Map());
  const hubMarkersRef = useRef<Map<string, L.Marker>>(new Map());
  const routeLineRef = useRef<L.Polyline | null>(null);
  const userMarkerRef = useRef<L.Marker | null>(null);

  const onSelectVehicleRef = useRef(onSelectVehicle);
  const onSelectHubPinRef = useRef(onSelectHubPin);
  const onMapTapRef = useRef(onMapTap);
  onSelectVehicleRef.current = onSelectVehicle;
  onSelectHubPinRef.current = onSelectHubPin;
  onMapTapRef.current = onMapTap;

  useSimulatedMovement();

  // Compute seat-finder counts per hub (active riders looking for seats at each origin hub)
  const hubStats = useMemo(() => {
    const stats = new Map<string, { queueCount: number; seatFinders: number }>();
    for (const h of hubs) {
      stats.set(h.id, { queueCount: 0, seatFinders: 0 });
    }
    for (const q of activeQueues) {
      if (q.status !== 'OPEN' && q.status !== 'FULL') continue;
      const entry = stats.get(q.origin_hub_id) ?? { queueCount: 0, seatFinders: 0 };
      entry.queueCount += 1;
      entry.seatFinders += q.members.filter((m) => m.status === 'active').length;
      stats.set(q.origin_hub_id, entry);
    }
    return stats;
  }, [activeQueues]);

  // Helper: fly map so target coordinates sit nicely in the visible window above the bottom sheet
  const focusPoint = (lat: number, lng: number, zoom = 16) => {
    const map = mapRef.current;
    if (!map) return;
    const targetPoint = map.project([lat, lng], zoom);
    // Shift map center downward in screen space so the pin appears higher up (above the sheet)
    const offsetY = Math.max(0, bottomPaddingPx - 90) * 0.42;
    const adjustedCenter = map.unproject(L.point(targetPoint.x, targetPoint.y + offsetY), zoom);
    map.flyTo(adjustedCenter, zoom, { duration: 0.65, easeLinearity: 0.25 });
  };

  useImperativeHandle(ref, () => ({
    recenter: () => {
      hapticTap();
      const map = mapRef.current;
      if (!map) return;

      const fallbackRecenter = () => {
        const originHub = hubs.find((h) => h.id === selectedHubId);
        const destHub = hubs.find((h) => h.id === destinationHubId);
        if (originHub && destHub) {
          const bounds = L.latLngBounds([
            [originHub.lat, originHub.lng],
            [destHub.lat, destHub.lng],
          ]);
          map.fitBounds(bounds, {
            paddingTopLeft: [48, 150],
            paddingBottomRight: [48, Math.max(120, bottomPaddingPx + 40)],
            maxZoom: 16,
            animate: true,
          });
        } else if (originHub) {
          focusPoint(originHub.lat, originHub.lng, 16);
        } else {
          focusPoint(CAMPUS_CENTER[0], CAMPUS_CENTER[1], 15);
        }
      };

      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const coords: [number, number] = [pos.coords.latitude, pos.coords.longitude];
            setUserCoords(coords);
            // If user is close to campus, center on them; otherwise show campus + user dot
            const distLat = Math.abs(coords[0] - CAMPUS_CENTER[0]);
            const distLng = Math.abs(coords[1] - CAMPUS_CENTER[1]);
            if (distLat < 0.15 && distLng < 0.15) {
              focusPoint(coords[0], coords[1], 16);
            } else {
              fallbackRecenter();
            }
          },
          () => {
            fallbackRecenter();
          },
          { enableHighAccuracy: true, timeout: 4000, maximumAge: 15000 }
        );
      } else {
        fallbackRecenter();
      }
    },
  }));

  // Initialize Leaflet map once
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: CAMPUS_CENTER,
      zoom: 16,
      zoomControl: false,
      attributionControl: false,
    });

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
    }).addTo(map);

    map.on('click', () => {
      onSelectVehicleRef.current(null);
      onMapTapRef.current?.();
    });

    mapRef.current = map;

    const handleResize = () => map.invalidateSize();
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Sync user location dot
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !userCoords) return;

    if (userMarkerRef.current) {
      userMarkerRef.current.setLatLng(userCoords);
    } else {
      userMarkerRef.current = L.marker(userCoords, {
        icon: createUserLocationIcon(),
        interactive: false,
        zIndexOffset: 200,
      }).addTo(map);
    }
  }, [userCoords]);

  // Sync moving vehicle markers
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const currentIds = new Set(vehicles.map((v) => v.id));

    vehicleMarkersRef.current.forEach((marker, id) => {
      if (!currentIds.has(id)) {
        marker.remove();
        vehicleMarkersRef.current.delete(id);
      }
    });

    vehicles.forEach((v) => {
      const isSelected = selectedVehicle?.id === v.id;
      const existing = vehicleMarkersRef.current.get(v.id);
      if (existing) {
        existing.setLatLng([v.lat, v.lng]);
        existing.setIcon(createVehicleIcon(v.passengers.length, v.heading, v.speed, isSelected));
        existing.setZIndexOffset(isSelected ? 500 : 300);
      } else {
        const marker = L.marker([v.lat, v.lng], {
          icon: createVehicleIcon(v.passengers.length, v.heading, v.speed, isSelected),
          zIndexOffset: isSelected ? 500 : 300,
        })
          .on('click', (e) => {
            L.DomEvent.stopPropagation(e);
            hapticTap();
            onSelectVehicleRef.current(v);
          })
          .addTo(map);
        vehicleMarkersRef.current.set(v.id, marker);
      }
    });
  }, [vehicles, selectedVehicle?.id]);

  // Sync stationary seat-finder hub markers
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    hubs.forEach((hub) => {
      const stat = hubStats.get(hub.id) ?? { queueCount: 0, seatFinders: 0 };
      const role: 'origin' | 'destination' | 'default' =
        hub.id === selectedHubId
          ? 'origin'
          : hub.id === destinationHubId
            ? 'destination'
            : 'default';
      const icon = createHubSeatFinderIcon(hub.name, stat.seatFinders, stat.queueCount, role);
      const zOffset = role === 'origin' || role === 'destination' ? 250 : 100;

      const existing = hubMarkersRef.current.get(hub.id);
      if (existing) {
        existing.setIcon(icon);
        existing.setZIndexOffset(zOffset);
      } else {
        const marker = L.marker([hub.lat, hub.lng], { icon, zIndexOffset: zOffset })
          .on('click', (e) => {
            L.DomEvent.stopPropagation(e);
            hapticTap();
            onSelectVehicleRef.current(null);
            onSelectHubPinRef.current(hub.id);
          })
          .addTo(map);
        hubMarkersRef.current.set(hub.id, marker);
      }
    });
  }, [hubStats, selectedHubId, destinationHubId]);

  // Draw dashed route arc & fit camera whenever From / To selection changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (routeLineRef.current) {
      routeLineRef.current.remove();
      routeLineRef.current = null;
    }

    const originHub = hubs.find((h) => h.id === selectedHubId);
    const destHub = hubs.find((h) => h.id === destinationHubId);

    if (originHub && destHub) {
      routeLineRef.current = L.polyline(
        [
          [originHub.lat, originHub.lng],
          [destHub.lat, destHub.lng],
        ],
        {
          color: 'hsl(145, 72%, 50%)',
          weight: 3.5,
          opacity: 0.9,
          dashArray: '8 8',
          lineCap: 'round',
        }
      ).addTo(map);

      const bounds = L.latLngBounds([
        [originHub.lat, originHub.lng],
        [destHub.lat, destHub.lng],
      ]);
      map.fitBounds(bounds, {
        paddingTopLeft: [52, 165],
        paddingBottomRight: [52, Math.max(140, bottomPaddingPx + 48)],
        maxZoom: 16,
        animate: true,
      });
    } else if (originHub) {
      const targetPoint = map.project([originHub.lat, originHub.lng], 16);
      const offsetY = Math.max(0, bottomPaddingPx - 90) * 0.42;
      const adjustedCenter = map.unproject(L.point(targetPoint.x, targetPoint.y + offsetY), 16);
      map.flyTo(adjustedCenter, 16, { duration: 0.65, easeLinearity: 0.25 });
    } else if (destHub) {
      const targetPoint = map.project([destHub.lat, destHub.lng], 16);
      const offsetY = Math.max(0, bottomPaddingPx - 90) * 0.42;
      const adjustedCenter = map.unproject(L.point(targetPoint.x, targetPoint.y + offsetY), 16);
      map.flyTo(adjustedCenter, 16, { duration: 0.65, easeLinearity: 0.25 });
    } else {
      const targetPoint = map.project(CAMPUS_CENTER, 15);
      const offsetY = Math.max(0, bottomPaddingPx - 90) * 0.35;
      const adjustedCenter = map.unproject(L.point(targetPoint.x, targetPoint.y + offsetY), 15);
      map.flyTo(adjustedCenter, 15, { duration: 0.65, easeLinearity: 0.25 });
    }
    // Intentionally focus camera on route changes; avoid re-flying on every tiny sheet drag
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedHubId, destinationHubId]);

  return (
    <div className="absolute inset-0 z-0 bg-background">
      <div ref={mapContainerRef} className="h-full w-full" />
      {/* Whisper-soft top gradient so the single-row route pill reads cleanly */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-background/45 to-transparent z-[400]" />
    </div>
  );
});

export default LiveMap;

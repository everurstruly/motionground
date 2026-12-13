import { useCallback, useEffect, useState } from 'react';
import { hubs } from '@/lib/mock-data';
import { useHubStore } from '@/stores/hub-store';

export type LocationMode = 'auto' | 'manual';

let hasAutoDetectedSession = false;

function findNearestHub(lat: number, lng: number) {
  let nearest = hubs[0];
  let bestDist = Infinity;
  for (const h of hubs) {
    const dist = Math.hypot(h.lat - lat, h.lng - lng);
    if (dist < bestDist) {
      bestDist = dist;
      nearest = h;
    }
  }
  return { hub: nearest, distDeg: bestDist };
}

/**
 * Quietly resolves the nearest geofenced hub on first load using browser geolocation.
 * Never nags or shows error popups; falls back gracefully to the active hub.
 */
export function useAutoHub() {
  const { selectedHubId, setSelectedHub } = useHubStore();
  const [mode, setMode] = useState<LocationMode>('auto');
  const [detecting, setDetecting] = useState(false);

  const detectNearest = useCallback(
    (forceSnap = false) => {
      if (typeof navigator === 'undefined' || !navigator.geolocation) return;
      setDetecting(true);
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setDetecting(false);
          const { hub, distDeg } = findNearestHub(
            pos.coords.latitude,
            pos.coords.longitude
          );
          // Only override automatically if near campus (~25km) or explicitly requested
          if (forceSnap || distDeg < 0.25) {
            setSelectedHub(hub.id);
          }
          setMode('auto');
        },
        () => {
          setDetecting(false);
        },
        { enableHighAccuracy: false, timeout: 3500, maximumAge: 60000 }
      );
    },
    [setSelectedHub]
  );

  useEffect(() => {
    if (hasAutoDetectedSession) return;
    hasAutoDetectedSession = true;
    detectNearest(false);
  }, [detectNearest]);

  const selectManualHub = useCallback(
    (hubId: string | null) => {
      setMode('manual');
      setSelectedHub(hubId);
    },
    [setSelectedHub]
  );

  return {
    selectedHubId,
    mode,
    detecting,
    detectNearest,
    selectManualHub,
  };
}

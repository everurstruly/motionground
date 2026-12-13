import { useMemo } from 'react';
import { useGeolocation, haversineMeters } from './use-geolocation';
import { hubs, type Hub } from '@/lib/mock-data';

const PROXIMITY_THRESHOLD = 50; // meters

// Flip to false before shipping to production
const DEV_BYPASS = true;

export function useHubProximity(hubId: string | null) {
  const hub = useMemo(() => hubs.find(h => h.id === hubId) || null, [hubId]);

  // Skip geolocation entirely when bypassing
  const geo = useGeolocation();

  const { lat, lng, error, loading } = geo;

  const distanceToHub = useMemo(() => {
    if (!lat || !lng || !hub) return null;
    return Math.round(haversineMeters(lat, lng, hub.lat, hub.lng));
  }, [lat, lng, hub]);

  if (DEV_BYPASS) {
    return {
      isNearHub: true,
      distanceToHub: 10,
      hub,
      loading: false,
      error: null,
      threshold: PROXIMITY_THRESHOLD,
    };
  }

  const isNearHub = distanceToHub !== null && distanceToHub <= PROXIMITY_THRESHOLD;

  return {
    isNearHub,
    distanceToHub,
    hub,
    loading,
    error,
    threshold: PROXIMITY_THRESHOLD,
  };
}

import { MapPin, Loader2, WifiOff } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface ProximityGateProps {
  isNearHub: boolean;
  distanceToHub: number | null;
  loading: boolean;
  error: string | null;
  hubName?: string;
  threshold: number;
}

export default function ProximityGate({
  isNearHub,
  distanceToHub,
  loading,
  error,
  hubName,
  threshold,
}: ProximityGateProps) {
  if (loading) {
    return (
      <div className="flex items-center gap-2 text-muted-foreground text-sm py-2">
        <Loader2 className="w-4 h-4 animate-spin" />
        <span>Getting your location…</span>
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive" className="rounded-2xl">
        <WifiOff className="h-4 w-4" />
        <AlertTitle>Location unavailable</AlertTitle>
        <AlertDescription className="text-xs">{error}. Enable location access to join rides.</AlertDescription>
      </Alert>
    );
  }

  if (!isNearHub && distanceToHub !== null) {
    const displayDistance = distanceToHub >= 1000
      ? `${(distanceToHub / 1000).toFixed(1)} km`
      : `${distanceToHub}m`;

    return (
      <Alert className="rounded-2xl border-warning/30 bg-warning/10">
        <MapPin className="h-4 w-4 text-warning" />
        <AlertTitle className="text-warning">Too far away</AlertTitle>
        <AlertDescription className="text-xs text-warning/80">
          You're {displayDistance} from {hubName || 'the hub'}. Move within {threshold}m to interact.
        </AlertDescription>
      </Alert>
    );
  }

  return null;
}

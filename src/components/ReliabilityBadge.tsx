import { Shield, AlertTriangle, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ReliabilityBadgeProps {
  score: number;
  noShowCount?: number;
  compact?: boolean;
}

export default function ReliabilityBadge({ score, noShowCount = 0, compact = false }: ReliabilityBadgeProps) {
  const getColor = () => {
    if (score >= 4.5) return 'text-primary bg-primary/15 border-primary/30';
    if (score >= 3.5) return 'text-captain-badge bg-captain-badge/15 border-captain-badge/30';
    if (score >= 2.5) return 'text-warning bg-warning/15 border-warning/30';
    return 'text-destructive bg-destructive/15 border-destructive/30';
  };

  const getLabel = () => {
    if (score >= 4.5) return 'Reliable';
    if (score >= 3.5) return 'Good';
    if (score >= 2.5) return 'Fair';
    return 'Low';
  };

  if (compact) {
    return (
      <div className={cn('flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full border', getColor())}>
        <Shield className="w-3 h-3" />
        <span>{score.toFixed(1)}</span>
      </div>
    );
  }

  return (
    <div className={cn('flex items-center gap-2 px-3 py-2 rounded-lg border', getColor())}>
      <Shield className="w-4 h-4" />
      <div>
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold">{score.toFixed(1)}</span>
          <span className="text-xs opacity-80">{getLabel()}</span>
        </div>
        {noShowCount > 0 && (
          <div className="flex items-center gap-1 text-[10px] opacity-70 mt-0.5">
            <AlertTriangle className="w-2.5 h-2.5" />
            <span>{noShowCount} no-show{noShowCount > 1 ? 's' : ''}</span>
          </div>
        )}
      </div>
    </div>
  );
}

export function BanNotice({ minutesRemaining }: { minutesRemaining: number }) {
  const formatTime = (mins: number) => {
    if (mins < 60) return `${mins} minute${mins > 1 ? 's' : ''}`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''}`;
    const days = Math.floor(hours / 24);
    return `${days} day${days > 1 ? 's' : ''}`;
  };

  return (
    <div className="glass-card border-destructive/30 bg-destructive/10 p-4">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-full bg-destructive/20 flex items-center justify-center flex-shrink-0">
          <Clock className="w-5 h-5 text-destructive" />
        </div>
        <div>
          <h3 className="font-display font-bold text-destructive">Temporarily Suspended</h3>
          <p className="text-sm text-destructive/80 mt-1">
            Due to multiple no-shows, you cannot join rides for {formatTime(minutesRemaining)}.
          </p>
          <p className="text-xs text-muted-foreground mt-2">
            Improve your reliability by confirming arrivals on time.
          </p>
        </div>
      </div>
    </div>
  );
}

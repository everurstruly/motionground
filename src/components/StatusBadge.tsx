import { cn } from '@/lib/utils';

const statusStyles: Record<string, string> = {
  OPEN: 'bg-queue-open/15 text-queue-open border-queue-open/30',
  FULL: 'bg-queue-full/15 text-queue-full border-queue-full/30',
  LOCKED: 'bg-queue-locked/15 text-queue-locked border-queue-locked/30',
  DEPARTED: 'bg-queue-departed/15 text-queue-departed border-queue-departed/30',
  EXPIRED: 'bg-muted text-muted-foreground border-border',
  CANCELLED: 'bg-destructive/15 text-destructive border-destructive/30',
};

export default function StatusBadge({ status }: { status: string }) {
  return (
    <span className={cn(
      'inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider border',
      statusStyles[status] || 'bg-muted text-muted-foreground border-border'
    )}>
      {(status === 'OPEN' || status === 'FULL') && (
        <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse-live" />
      )}
      {status}
    </span>
  );
}

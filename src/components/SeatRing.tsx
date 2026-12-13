import { useEffect, useState } from 'react';
import { QueueMember } from '@/lib/mock-data';

export const RING_SIZE = 40;
export const RING_RADIUS = 17.5;
export const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const INNER_SIZE = 28;

export function getSeatRingColor(fraction: number): string {
  if (fraction > 0.6) return '#22c55e';
  if (fraction > 0.3) return '#f59e0b';
  return '#ef4444';
}

export default function SeatRing({ member, createdAt }: { member: QueueMember; createdAt: string }) {
  const [fraction, setFraction] = useState(1);

  useEffect(() => {
    const compute = () => {
      if (!member.waitDeadline) { setFraction(1); return; }
      const deadline = new Date(member.waitDeadline).getTime();
      const created = new Date(createdAt).getTime();
      const total = deadline - created;
      if (total <= 0) { setFraction(0); return; }
      const remaining = deadline - Date.now();
      setFraction(Math.max(0, Math.min(1, remaining / total)));
    };
    compute();
    const id = setInterval(compute, 1000);
    return () => clearInterval(id);
  }, [member.waitDeadline, createdAt]);

  const offset = RING_CIRCUMFERENCE * (1 - fraction);
  const color = getSeatRingColor(fraction);

  return (
    <div className="relative flex items-center justify-center" style={{ width: RING_SIZE, height: RING_SIZE }}>
      <svg width={RING_SIZE} height={RING_SIZE} className="absolute inset-0 -rotate-90">
        <circle
          cx={RING_SIZE / 2} cy={RING_SIZE / 2} r={RING_RADIUS}
          fill="none" stroke="rgba(34, 197, 94, 0.35)" strokeWidth={2}
        />
        <circle
          cx={RING_SIZE / 2} cy={RING_SIZE / 2} r={RING_RADIUS}
          fill="none" stroke={color} strokeWidth={2}
          strokeDasharray={RING_CIRCUMFERENCE}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-[stroke-dashoffset,stroke] duration-1000 ease-linear"
        />
      </svg>
      <div
        className="rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-semibold z-10"
        style={{ width: INNER_SIZE, height: INNER_SIZE }}
      >
        {member.name.charAt(0)}
      </div>
    </div>
  );
}

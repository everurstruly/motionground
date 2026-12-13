import { Bus, Car, LayoutGrid } from 'lucide-react';
import type { VehicleType } from '@/lib/mock-data';

interface VehicleIconProps {
  vehicle: VehicleType | 'all';
  className?: string;
  strokeWidth?: number;
  allAsGrid?: boolean;
}

function MotorcycleIcon({
  className,
  strokeWidth = 1.9,
}: {
  className?: string;
  strokeWidth?: number;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="5.5" cy="17" r="2.5" />
      <circle cx="18.5" cy="17" r="2.5" />
      <path d="M4.5 12.5h5l3-2.5h3.5" />
      <path d="M8 17h5.5l2.5-4.5" />
      <path d="M18.5 17 15 7.5h-2" />
    </svg>
  );
}

function TricycleIcon({
  className,
  strokeWidth = 1.9,
}: {
  className?: string;
  strokeWidth?: number;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M4 16V10.5C4 7.5 6.2 5.5 9.2 5.5h5.3c1.6 0 2.8 1 3.3 2.5L19.5 13h.8a1.7 1.7 0 0 1 1.7 1.7V16h-2.2" />
      <path d="M4 16h1.3" />
      <path d="M9.3 16h6.4" />
      <path d="M13.5 5.5V16" />
      <path d="M4 12h9.5" />
      <circle cx="7.3" cy="16.5" r="2" />
      <circle cx="17.7" cy="16.5" r="2" />
    </svg>
  );
}

function MinivanIcon({
  className,
  strokeWidth = 1.9,
}: {
  className?: string;
  strokeWidth?: number;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M3 16V9a2 2 0 0 1 2-2h9.5a2 2 0 0 1 1.6.8L19 11h1.5a1.5 1.5 0 0 1 1.5 1.5V16h-2" />
      <path d="M3 16h2" />
      <path d="M9 16h7" />
      <path d="M3 11.5h16" />
      <path d="M9.5 7v4.5" />
      <path d="M14 7v4.5" />
      <circle cx="7" cy="16.5" r="2" />
      <circle cx="18" cy="16.5" r="2" />
    </svg>
  );
}

export default function VehicleIcon({
  vehicle,
  className,
  strokeWidth,
  allAsGrid = false,
}: VehicleIconProps) {
  switch (vehicle) {
    case 'motorcycle':
      return <MotorcycleIcon className={className} strokeWidth={strokeWidth} />;
    case 'tricycle':
      return <TricycleIcon className={className} strokeWidth={strokeWidth} />;
    case 'sedan':
      return <Car className={className} strokeWidth={strokeWidth} />;
    case 'minivan':
      return <MinivanIcon className={className} strokeWidth={strokeWidth} />;
    case 'bus':
      return <Bus className={className} strokeWidth={strokeWidth} />;
    case 'all':
    default:
      return allAsGrid ? (
        <LayoutGrid className={className} strokeWidth={strokeWidth} />
      ) : (
        <Car className={className} strokeWidth={strokeWidth} />
      );
  }
}

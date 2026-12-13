import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: string | number;
  description?: string;
  variant?: 'default' | 'primary' | 'secondary';
  className?: string;
}

function StatCard({ 
  icon: Icon, 
  label, 
  value, 
  description, 
  variant = 'default',
  className 
}: StatCardProps) {
  return (
    <div className={cn(
      "bg-card rounded-2xl p-4 flex items-center gap-3",
      className
    )}>
      <div className={cn(
        "w-10 h-10 rounded-full flex items-center justify-center",
        variant === 'primary' && "bg-primary text-primary-foreground",
        variant === 'secondary' && "bg-secondary text-secondary-foreground", 
        variant === 'default' && "bg-muted text-muted-foreground"
      )}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-2xl font-bold text-foreground">{value}</p>
        <p className="text-xs text-muted-foreground truncate">{label}</p>
        {description && (
          <p className="text-[10px] text-muted-foreground/80 truncate">{description}</p>
        )}
      </div>
    </div>
  );
}

interface ProfileStatsProps {
  stats: {
    icon: LucideIcon;
    label: string;
    value: string | number;
    description?: string;
    variant?: 'default' | 'primary' | 'secondary';
  }[];
  className?: string;
}

export default function ProfileStats({ stats, className }: ProfileStatsProps) {
  return (
    <div className={cn("grid grid-cols-2 gap-3", className)}>
      {stats.map((stat, index) => (
        <StatCard key={index} {...stat} />
      ))}
    </div>
  );
}
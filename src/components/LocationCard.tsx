import { motion } from 'framer-motion';
import { Spot } from '@/lib/mock-data';
import { Star, QrCode } from 'lucide-react';
import { getBusinessStatus } from '@/lib/business-hours';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { hapticQRSpotClick } from '@/lib/haptics';

interface LocationCardProps {
  spot: Spot;
  onClick: () => void;
}

export default function LocationCard({ spot, onClick }: LocationCardProps) {
  const businessStatus = getBusinessStatus(spot.hours);
  
  const handleClick = () => {
    hapticQRSpotClick();
    onClick();
  };

  return (
    <motion.button
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      onClick={handleClick}
      className="w-full bg-card rounded-2xl overflow-hidden text-left active:scale-[0.98] transition-transform shadow-sm relative group"
    >
      {/* Image placeholder */}
      <div className="h-32 bg-gradient-to-br from-muted to-muted/50 flex items-center justify-center relative">
        <span className="text-4xl font-bold text-muted-foreground/30">{spot.name.charAt(0)}</span>
        <div className="absolute top-2 right-2 px-1.5 py-0.5 rounded-full bg-background/70 backdrop-blur-sm border border-border/40 flex items-center gap-1 text-[10px] text-muted-foreground">
          <QrCode className="w-2.5 h-2.5 text-primary" />
          <span>QR</span>
        </div>
      </div>
      
      <div className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="text-foreground font-semibold text-base">{spot.name}</h3>
            <p className="text-xs text-muted-foreground mt-0.5">{spot.category}</p>
            <p className="text-[11px] text-primary font-medium mt-0.5">{spot.price_range}</p>
            
            {/* Business Status Badge */}
            <div className="mt-2">
              {businessStatus.status === 'open' && (
                <Badge 
                  variant="outline" 
                  className={cn(
                    "text-[10px] px-1.5 py-0 h-5",
                    "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20"
                  )}
                >
                  Open · closes {businessStatus.closeTime}
                </Badge>
              )}
              {businessStatus.status === 'closes_soon' && (
                <Badge 
                  variant="outline" 
                  className={cn(
                    "text-[10px] px-1.5 py-0 h-5",
                    "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20"
                  )}
                >
                  Closes soon · {businessStatus.closeTime}
                </Badge>
              )}
              {businessStatus.status === 'closed' && businessStatus.openTime && (
                <Badge 
                  variant="outline" 
                  className={cn(
                    "text-[10px] px-1.5 py-0 h-5",
                    "bg-muted text-muted-foreground border-border"
                  )}
                >
                  Opens {businessStatus.openTime}
                </Badge>
              )}
            </div>
          </div>
          <div className="flex items-center gap-1 bg-muted/50 px-2 py-1 rounded-lg">
            <Star className="w-3 h-3 fill-foreground text-foreground" />
            <span className="text-xs font-semibold">{spot.rating}</span>
          </div>
        </div>
      </div>
    </motion.button>
  );
}

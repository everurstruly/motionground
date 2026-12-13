import { useState } from 'react';
import { MapPin, Check, ChevronDown, Compass } from 'lucide-react';
import { hubs } from '@/lib/mock-data';
import { useHubStore } from '@/stores/hub-store';
import { cn } from '@/lib/utils';
import { hapticTap } from '@/lib/haptics';
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer';

interface HubSwitcherProps {
  className?: string;
}

export default function HubSwitcher({ className }: HubSwitcherProps) {
  const [open, setOpen] = useState(false);
  const { selectedHubId, setSelectedHub } = useHubStore();
  const currentHub = hubs.find((h) => h.id === selectedHubId);

  const handleSelectHub = (hubId: string | null) => {
    hapticTap();
    setSelectedHub(hubId);
    setOpen(false);
  };

  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger asChild>
        <button
          type="button"
          onClick={() => hapticTap()}
          aria-label={currentHub ? `Current hub: ${currentHub.name}. Change hub` : 'All hubs selected. Change hub'}
          className={cn(
            'h-9 px-3.5 rounded-full inline-flex items-center gap-1.5 bg-card text-foreground text-sm font-medium active:scale-[0.97] transition-transform',
            className
          )}
        >
          <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
          <span className="truncate max-w-[180px]">
            {currentHub ? currentHub.name : 'All hubs'}
          </span>
          <ChevronDown
            className={cn(
              'w-3.5 h-3.5 text-muted-foreground shrink-0 transition-transform duration-200',
              open && 'rotate-180'
            )}
          />
        </button>
      </DrawerTrigger>

      <DrawerContent className="bg-card border-0">
        <DrawerHeader className="pb-2">
          <DrawerTitle className="text-lg font-bold tracking-tight text-foreground">
            Choose your hub
          </DrawerTitle>
        </DrawerHeader>

        <div className="px-4 pb-8 pt-2 space-y-1.5">
          <button
            type="button"
            onClick={() => handleSelectHub(null)}
            className={cn(
              'w-full min-h-[54px] flex items-center justify-between px-4 py-3 rounded-2xl transition-colors active:scale-[0.99]',
              !selectedHubId ? 'bg-primary/15' : 'bg-secondary/50 hover:bg-secondary'
            )}
          >
            <div className="flex items-center gap-3">
              <div
                className={cn(
                  'w-9 h-9 rounded-full flex items-center justify-center shrink-0',
                  !selectedHubId ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                )}
              >
                <Compass className="w-4 h-4" />
              </div>
              <div className="text-left">
                <span className="font-semibold text-sm block text-foreground">All hubs</span>
                <span className="text-xs text-muted-foreground">Show rides across campus</span>
              </div>
            </div>
            {!selectedHubId && <Check className="w-4 h-4 text-primary shrink-0" />}
          </button>

          {hubs.map((hub) => {
            const isSelected = selectedHubId === hub.id;
            return (
              <button
                key={hub.id}
                type="button"
                onClick={() => handleSelectHub(hub.id)}
                className={cn(
                  'w-full min-h-[54px] flex items-center justify-between px-4 py-3 rounded-2xl transition-colors active:scale-[0.99]',
                  isSelected ? 'bg-primary/15' : 'bg-secondary/50 hover:bg-secondary'
                )}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      'w-9 h-9 rounded-full flex items-center justify-center shrink-0',
                      isSelected ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                    )}
                  >
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div className="text-left">
                    <span className="font-semibold text-sm block text-foreground">{hub.name}</span>
                    <span className="text-xs text-muted-foreground tabular-nums">
                      {hub.active_queues} active ride{hub.active_queues !== 1 ? 's' : ''}
                    </span>
                  </div>
                </div>
                {isSelected && <Check className="w-4 h-4 text-primary shrink-0" />}
              </button>
            );
          })}
        </div>
      </DrawerContent>
    </Drawer>
  );
}

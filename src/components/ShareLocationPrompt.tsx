import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Radio, X } from 'lucide-react';
import { useVehicleTrackingStore } from '@/stores/vehicle-tracking-store';
import { Button } from '@/components/ui/button';

export default function ShareLocationPrompt() {
  const { sharing, startSharing, stopSharing } = useVehicleTrackingStore();
  const [showPrompt, setShowPrompt] = useState(false);
  const isSharing = sharing.vehicleId !== null;

  const handleToggle = () => {
    if (isSharing) {
      stopSharing();
    } else {
      setShowPrompt(true);
    }
  };

  const handleConfirm = () => {
    // In production, this would create/join a vehicle session
    // For demo, we contribute to a mock vehicle
    startSharing('v1');
    setShowPrompt(false);
  };

  return (
    <>
      {/* FAB */}
      <button
        onClick={handleToggle}
        className={`absolute bottom-4 right-3 z-[1000] w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-colors ${
          isSharing
            ? 'bg-primary text-primary-foreground shadow-primary/30'
            : 'bg-card text-foreground shadow-black/20'
        }`}
      >
        {isSharing ? (
          <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 2 }}>
            <Radio className="w-6 h-6" />
          </motion.div>
        ) : (
          <Radio className="w-6 h-6" />
        )}
      </button>

      {/* Confirmation prompt */}
      <AnimatePresence>
        {showPrompt && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute bottom-20 left-3 right-3 z-[1000] bg-card rounded-2xl p-5 shadow-lg shadow-black/30"
          >
            <button
              onClick={() => setShowPrompt(false)}
              className="absolute top-3 right-3 text-muted-foreground"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-base font-semibold text-foreground mb-1">
              Share your location?
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              Help others see vehicles in real-time. Your exact position stays private — only the vehicle's
              aggregated location is shown.
            </p>

            <Button onClick={handleConfirm} className="w-full rounded-xl h-12 font-semibold">
              I'm in a vehicle — start sharing
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

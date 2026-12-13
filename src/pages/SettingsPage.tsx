import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Bell, Car, Shield, HelpCircle, CreditCard, ChevronRight, LogOut, Smartphone } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { useOnboardingStore } from '@/stores/onboarding-store';
import { usePreferencesStore } from '@/stores/preferences-store';
import { cn } from '@/lib/utils';
import BottomNav from '@/components/BottomNav';
import { hapticTap, isHapticsEnabled, setHapticsEnabled, triggerHaptic } from '@/lib/haptics';

export default function SettingsPage() {
  const navigate = useNavigate();
  const { reset } = useOnboardingStore();
  const { vehicleNaming, setVehicleNaming } = usePreferencesStore();
  const [notifyRides, setNotifyRides] = useState(true);
  const [notifyReviews, setNotifyReviews] = useState(true);
  const [notifyAchievements, setNotifyAchievements] = useState(true);
  const [hapticFeedback, setHapticFeedback] = useState(() => isHapticsEnabled());

  const handleHapticToggle = (val: boolean) => {
    setHapticFeedback(val);
    setHapticsEnabled(val);
    if (val) {
      triggerHaptic([30, 40, 25]);
    }
  };

  const handleVehicleNamingToggle = (useStandard: boolean) => {
    hapticTap();
    setVehicleNaming(useStandard ? 'standard' : 'local');
  };

  const settingsGroups = [
    {
      label: 'Preferences',
      items: [
        {
          icon: Car,
          title: 'Standard vehicle names',
          description:
            vehicleNaming === 'standard'
              ? 'Motorcycle, Tricycle, Sedan, Minivan, Bus'
              : 'Using local names: Bike, Keke, Cab, Minibus, Bus',
          toggle: true,
          value: vehicleNaming === 'standard',
          onChange: handleVehicleNamingToggle,
        },
        {
          icon: Smartphone,
          title: 'Haptic feedback',
          description: 'Vibrate when joining rides or scanning spots',
          toggle: true,
          value: hapticFeedback,
          onChange: handleHapticToggle,
        },
      ],
    },
    {
      label: 'Notifications',
      items: [
        { icon: Bell, title: 'Ride updates', description: 'When your ride fills or departs', toggle: true, value: notifyRides, onChange: setNotifyRides },
        { icon: Bell, title: 'Review reactions', description: 'When someone reacts to your review', toggle: true, value: notifyReviews, onChange: setNotifyReviews },
        { icon: Bell, title: 'Achievements', description: 'When you unlock a new badge', toggle: true, value: notifyAchievements, onChange: setNotifyAchievements },
      ],
    },
    {
      label: 'Account',
      items: [
        { icon: CreditCard, title: 'Payment methods', description: 'Manage your payment options', nav: true },
        { icon: Shield, title: 'Privacy', description: 'Data and visibility settings', nav: true },
        { icon: HelpCircle, title: 'Help & Support', description: 'FAQs and contact', nav: true },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="px-5 pt-4 pb-3 sm:pt-5 top-safe">
        <button onClick={() => navigate('/profile')} className="flex items-center gap-1 text-muted-foreground mb-4">
          <ArrowLeft className="w-4 h-4" /><span className="text-sm">Profile</span>
        </button>
        <motion.h1 initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="text-2xl font-bold text-foreground">
          Settings
        </motion.h1>
      </div>

      <div className="px-5 space-y-6">
        {settingsGroups.map(group => (
          <div key={group.label}>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3 px-1">
              {group.label}
            </p>
            <div className="bg-card rounded-2xl overflow-hidden">
              {group.items.map((item, i) => (
                <div
                  key={item.title}
                  className={cn(
                    'flex items-center justify-between p-4',
                    i !== 0 && 'border-t border-border/30'
                  )}
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-9 h-9 rounded-full bg-muted flex items-center justify-center shrink-0">
                      <item.icon className="w-4 h-4 text-muted-foreground" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-foreground text-sm">{item.title}</p>
                      <p className="text-xs text-muted-foreground truncate">{item.description}</p>
                    </div>
                  </div>
                  {item.toggle ? (
                    <Switch checked={item.value} onCheckedChange={item.onChange} />
                  ) : (
                    <ChevronRight className="w-5 h-5 text-muted-foreground shrink-0" />
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* Danger Zone */}
        <div>
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3 px-1">
            Other
          </p>
          <div className="bg-card rounded-2xl overflow-hidden">
            <button
              onClick={() => { reset(); navigate('/onboarding'); }}
              className="w-full flex items-center gap-3 p-4 text-destructive"
            >
              <div className="w-9 h-9 rounded-full bg-destructive/10 flex items-center justify-center">
                <LogOut className="w-4 h-4" />
              </div>
              <span className="font-medium text-sm">Reset & Re-onboard</span>
            </button>
          </div>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}

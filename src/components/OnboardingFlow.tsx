import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Navigation, MapPin, Trophy, ChevronRight, GraduationCap, MapPinned } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { campuses, hubs } from '@/lib/mock-data';
import { useOnboardingStore } from '@/stores/onboarding-store';
import { useHubStore } from '@/stores/hub-store';

const pageVariants = {
  enter: { opacity: 0, x: 60 },
  center: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -60 },
};

const features = [
  {
    icon: Navigation,
    title: 'Share Rides',
    description: 'Join or create ride queues with students heading the same way. Split costs automatically.',
    color: 'text-primary',
    bg: 'bg-primary/10',
  },
  {
    icon: MapPin,
    title: 'Discover Places',
    description: 'Find and review food spots, services, and shops around your campus hubs.',
    color: 'text-emerald-500',
    bg: 'bg-emerald-500/10',
  },
  {
    icon: Trophy,
    title: 'Earn Rewards',
    description: 'Build your reliability score, unlock achievements, and climb the leaderboard.',
    color: 'text-amber-500',
    bg: 'bg-amber-500/10',
  },
];

export default function OnboardingFlow() {
  const [step, setStep] = useState(0);
  const [campusId, setCampusId] = useState<string | null>(null);
  const [hubId, setHubId] = useState<string | null>(null);
  const navigate = useNavigate();
  const { setOnboarded, setSelectedCampus } = useOnboardingStore();
  const { setSelectedHub } = useHubStore();

  const filteredHubs = campusId ? hubs.filter((h) => h.campus_id === campusId) : [];

  const handleFinish = () => {
    if (hubId) setSelectedHub(hubId);
    if (campusId) setSelectedCampus(campusId);
    setOnboarded();
    navigate('/rides', { replace: true });
  };

  return (
    <div className="fixed inset-0 z-[100] bg-background flex flex-col">
      {/* Progress dots */}
      <div className="flex justify-center gap-2 pt-6 pb-2">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className={cn(
              'h-1.5 rounded-full transition-all duration-300',
              i === step ? 'w-8 bg-primary' : 'w-1.5 bg-muted-foreground/30'
            )}
          />
        ))}
      </div>

      <AnimatePresence mode="wait">
        {step === 0 && (
          <motion.div
            key="campus"
            variants={pageVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.3 }}
            className="flex-1 flex flex-col px-6 pb-6 overflow-y-auto"
          >
            <div className="flex-1 flex flex-col items-center pt-8">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
                <GraduationCap className="w-8 h-8 text-primary" />
              </div>
              <h1 className="text-2xl font-bold text-foreground text-center">Welcome to MotionGrounds</h1>
              <p className="text-muted-foreground text-center mt-2 mb-8 max-w-xs">
                Pick your campus to get started with rides and places near you.
              </p>

              <div className="w-full max-w-sm space-y-3">
                {campuses.map((c) => (
                  <Card
                    key={c.id}
                    className={cn(
                      'cursor-pointer transition-all border-2',
                      campusId === c.id
                        ? 'border-primary bg-primary/5 shadow-md'
                        : 'border-transparent hover:border-border'
                    )}
                    onClick={() => setCampusId(c.id)}
                  >
                    <CardContent className="flex items-center gap-3 p-4">
                      <div className={cn(
                        'w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold',
                        campusId === c.id ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                      )}>
                        {c.slug.toUpperCase().slice(0, 2)}
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-foreground">{c.name}</p>
                        <p className="text-xs text-muted-foreground">{c.slug.toUpperCase()}</p>
                      </div>
                      {campusId === c.id && (
                        <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                          <ChevronRight className="w-3 h-3 text-primary-foreground" />
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            <Button
              className="w-full max-w-sm mx-auto mt-6"
              size="lg"
              disabled={!campusId}
              onClick={() => setStep(1)}
            >
              Next
            </Button>
          </motion.div>
        )}

        {step === 1 && (
          <motion.div
            key="hub"
            variants={pageVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.3 }}
            className="flex-1 flex flex-col px-6 pb-6 overflow-y-auto"
          >
            <div className="flex-1 flex flex-col items-center pt-8">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
                <MapPinned className="w-8 h-8 text-primary" />
              </div>
              <h1 className="text-2xl font-bold text-foreground text-center">Choose Your Hub</h1>
              <p className="text-muted-foreground text-center mt-2 mb-8 max-w-xs">
                Your default pickup point for rides. You can change this anytime.
              </p>

              <div className="w-full max-w-sm space-y-3">
                {filteredHubs.map((h) => (
                  <Card
                    key={h.id}
                    className={cn(
                      'cursor-pointer transition-all border-2',
                      hubId === h.id
                        ? 'border-primary bg-primary/5 shadow-md'
                        : 'border-transparent hover:border-border'
                    )}
                    onClick={() => setHubId(h.id)}
                  >
                    <CardContent className="flex items-center gap-3 p-4">
                      <div className={cn(
                        'w-10 h-10 rounded-xl flex items-center justify-center',
                        hubId === h.id ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                      )}>
                        <MapPin className="w-5 h-5" />
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-foreground">{h.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {h.active_queues} active {h.active_queues === 1 ? 'queue' : 'queues'}
                        </p>
                      </div>
                      {hubId === h.id && (
                        <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                          <ChevronRight className="w-3 h-3 text-primary-foreground" />
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            <div className="flex gap-3 w-full max-w-sm mx-auto mt-6">
              <Button variant="outline" className="flex-1" onClick={() => setStep(0)}>
                Back
              </Button>
              <Button className="flex-1" size="lg" disabled={!hubId} onClick={() => setStep(2)}>
                Next
              </Button>
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            key="features"
            variants={pageVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.3 }}
            className="flex-1 flex flex-col px-6 pb-6 overflow-y-auto"
          >
            <div className="flex-1 flex flex-col items-center pt-8">
              <h1 className="text-2xl font-bold text-foreground text-center">Here's what you can do</h1>
              <p className="text-muted-foreground text-center mt-2 mb-8 max-w-xs">
                Three ways MotionGrounds makes campus life easier.
              </p>

              <div className="w-full max-w-sm space-y-4">
                {features.map((f, i) => (
                  <motion.div
                    key={f.title}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.15, duration: 0.4 }}
                  >
                    <Card className="border-0 shadow-sm">
                      <CardContent className="flex gap-4 p-4">
                        <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center shrink-0', f.bg)}>
                          <f.icon className={cn('w-6 h-6', f.color)} />
                        </div>
                        <div>
                          <p className="font-semibold text-foreground">{f.title}</p>
                          <p className="text-sm text-muted-foreground mt-0.5">{f.description}</p>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </div>

            <div className="flex gap-3 w-full max-w-sm mx-auto mt-6">
              <Button variant="outline" className="flex-1" onClick={() => setStep(1)}>
                Back
              </Button>
              <Button className="flex-1" size="lg" onClick={handleFinish}>
                Get Started
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

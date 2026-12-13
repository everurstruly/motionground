import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Utensils, Briefcase, Coffee, TrendingUp, MapPin, ChevronRight, Clock, QrCode } from 'lucide-react';
import { spots, Spot } from '@/lib/mock-data';
import LocationCard from '@/components/LocationCard';
import BottomNav from '@/components/BottomNav';
import JourneyPrompt from '@/components/JourneyPrompt';
import { Input } from '@/components/ui/input';
import { getBusinessStatus } from '@/lib/business-hours';
import { hapticQRSpotClick, hapticTap } from '@/lib/haptics';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

type JourneyFilter = 'all' | 'food' | 'services' | 'study' | 'popular' | 'near' | 'open_now';

// Calculate open places count
const openSpotsCount = spots.filter(spot => getBusinessStatus(spot.hours).status === 'open').length;

const journeyOptions = [
  { id: 'food' as const, icon: Utensils, label: 'Grab a bite' },
  { id: 'services' as const, icon: Briefcase, label: 'Get things done' },
  { id: 'study' as const, icon: Coffee, label: 'Study & chill' },
  { id: 'popular' as const, icon: TrendingUp, label: 'Popular now' },
  { id: 'near' as const, icon: MapPin, label: 'Near you' },
  { id: 'open_now' as const, icon: Clock, label: `Open now (${openSpotsCount})` },
];

function getTimeBasedGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning!';
  if (hour < 17) return 'Good afternoon!';
  return 'Good evening!';
}

function getContextualQuestion(): string {
  const hour = new Date().getHours();
  if (hour >= 11 && hour < 14) return 'Lunch time?';
  if (hour >= 17 && hour < 20) return 'Dinner plans?';
  return 'What do you need?';
}

export default function PlacesPage() {
  const navigate = useNavigate();
  const [selectedJourney, setSelectedJourney] = useState<JourneyFilter>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedCategories, setExpandedCategories] = useState<string[]>([]);
  const [showQRScanner, setShowQRScanner] = useState(false);

  // Filter spots based on journey selection and search
  const filteredSpots = useMemo(() => {
    let result = [...spots];

    // Apply search filter
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        (spot) =>
          spot.name.toLowerCase().includes(term) ||
          spot.category.toLowerCase().includes(term) ||
          spot.tags.some((tag) => tag.toLowerCase().includes(term)) ||
          spot.top_products.some((p) => p.toLowerCase().includes(term))
      );
    }

    // Apply journey filter
    switch (selectedJourney) {
      case 'food':
        result = result.filter((s) => s.category === 'Food');
        break;
      case 'services':
        result = result.filter((s) => s.category === 'Services');
        break;
      case 'study':
        // Mock: spots with "study" or "chill" related tags
        result = result.filter(
          (s) =>
            s.tags.some((t) => t.toLowerCase().includes('ac')) ||
            s.category === 'Food'
        );
        break;
      case 'popular':
        result = result.sort((a, b) => b.rating - a.rating);
        break;
      case 'near':
        // Mock: just show all for now, would use geolocation
        break;
      case 'open_now':
        result = result.filter((s) => {
          const status = getBusinessStatus(s.hours);
          return status.status === 'open';
        });
        break;
    }

    return result;
  }, [selectedJourney, searchTerm]);

  // Group spots by category for smart sections
  const spotsByCategory = useMemo(() => {
    const grouped: Record<string, typeof spots> = {};
    filteredSpots.forEach((spot) => {
      if (!grouped[spot.category]) {
        grouped[spot.category] = [];
      }
      grouped[spot.category].push(spot);
    });
    return grouped;
  }, [filteredSpots]);

  const toggleCategory = (category: string) => {
    setExpandedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category]
    );
  };

  const handleJourneySelect = (journey: JourneyFilter) => {
    setSelectedJourney(journey === selectedJourney ? 'all' : journey);
  };

  const showCategorySections = !searchTerm && selectedJourney === 'all';

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header with time-based personalization */}
      <div className="px-5 pt-4 pb-3 sm:pt-5 top-safe flex items-start justify-between">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <p className="text-sm text-muted-foreground">{getTimeBasedGreeting()}</p>
          <h1 className="text-3xl font-bold text-foreground mt-1">
            {getContextualQuestion()}
          </h1>
          <p className="text-xs text-muted-foreground mt-2">
            {spots.length} spots to explore near South Gate
          </p>
        </motion.div>
      </div>

      {/* Functional Search & QR Scanner */}
      <div className="px-5 mb-4 flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search places, food, services..."
            className="pl-11 bg-card border-border rounded-2xl h-12"
          />
        </div>
        <button
          onClick={() => {
            hapticTap();
            setShowQRScanner(true);
          }}
          title="Scan Campus QR Code"
          aria-label="Scan Campus QR Spot"
          className="h-12 w-12 rounded-2xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center shrink-0 active:scale-95 transition-transform"
        >
          <QrCode className="w-5 h-5" />
        </button>
      </div>

      {/* Journey Prompts - Horizontal Scroll */}
      <div className="mb-6">
        <div className="flex gap-2 overflow-x-auto px-5 pb-2 scrollbar-hide">
          {journeyOptions.map((option) => (
            <JourneyPrompt
              key={option.id}
              icon={option.icon}
              label={option.label}
              active={selectedJourney === option.id}
              onClick={() => handleJourneySelect(option.id)}
            />
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="px-5">
        {filteredSpots.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <p className="text-muted-foreground">No places found</p>
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedJourney('all');
              }}
              className="text-primary text-sm mt-2"
            >
              Clear filters
            </button>
          </motion.div>
        ) : showCategorySections ? (
          // Category-based sections
          Object.entries(spotsByCategory).map(([category, categorySpots]) => {
            const isExpanded = expandedCategories.includes(category);
            const visibleSpots = isExpanded ? categorySpots : categorySpots.slice(0, 2);

            return (
              <motion.div
                key={category}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6"
              >
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-lg font-semibold text-foreground">{category}</h2>
                  {categorySpots.length > 2 && (
                    <button
                      onClick={() => toggleCategory(category)}
                      className="flex items-center gap-1 text-sm text-primary"
                    >
                      {isExpanded ? 'Show less' : `See all ${categorySpots.length}`}
                      <ChevronRight
                        className={`w-4 h-4 transition-transform ${
                          isExpanded ? 'rotate-90' : ''
                        }`}
                      />
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {visibleSpots.map((spot, i) => (
                    <motion.div
                      key={spot.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                    >
                      <LocationCard
                        spot={spot}
                        onClick={() => {
                          hapticQRSpotClick();
                          navigate(`/place/${spot.qr_slug}`);
                        }}
                      />
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            );
          })
        ) : (
          // Filtered grid view
          <div className="grid grid-cols-2 gap-3">
            {filteredSpots.map((spot, i) => (
              <motion.div
                key={spot.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <LocationCard
                  spot={spot}
                  onClick={() => {
                    hapticQRSpotClick();
                    navigate(`/place/${spot.qr_slug}`);
                  }}
                />
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Campus QR Scanner Modal */}
      <Dialog open={showQRScanner} onOpenChange={setShowQRScanner}>
        <DialogContent className="sm:max-w-md bg-card border-border">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <QrCode className="w-5 h-5 text-primary" />
              <span>Campus QR Spot Scanner</span>
            </DialogTitle>
            <DialogDescription>
              Scan or tap a campus business flyer to view menus, pricing, and leave reviews with haptic feedback.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 pt-2">
            <div className="p-4 rounded-xl bg-muted/60 border border-border/40 text-center">
              <div className="w-12 h-12 mx-auto rounded-full bg-primary/15 text-primary flex items-center justify-center mb-2 animate-pulse">
                <QrCode className="w-6 h-6" />
              </div>
              <p className="text-xs font-semibold text-foreground">Tap any flyer below to test QR scan</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">Triggers mobile vibration haptic feedback</p>
            </div>

            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {spots.map((spot: Spot) => (
                <button
                  key={spot.id}
                  onClick={() => {
                    hapticQRSpotClick();
                    setShowQRScanner(false);
                    navigate(`/place/${spot.qr_slug}?scanned=true`);
                  }}
                  className="w-full flex items-center justify-between p-3 rounded-xl bg-background border border-border hover:border-primary/50 text-left active:scale-[0.98] transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold text-sm">
                      {spot.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-semibold text-sm text-foreground group-hover:text-primary transition-colors">
                        {spot.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        /{spot.qr_slug} · {spot.category}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-medium text-primary px-2 py-1 rounded-md bg-primary/10">
                    Scan Flyer
                  </span>
                </button>
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <BottomNav />
    </div>
  );
}

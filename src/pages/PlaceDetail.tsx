import { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Star, Navigation, PenLine, BarChart3, QrCode } from 'lucide-react';
import { spots, reviews } from '@/lib/mock-data';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import BottomNav from '@/components/BottomNav';
import ReviewForm from '@/components/ReviewForm';
import { getAttributesForCategory } from '@/lib/review-attributes';
import type { ReviewData } from '@/components/ReviewForm';
import { hapticQRSpotClick, hapticTap, hapticSuccess } from '@/lib/haptics';

const REACTION_EMOJIS = ['🔥', '👍', '😂', '💯'] as const;

export default function LocationDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isScanned = searchParams.get('scanned') === 'true';
  const spot = spots.find(s => s.qr_slug === slug);

  useEffect(() => {
    if (isScanned) {
      hapticQRSpotClick();
    }
  }, [isScanned]);

  const [reactionState, setReactionState] = useState<Record<string, Record<string, number>>>(() => {
    const init: Record<string, Record<string, number>> = {};
    reviews.forEach(r => { init[r.id] = { ...r.reactions }; });
    return init;
  });
  const [userReactions, setUserReactions] = useState<Record<string, Set<string>>>({});
  const [sortOrder, setSortOrder] = useState('popular');
  const [userReviews, setUserReviews] = useState<(typeof reviews[0])[]>([]);
  const [showReviewForm, setShowReviewForm] = useState(false);

  const allReviews = [...userReviews, ...reviews];
  const sortedReviews = useMemo(() => {
    const sorted = [...allReviews];
    switch (sortOrder) {
      case 'highest': return sorted.sort((a, b) => b.rating - a.rating);
      case 'lowest': return sorted.sort((a, b) => a.rating - b.rating);
      case 'latest': return sorted.sort((a, b) => b.id.localeCompare(a.id));
      case 'popular':
      default: return sorted.sort((a, b) => {
        const aTotal = Object.values(reactionState[a.id] || {}).reduce((s, c) => s + c, 0);
        const bTotal = Object.values(reactionState[b.id] || {}).reduce((s, c) => s + c, 0);
        return bTotal - aTotal;
      });
    }
  }, [sortOrder, reactionState, allReviews]);
  
  const aggregatedAttributes = useMemo(() => {
    if (!spot || allReviews.length === 0) return [];
    
    const availableAttributes = getAttributesForCategory(spot.category);
    const attributeStats = new Map();
    
    allReviews.forEach(review => {
      review.attributes.forEach(({ attribute, score }) => {
        if (!attributeStats.has(attribute)) {
          attributeStats.set(attribute, { total: 0, count: 0 });
        }
        const stats = attributeStats.get(attribute);
        stats.total += score;
        stats.count += 1;
      });
    });
    
    return availableAttributes.map(attr => {
      const stats = attributeStats.get(attr.key);
      return {
        ...attr,
        average: stats ? stats.total / stats.count : 0,
        count: stats ? stats.count : 0,
      };
    }).filter(attr => attr.count > 0);
  }, [spot, allReviews]);
  
  const crowdsourcedStatus = useMemo(() => {
    const recentReviews = allReviews.filter(r => {
      const reviewDate = new Date(r.created_at);
      const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
      return reviewDate > dayAgo && r.business_status;
    });
    
    if (recentReviews.length === 0) return null;
    
    const statusCounts = recentReviews.reduce((acc, r) => {
      acc[r.business_status!] = (acc[r.business_status!] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    const mostCommon = Object.entries(statusCounts).sort(([,a], [,b]) => b - a)[0];
    return { status: mostCommon[0], count: mostCommon[1], total: recentReviews.length };
  }, [allReviews]);

  if (!spot) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-6 text-center">
        <div className="text-5xl mb-2">📍</div>
        <h1 className="text-xl font-bold text-foreground">Place not found</h1>
        <p className="text-sm text-muted-foreground">This location may have been removed.</p>
        <Button variant="outline" onClick={() => navigate('/places')}>
          <ArrowLeft className="w-4 h-4 mr-2" />Back to places
        </Button>
      </div>
    );
  }

  const toggleReaction = (reviewId: string, emoji: string) => {
    hapticTap();
    setUserReactions(prev => {
      const current = new Set(prev[reviewId] || []);
      const hasIt = current.has(emoji);
      if (hasIt) current.delete(emoji); else current.add(emoji);
      return { ...prev, [reviewId]: current };
    });
    setReactionState(prev => {
      const review = { ...prev[reviewId] };
      const userHas = userReactions[reviewId]?.has(emoji);
      review[emoji] = (review[emoji] || 0) + (userHas ? -1 : 1);
      return { ...prev, [reviewId]: review };
    });
  };
  
  const handleReviewSubmit = (reviewData: ReviewData) => {
    hapticSuccess();
    const newReview = {
      id: `user-${Date.now()}`,
      user_name: 'You',
      rating: Math.round(reviewData.attributes.reduce((sum, attr) => sum + attr.score, 0) / reviewData.attributes.length),
      text: reviewData.text,
      created_at: new Date().toISOString(),
      reactions: { '🔥': 0, '👍': 0, '😂': 0, '💯': 0 },
      ...reviewData,
    };
    
    setUserReviews(prev => [newReview, ...prev]);
    setReactionState(prev => ({ ...prev, [newReview.id]: { ...newReview.reactions } }));
  };

  return (
    <div className="min-h-screen bg-background pb-32">
      {/* Hero Image */}
      <div className="relative h-44 sm:h-48 bg-gradient-to-br from-muted to-muted/50">
        <motion.button 
          onClick={() => navigate(-1)} 
          whileTap={{ scale: 0.9 }}
          transition={{ type: "spring", stiffness: 400, damping: 17 }}
          className="absolute top-4 left-4 z-10 w-10 h-10 rounded-full bg-background/80 backdrop-blur-sm flex items-center justify-center shadow-md"
        >
          <ArrowLeft className="w-5 h-5" />
        </motion.button>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-6xl font-bold text-muted-foreground/20">{spot.name.charAt(0)}</span>
        </div>
      </div>

      {/* Content */}
      <div className="px-5 -mt-6 relative">
        <motion.div 
          initial={{ opacity: 0, y: 12 }} 
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="bg-card rounded-2xl p-5 shadow-lg">
            {isScanned && (
              <div className="mb-3 p-2.5 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <QrCode className="w-4 h-4 text-primary" />
                  <span className="text-xs font-semibold text-primary">Scanned from Campus Flyer</span>
                </div>
                <button
                  onClick={() => hapticQRSpotClick()}
                  className="text-[10px] bg-primary/20 hover:bg-primary/30 text-primary font-medium px-2 py-0.5 rounded-full transition-colors active:scale-95"
                >
                  Test Haptic
                </button>
              </div>
            )}

            {/* Row 1: Category + Rating */}
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium">{spot.category}</span>
              <div className="flex items-center gap-1 bg-muted px-2 py-0.5 rounded-full">
                <Star className="w-3 h-3 fill-foreground text-foreground" />
                <span className="text-xs font-semibold">{spot.rating}</span>
                <span className="text-[10px] text-muted-foreground">({spot.review_count})</span>
              </div>
            </div>
            
            {/* Row 2: Name + Price inline */}
            <div className="flex items-baseline gap-2">
              <h1 className="text-xl font-bold text-foreground">{spot.name}</h1>
              <span className="text-xs text-primary font-medium">{spot.price_range}</span>
            </div>
            
            {/* Row 3: Crowdsourced status */}
            {crowdsourcedStatus && (
              <p className="text-[11px] text-muted-foreground mt-1">
                {crowdsourcedStatus.count} recent: {crowdsourcedStatus.status}
              </p>
            )}
          </div>

          {/* Chips row: Popular + Vibes in one scrollable strip */}
          <div className="mt-3 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {spot.top_products.map(product => (
              <motion.span key={product} whileTap={{ scale: 0.92 }} whileHover={{ scale: 1.05 }} transition={{ type: "spring", stiffness: 400, damping: 17 }} className="shrink-0 text-xs px-3 py-1.5 rounded-full bg-primary/10 text-primary font-medium cursor-pointer">
                {product}
              </motion.span>
            ))}
            {spot.tags.map(tag => (
              <motion.span key={tag} whileTap={{ scale: 0.92 }} whileHover={{ scale: 1.05 }} transition={{ type: "spring", stiffness: 400, damping: 17 }} className="shrink-0 text-xs px-3 py-1.5 rounded-full bg-secondary text-secondary-foreground cursor-pointer">
                {tag}
              </motion.span>
            ))}
            <motion.button
              whileTap={{ scale: 0.92 }}
              whileHover={{ scale: 1.05 }}
              transition={{ type: "spring", stiffness: 400, damping: 17 }}
              onClick={() => {
                hapticTap();
                navigate('/rides');
              }}
              className="shrink-0 flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border border-border text-muted-foreground hover:text-foreground transition-colors"
            >
              <Navigation className="w-3 h-3" />
              Get a ride
            </motion.button>
          </div>
        </motion.div>

        {/* Attribute Scores */}
        {aggregatedAttributes.length > 0 && (
          <div className="mt-6 bg-card rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <BarChart3 className="w-4 h-4 text-primary" />
              <h3 className="font-medium text-foreground">What people say</h3>
            </div>
            <div className="space-y-3">
              {aggregatedAttributes.map(attr => (
                <div key={attr.key} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-foreground">{attr.label}</span>
                    <span className="text-muted-foreground">{attr.average.toFixed(1)}/5</span>
                  </div>
                  <Progress value={(attr.average / 5) * 100} className="h-2" />
                  <p className="text-xs text-muted-foreground">{attr.count} review{attr.count > 1 ? 's' : ''}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Reviews */}
        <div className="mt-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-medium text-muted-foreground">Reviews</h2>
            <Select value={sortOrder} onValueChange={setSortOrder}>
              <SelectTrigger className="w-[120px] h-8 text-xs border-none bg-muted">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="popular">Popular</SelectItem>
                <SelectItem value="latest">Latest</SelectItem>
                <SelectItem value="highest">Highest</SelectItem>
                <SelectItem value="lowest">Lowest</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-3">
            {sortedReviews.map(r => (
              <div key={r.id} className="bg-card rounded-2xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-xs font-semibold">
                      {r.user_name.charAt(0)}
                    </div>
                    <span className="font-medium text-sm">{r.user_name}</span>
                  </div>
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star 
                        key={i} 
                        className={`w-3 h-3 ${i < r.rating ? 'fill-foreground text-foreground' : 'text-muted'}`} 
                      />
                    ))}
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mb-3">{r.text}</p>

                {/* Reaction Bar */}
                <div className="flex items-center gap-1.5">
                  {REACTION_EMOJIS.map(emoji => {
                    const count = reactionState[r.id]?.[emoji] || 0;
                    const isActive = userReactions[r.id]?.has(emoji);
                    return (
                      <motion.button
                        key={emoji}
                        whileTap={{ scale: 0.88 }}
                        transition={{ type: "spring", stiffness: 400, damping: 17 }}
                        onClick={() => toggleReaction(r.id, emoji)}
                        className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs transition-colors ${
                          isActive 
                            ? 'bg-primary/15 text-primary ring-1 ring-primary/30' 
                            : 'bg-muted/70 text-muted-foreground hover:bg-muted'
                        }`}
                      >
                        <span>{emoji}</span>
                        {count > 0 && <span className="font-medium">{count}</span>}
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Leave Review FAB */}
      <motion.button
        onClick={() => setShowReviewForm(true)}
        whileTap={{ scale: 0.93 }}
        whileHover={{ scale: 1.05 }}
        transition={{ type: "spring", stiffness: 400, damping: 17 }}
        className="fixed bottom-24 right-5 z-40 rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/30 px-4 py-3 flex items-center gap-2 hover:bg-primary/90 transition-colors"
      >
        <PenLine className="w-5 h-5" />
        <span className="text-sm font-medium">Leave a review</span>
      </motion.button>

      {/* Review Form */}
      {spot && (
        <ReviewForm
          open={showReviewForm}
          onClose={() => setShowReviewForm(false)}
          onSubmit={handleReviewSubmit}
          spotName={spot.name}
          category={spot.category}
        />
      )}

      <BottomNav />
    </div>
  );
}
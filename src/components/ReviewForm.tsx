import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowLeft, ArrowRight, Send, Star, ThumbsDown, Minus, ThumbsUp, Sparkles, CircleCheck, Flame, CircleX } from 'lucide-react';
import { Drawer, DrawerContent } from '@/components/ui/drawer';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import AttributeSlider from './AttributeSlider';
import AchievementToast from './AchievementToast';
import ConfettiEffect from './ConfettiEffect';
import { getAttributesForCategory, SATISFACTION_LEVELS, BUSINESS_STATUS_OPTIONS } from '@/lib/review-attributes';
import { useUserPointsStore } from '@/stores/user-points-store';
import { useAchievementStore } from '@/stores/achievement-store';
import { checkAchievements } from '@/lib/achievements';
import { toast } from 'sonner';

export interface ReviewData {
  attributes: { attribute: string; score: number }[];
  satisfaction_level: 'disappointed' | 'neutral' | 'satisfied' | 'delighted';
  business_status?: 'open' | 'closed' | 'busy';
  text: string;
  points_earned: number;
}

interface ReviewFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (review: ReviewData) => void;
  spotName: string;
  category: string;
}

const STEP_LABELS = ['Attributes', 'Satisfaction', 'Details'];

const SATISFACTION_ICONS = {
  'thumbs-down': ThumbsDown,
  'minus': Minus,
  'thumbs-up': ThumbsUp,
  'sparkles': Sparkles,
} as const;

const STATUS_ICONS = {
  'circle-check': CircleCheck,
  'flame': Flame,
  'circle-x': CircleX,
} as const;

export default function ReviewForm({ open, onClose, onSubmit, spotName, category }: ReviewFormProps) {
  const [step, setStep] = useState(1);
  const [attributeRatings, setAttributeRatings] = useState<Record<string, number>>({});
  const [satisfactionLevel, setSatisfactionLevel] = useState<'disappointed' | 'neutral' | 'satisfied' | 'delighted'>('satisfied');
  const [businessStatus, setBusinessStatus] = useState<'open' | 'closed' | 'busy' | undefined>(undefined);
  const [reviewText, setReviewText] = useState('');
  const [achievementToasts, setAchievementToasts] = useState<string[]>([]);
  const [showConfetti, setShowConfetti] = useState(false);
  
  const { addReview, reviewCount, totalPoints, getCurrentLevel } = useUserPointsStore();
  const { unlockAchievement, updateProgress, progress, isUnlocked } = useAchievementStore();
  const attributes = useMemo(() => getAttributesForCategory(category), [category]);
  
  const pointsCalculation = useMemo(() => {
    const basePoints = 10;
    const ratedAttributes = Object.keys(attributeRatings).length;
    const attributePoints = ratedAttributes * 2;
    const textBonus = reviewText.length > 50 ? 5 : 0;
    const firstReviewBonus = reviewCount === 0 ? 10 : 0;
    
    return {
      base: basePoints,
      attributes: attributePoints,
      text: textBonus,
      firstReview: firstReviewBonus,
      total: basePoints + attributePoints + textBonus + firstReviewBonus,
    };
  }, [attributeRatings, reviewText, reviewCount]);
  
  const handleAttributeChange = (attributeKey: string, score: number) => {
    setAttributeRatings(prev => ({ ...prev, [attributeKey]: score }));
  };
  
  const handleSubmit = () => {
    const review: ReviewData = {
      attributes: Object.entries(attributeRatings).map(([attribute, score]) => ({ attribute, score })),
      satisfaction_level: satisfactionLevel,
      business_status: businessStatus,
      text: reviewText.trim(),
      points_earned: pointsCalculation.total,
    };
    
    const previousLevel = getCurrentLevel();
    addReview(pointsCalculation.total);
    const newLevel = getCurrentLevel();
    const newReviewCount = reviewCount + 1;
    const newTotalPoints = totalPoints + pointsCalculation.total;
    
    const isDetailedReview = reviewText.length > 50;
    const allAttributesRated = Object.keys(attributeRatings).length === attributes.length;
    const detailedReviewCount = progress['detailed_reviewer'] || 0;
    
    const achievementCheck = checkAchievements(
      newReviewCount, newTotalPoints, newLevel, previousLevel,
      isDetailedReview, allAttributesRated, detailedReviewCount
    );
    
    Object.entries(achievementCheck.progressUpdates).forEach(([id, progressValue]) => {
      updateProgress(id, progressValue);
    });
    
    const newUnlocks = achievementCheck.newAchievements.filter(id => !isUnlocked(id));
    newUnlocks.forEach(achievementId => {
      unlockAchievement(achievementId);
    });
    
    if (newUnlocks.length > 0) {
      setAchievementToasts(newUnlocks);
    }
    
    setShowConfetti(true);
    onSubmit(review);
    
    toast.custom(() => (
      <div className="flex items-center justify-between gap-4 rounded-xl border bg-background px-4 py-3 shadow-lg text-sm w-[356px]">
        <div>
          <p className="font-semibold text-foreground">Review submitted</p>
          {newUnlocks.length > 0 && (
            <p className="text-xs text-muted-foreground mt-0.5">
              {newUnlocks.length} achievement{newUnlocks.length > 1 ? 's' : ''} unlocked
            </p>
          )}
        </div>
        <span className="shrink-0 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
          +{pointsCalculation.total} pts
        </span>
      </div>
    ));
    
    setTimeout(() => {
      onClose();
      setStep(1);
      setAttributeRatings({});
      setSatisfactionLevel('satisfied');
      setBusinessStatus(undefined);
      setReviewText('');
    }, 800);
  };
  
  const canProceed = () => {
    if (step === 1) return Object.keys(attributeRatings).length > 0;
    if (step === 2) return satisfactionLevel;
    return true;
  };

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) onClose();
  };

  const pointsSummaryParts = [`Base ${pointsCalculation.base}`];
  if (pointsCalculation.attributes > 0) pointsSummaryParts.push(`Attributes ${pointsCalculation.attributes}`);
  if (pointsCalculation.text > 0) pointsSummaryParts.push(`Text ${pointsCalculation.text}`);
  if (pointsCalculation.firstReview > 0) pointsSummaryParts.push(`First review ${pointsCalculation.firstReview}`);
  
  return (
    <Drawer open={open} onOpenChange={handleOpenChange}>
      <DrawerContent className="max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-3 pb-2">
          <h2 className="text-lg font-bold truncate flex-1 min-w-0">Review {spotName}</h2>
          
          <div className="flex items-center gap-2">
            <motion.div 
              key={pointsCalculation.total}
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              className="flex items-center gap-1 bg-primary/10 text-primary text-xs font-semibold px-2.5 py-1 rounded-full"
            >
              <Star className="w-3 h-3" />
              +{pointsCalculation.total}
            </motion.div>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Segmented progress bar — broken chain */}
        <div className="flex gap-1 mx-5 mt-1 mb-2">
          {STEP_LABELS.map((label, i) => (
            <div key={label} className="h-1.5 flex-1 rounded-full bg-muted overflow-hidden">
              <motion.div
                className="h-full bg-primary rounded-full"
                initial={{ width: "0%" }}
                animate={{ width: i + 1 <= step ? "100%" : "0%" }}
                transition={{ type: "spring", stiffness: 300, damping: 25 }}
              />
            </div>
          ))}
        </div>
        
        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto px-5 pb-2">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-1 py-3"
              >
                <div className="flex items-center justify-between text-[10px] text-muted-foreground mb-2 px-0.5">
                  <span>Rate each aspect</span>
                  <span>😞 → 😍</span>
                </div>
                <div className="divide-y divide-border/50">
                {attributes.map(attribute => (
                  <AttributeSlider
                    key={attribute.key}
                    attribute={attribute}
                    value={attributeRatings[attribute.key] || null}
                    onChange={(score) => handleAttributeChange(attribute.key, score)}
                  />
                ))}
                </div>
              </motion.div>
            )}
            
            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6 py-3"
              >
                <div className="space-y-3">
                  <div className="space-y-1">
                    <h3 className="text-sm font-semibold">How was your overall experience?</h3>
                    <p className="text-xs text-muted-foreground">Pick the one that best describes your visit</p>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {SATISFACTION_LEVELS.map(level => {
                      const IconComponent = SATISFACTION_ICONS[level.icon as keyof typeof SATISFACTION_ICONS];
                      return (
                        <motion.button
                          key={level.key}
                          onClick={() => setSatisfactionLevel(level.key as ReviewData['satisfaction_level'])}
                          whileTap={{ scale: 0.93 }}
                          className={cn(
                            "p-3.5 rounded-2xl flex items-center gap-3 transition-colors duration-200",
                            satisfactionLevel === level.key
                              ? "bg-primary/15 ring-2 ring-primary"
                              : "bg-muted hover:bg-muted/80"
                          )}
                        >
                          <IconComponent className={cn(
                            "w-5 h-5 shrink-0",
                            satisfactionLevel === level.key ? "text-primary" : "text-muted-foreground"
                          )} />
                          <span className="text-sm font-medium">{level.label}</span>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
                
                <div className="space-y-3">
                  <div className="space-y-1">
                    <h3 className="text-sm font-semibold">Is this place currently…</h3>
                    <p className="text-xs text-muted-foreground">Help others know before they go (optional)</p>
                  </div>
                  <div className="flex gap-2">
                    {BUSINESS_STATUS_OPTIONS.map(status => {
                      const IconComponent = STATUS_ICONS[status.icon as keyof typeof STATUS_ICONS];
                      return (
                        <motion.button
                          key={status.key}
                          onClick={() => setBusinessStatus(prev => prev === status.key ? undefined : status.key as NonNullable<ReviewData['business_status']>)}
                          whileTap={{ scale: 0.93 }}
                          className={cn(
                            "flex-1 p-3 rounded-xl flex items-center justify-center gap-2 transition-colors duration-200",
                            businessStatus === status.key
                              ? "bg-primary/15 ring-2 ring-primary"
                              : "bg-muted hover:bg-muted/80"
                          )}
                        >
                          <IconComponent className={cn(
                            "w-4 h-4 shrink-0",
                            businessStatus === status.key ? "text-primary" : "text-muted-foreground"
                          )} />
                          <span className="text-xs font-medium">{status.label}</span>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            )}
            
            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4 py-3"
              >
                <div>
                  <Textarea
                    value={reviewText}
                    onChange={(e) => setReviewText(e.target.value)}
                    placeholder="Tell others about your experience... (optional)"
                    className="min-h-28 resize-none text-base"
                    maxLength={500}
                  />
                  <div className="flex justify-between text-xs text-muted-foreground mt-1.5">
                    <span>{reviewText.length > 50 ? '✓ +5 pts' : '50+ chars = +5 pts'}</span>
                    <span>{reviewText.length}/500</span>
                  </div>
                </div>
                
                <div className="bg-muted/60 rounded-xl px-4 py-3 text-sm text-muted-foreground">
                  <span>{pointsSummaryParts.join(' + ')} = </span>
                  <span className="font-semibold text-primary">{pointsCalculation.total} pts</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        
        {/* Sticky footer */}
        <div className="flex justify-between gap-3 px-5 py-4 border-t border-border bg-background pb-[max(1rem,env(safe-area-inset-bottom))]">
          {step > 1 ? (
            <Button variant="outline" onClick={() => setStep(step - 1)} className="flex-1">
              <ArrowLeft className="w-4 h-4 mr-1.5" />
              Back
            </Button>
          ) : (
            <div className="flex-1" />
          )}
          
          {step < 3 ? (
            <Button 
              onClick={() => setStep(step + 1)}
              disabled={!canProceed()}
              className="flex-1"
            >
              Next
              <ArrowRight className="w-4 h-4 ml-1.5" />
            </Button>
          ) : (
            <Button onClick={handleSubmit} className="flex-1">
              <Send className="w-4 h-4 mr-1.5" />
              Submit Review
            </Button>
          )}
        </div>
      </DrawerContent>
      
      {/* Confetti */}
      <AnimatePresence>
        {showConfetti && (
          <ConfettiEffect onComplete={() => setShowConfetti(false)} />
        )}
      </AnimatePresence>
      
      {/* Achievement Toasts */}
      <AnimatePresence>
        {achievementToasts.map((achievementId, index) => (
          <motion.div
            key={achievementId}
            className="fixed top-4 right-4 z-[9999]"
            style={{ top: `${1 + index * 5}rem` }}
            initial={{ opacity: 0, x: 300 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 300 }}
          >
            <AchievementToast
              achievementId={achievementId}
              onComplete={() => {
                setAchievementToasts(prev => prev.filter(id => id !== achievementId));
              }}
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </Drawer>
  );
}

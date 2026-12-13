import { motion } from 'framer-motion';
import { Trophy, Star, Crown, Zap } from 'lucide-react';
import { Achievement } from '@/stores/achievement-store';
import { ACHIEVEMENTS } from '@/lib/achievements';
import { cn } from '@/lib/utils';

interface AchievementToastProps {
  achievementId: string;
  onComplete?: () => void;
}

const getRarityIcon = (rarity: Achievement['rarity']) => {
  switch (rarity) {
    case 'common': return Star;
    case 'rare': return Zap;
    case 'epic': return Trophy;
    case 'legendary': return Crown;
    default: return Star;
  }
};

const getRarityGradient = (rarity: Achievement['rarity']) => {
  switch (rarity) {
    case 'common': return 'from-green-400 to-green-600';
    case 'rare': return 'from-blue-400 to-blue-600';
    case 'epic': return 'from-purple-400 to-purple-600';
    case 'legendary': return 'from-orange-400 to-orange-600';
    default: return 'from-gray-400 to-gray-600';
  }
};

export default function AchievementToast({ achievementId, onComplete }: AchievementToastProps) {
  const achievement = ACHIEVEMENTS[achievementId];
  
  if (!achievement) return null;
  
  const Icon = getRarityIcon(achievement.rarity);
  const gradientClass = getRarityGradient(achievement.rarity);
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 50, scale: 0.3 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.3 }}
      transition={{ 
        type: "spring", 
        duration: 0.6,
        bounce: 0.4
      }}
      onAnimationComplete={() => {
        // Auto-dismiss after 4 seconds
        setTimeout(() => {
          onComplete?.();
        }, 4000);
      }}
      className="relative overflow-hidden rounded-xl p-4 shadow-lg border-2 border-primary/20 bg-card text-card-foreground"
    >
      {/* Background gradient overlay */}
      <div className="absolute inset-0 opacity-5 bg-gradient-to-br from-primary/20 to-primary/30" />
      
      {/* Sparkle effects for rare+ achievements */}
      {achievement.rarity !== 'common' && (
        <>
          <motion.div
            className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full"
            animate={{ 
              scale: [1, 1.5, 1], 
              opacity: [1, 0.5, 1] 
            }}
            transition={{ 
              duration: 2, 
              repeat: Infinity,
              delay: 0.5
            }}
          />
          <motion.div
            className="absolute bottom-3 left-3 w-1.5 h-1.5 bg-secondary rounded-full"
            animate={{ 
              scale: [1, 1.3, 1], 
              opacity: [1, 0.3, 1] 
            }}
            transition={{ 
              duration: 1.5, 
              repeat: Infinity,
              delay: 1
            }}
          />
        </>
      )}
      
      <div className="relative flex items-center gap-3">
        {/* Achievement icon with gradient background */}
        <div className="flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center bg-primary text-primary-foreground shadow-md">
          <motion.div
            initial={{ rotate: -180, scale: 0 }}
            animate={{ rotate: 0, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.4 }}
          >
            <Icon className="w-6 h-6" />
          </motion.div>
        </div>
        
        {/* Achievement content */}
        <div className="flex-1 min-w-0">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="flex items-center gap-2 mb-1"
          >
            <span className="text-2xl" role="img" aria-label={achievement.title}>
              {achievement.emoji}
            </span>
            <h4 className="font-semibold text-foreground text-sm truncate">
              {achievement.title}
            </h4>
            <span className="text-xs font-medium px-2 py-0.5 rounded-full capitalize bg-primary/10 text-primary">
              {achievement.rarity}
            </span>
          </motion.div>
          
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-xs text-muted-foreground"
          >
            {achievement.description}
          </motion.p>
        </div>
      </div>
      
      {/* Achievement unlocked label */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="absolute top-2 left-2 text-xs font-medium text-muted-foreground opacity-75"
      >
        Achievement Unlocked!
      </motion.div>
    </motion.div>
  );
}
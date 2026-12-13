import { Achievement } from '@/stores/achievement-store';

export const ACHIEVEMENTS: Record<string, Achievement> = {
  first_review: {
    id: 'first_review',
    title: 'First Steps',
    description: 'Submit your first review',
    emoji: '🎯',
    rarity: 'common',
    category: 'reviews'
  },
  reviews_5: {
    id: 'reviews_5',
    title: 'Getting Started',
    description: 'Submit 5 reviews',
    emoji: '📝',
    rarity: 'common',
    category: 'reviews'
  },
  reviews_10: {
    id: 'reviews_10',
    title: 'Regular Contributor',
    description: 'Submit 10 reviews',
    emoji: '🌟',
    rarity: 'rare',
    category: 'reviews'
  },
  reviews_25: {
    id: 'reviews_25',
    title: 'Review Expert',
    description: 'Submit 25 reviews',
    emoji: '🏆',
    rarity: 'epic',
    category: 'reviews'
  },
  reviews_50: {
    id: 'reviews_50',
    title: 'Review Master',
    description: 'Submit 50 reviews',
    emoji: '👑',
    rarity: 'legendary',
    category: 'reviews'
  },
  
  points_100: {
    id: 'points_100',
    title: 'Century Club',
    description: 'Earn 100 points',
    emoji: '💯',
    rarity: 'common',
    category: 'points'
  },
  points_500: {
    id: 'points_500',
    title: 'High Scorer',
    description: 'Earn 500 points',
    emoji: '🚀',
    rarity: 'rare',
    category: 'points'
  },
  points_1000: {
    id: 'points_1000',
    title: 'Point Collector',
    description: 'Earn 1,000 points',
    emoji: '💎',
    rarity: 'epic',
    category: 'points'
  },
  
  level_contributor: {
    id: 'level_contributor',
    title: 'Contributor',
    description: 'Reach Contributor level',
    emoji: '📈',
    rarity: 'common',
    category: 'levels'
  },
  level_local_expert: {
    id: 'level_local_expert',
    title: 'Local Expert',
    description: 'Reach Local Expert level',
    emoji: '🎓',
    rarity: 'rare',
    category: 'levels'
  },
  level_trusted_reviewer: {
    id: 'level_trusted_reviewer',
    title: 'Trusted Reviewer',
    description: 'Reach Trusted Reviewer level',
    emoji: '⭐',
    rarity: 'epic',
    category: 'levels'
  },
  
  detailed_reviewer: {
    id: 'detailed_reviewer',
    title: 'Detailed Reviewer',
    description: 'Write 10 detailed reviews (50+ characters)',
    emoji: '📚',
    rarity: 'rare',
    category: 'special'
  },
  attribute_specialist: {
    id: 'attribute_specialist',
    title: 'Attribute Specialist',
    description: 'Rate all attributes in a single review',
    emoji: '🎯',
    rarity: 'rare',
    category: 'special'
  }
};

export interface AchievementCheck {
  newAchievements: string[];
  progressUpdates: Record<string, number>;
}

export function checkAchievements(
  reviewCount: number,
  totalPoints: number,
  currentLevel: { key: string },
  previousLevel: { key: string } | null,
  isDetailedReview: boolean,
  allAttributesRated: boolean,
  detailedReviewCount: number = 0
): AchievementCheck {
  const newAchievements: string[] = [];
  const progressUpdates: Record<string, number> = {};
  
  // Review count achievements
  if (reviewCount === 1) newAchievements.push('first_review');
  if (reviewCount === 5) newAchievements.push('reviews_5');
  if (reviewCount === 10) newAchievements.push('reviews_10');
  if (reviewCount === 25) newAchievements.push('reviews_25');
  if (reviewCount === 50) newAchievements.push('reviews_50');
  
  // Points achievements
  if (totalPoints >= 100 && totalPoints < 500) newAchievements.push('points_100');
  if (totalPoints >= 500 && totalPoints < 1000) newAchievements.push('points_500');
  if (totalPoints >= 1000) newAchievements.push('points_1000');
  
  // Level achievements (only when level actually changes)
  if (previousLevel && previousLevel.key !== currentLevel.key) {
    if (currentLevel.key === 'contributor') newAchievements.push('level_contributor');
    if (currentLevel.key === 'local_expert') newAchievements.push('level_local_expert');
    if (currentLevel.key === 'trusted_reviewer') newAchievements.push('level_trusted_reviewer');
  }
  
  // Special achievements
  if (allAttributesRated) newAchievements.push('attribute_specialist');
  
  // Track progress for detailed reviewer
  if (isDetailedReview) {
    const newDetailedCount = detailedReviewCount + 1;
    progressUpdates['detailed_reviewer'] = newDetailedCount;
    if (newDetailedCount === 10) newAchievements.push('detailed_reviewer');
  }
  
  return { newAchievements, progressUpdates };
}

export function getAchievementRarityColor(rarity: Achievement['rarity']): string {
  switch (rarity) {
    case 'common': return 'text-green-600';
    case 'rare': return 'text-blue-600';
    case 'epic': return 'text-purple-600';
    case 'legendary': return 'text-orange-600';
    default: return 'text-muted-foreground';
  }
}

export function getAchievementRarityBg(rarity: Achievement['rarity']): string {
  switch (rarity) {
    case 'common': return 'bg-green-100 border-green-200';
    case 'rare': return 'bg-blue-100 border-blue-200';
    case 'epic': return 'bg-purple-100 border-purple-200';
    case 'legendary': return 'bg-orange-100 border-orange-200';
    default: return 'bg-muted';
  }
}
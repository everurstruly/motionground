import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, MapPin, Shield, CheckCircle, XCircle, Clock, MessageSquare, TrendingUp, Users, Pencil, Settings } from 'lucide-react';
import { hubs, rideHistory, calculateSplit, getQueueVehicle, leaderboardUsers } from '@/lib/mock-data';
import { useRideCommitmentStore } from '@/stores/ride-commitment-store';
import { useReliabilityStore } from '@/stores/reliability-store';
import { useUserPointsStore } from '@/stores/user-points-store';
import { useAchievementStore } from '@/stores/achievement-store';
import { ACHIEVEMENTS } from '@/lib/achievements';
import { useHubStore } from '@/stores/hub-store';
import BottomNav from '@/components/BottomNav';
import StatusBadge from '@/components/StatusBadge';
import ProfileStats from '@/components/ProfileStats';
import LeaderboardCard from '@/components/LeaderboardCard';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

export default function ProfilePage() {
  const navigate = useNavigate();
  const { selectedHubId, setSelectedHub } = useHubStore();
  const { 
    currentUserId, 
    initUser, 
    getUserReliability, 
    isUserBanned, 
    getBanTimeRemaining,
  } = useReliabilityStore();
  
  const { totalPoints, reviewCount, getCurrentLevel, getProgressToNext } = useUserPointsStore();
  const { unlockedAchievements, getUnlockedCount } = useAchievementStore();

  useEffect(() => {
    initUser(currentUserId);
  }, [currentUserId, initUser]);

  const { completedRides } = useRideCommitmentStore();
  // Merge store completed rides with static mock history (deduped)
  const allHistory = [
    ...completedRides,
    ...rideHistory.filter(r => !completedRides.some(cr => cr.id === r.id)),
  ];
  const [historyFilter, setHistoryFilter] = useState<'all' | 'DEPARTED' | 'EXPIRED' | 'CANCELLED'>('all');
  const filteredHistory = historyFilter === 'all' ? allHistory : allHistory.filter(r => r.status === historyFilter);

  const reliability = getUserReliability(currentUserId);
  const isBanned = isUserBanned(currentUserId);
  const banTimeRemaining = getBanTimeRemaining(currentUserId);
  const currentHub = hubs.find(h => h.id === selectedHubId);
  
  const currentLevel = getCurrentLevel();
  const progressToNext = getProgressToNext();

  const formatBanTime = (mins: number) => {
    if (mins < 60) return `${mins}m`;
    return `${Math.floor(mins / 60)}h ${mins % 60}m`;
  };

  // Stats for the grid
  const profileStats = [
    {
      icon: MessageSquare,
      label: 'Reviews',
      value: reviewCount,
      description: 'contributions',
      variant: 'primary' as const
    },
    {
      icon: TrendingUp,
      label: 'Points',
      value: totalPoints,
      description: currentLevel.label,
      variant: 'secondary' as const
    },
    {
      icon: Shield,
      label: 'Reliability',
      value: reliability?.reliabilityScore.toFixed(1) || '0.0',
      description: `${reliability?.totalRides || 0} rides`,
      variant: 'default' as const
    },
    {
      icon: Users,
      label: 'Rank',
      value: `#${leaderboardUsers.find(u => u.id === 'current')?.rank || '-'}`,
      description: 'of contributors',
      variant: 'default' as const
    }
  ];

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="px-5 pt-4 pb-4 sm:pt-5 top-safe flex items-center justify-between">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-3xl font-bold text-foreground">Profile</h1>
        </motion.div>
        <div className="flex items-center gap-2">
          <button onClick={() => navigate('/profile/edit')} className="w-10 h-10 rounded-full bg-card flex items-center justify-center">
            <Pencil className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>
      </div>

      {/* Hero Section */}
      <div className="px-5 mb-6">
        <div className="bg-card rounded-2xl p-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center">
              <span className="text-2xl font-bold text-primary-foreground">Y</span>
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h2 className="text-xl font-semibold text-foreground">You</h2>
                <Badge 
                  variant="secondary" 
                  className="text-xs"
                >
                  {currentLevel.label}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                {totalPoints} points • {reviewCount} review{reviewCount !== 1 ? 's' : ''}
              </p>
            </div>
          </div>
          
          {/* Level Progress */}
          {progressToNext && (
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>{progressToNext.needed} pts to next level</span>
                <span>{Math.round(progressToNext.percentage)}%</span>
              </div>
              <Progress value={progressToNext.percentage} className="h-2" />
            </div>
          )}
        </div>
      </div>

      {/* Quick Stats */}
      <div className="px-5 mb-6">
        <ProfileStats stats={profileStats} />
      </div>

      {/* Tabbed Content */}
      <div className="px-5">
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="activity">Activity</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>
          
          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6 mt-0">
            {/* Location Setting */}
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3 px-1">
                Your Location
              </p>
              <div className="bg-card rounded-2xl overflow-hidden">
                {hubs.slice(0, 4).map((hub, i) => (
                  <button
                    key={hub.id}
                    onClick={() => setSelectedHub(hub.id)}
                    className={cn(
                      "w-full flex items-center justify-between p-4 transition-colors",
                      i !== 0 && "border-t border-border/30",
                      selectedHubId === hub.id && "bg-primary/5"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <MapPin className={cn(
                        "w-5 h-5",
                        selectedHubId === hub.id ? "text-primary" : "text-muted-foreground"
                      )} />
                      <span className={cn(
                        "font-medium",
                        selectedHubId === hub.id ? "text-foreground" : "text-muted-foreground"
                      )}>
                        {hub.name}
                      </span>
                    </div>
                    {selectedHubId === hub.id && (
                      <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                        <CheckCircle className="w-3 h-3 text-primary-foreground" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Leaderboard */}
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3 px-1">
                Community Rankings
              </p>
              <LeaderboardCard 
                users={leaderboardUsers} 
                currentUserId="current" 
              />
            </div>

            {/* Achievements Section */}
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3 px-1">
                Achievements ({getUnlockedCount()})
              </p>
              <div className="bg-card rounded-2xl p-5">
                {unlockedAchievements.length === 0 ? (
                  <div className="text-center py-4">
                    <div className="text-4xl mb-2">🏆</div>
                    <p className="text-sm text-muted-foreground">No achievements yet</p>
                    <p className="text-xs text-muted-foreground mt-1">Submit your first review to get started!</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-3">
                    {unlockedAchievements.slice(0, 12).map(achievementId => {
                      const achievement = ACHIEVEMENTS[achievementId];
                      if (!achievement) return null;
                      
                      return (
                        <div
                          key={achievementId}
                          className="flex flex-col items-center p-3 rounded-lg bg-muted/30 text-center"
                        >
                          <span className="text-2xl mb-1" role="img" aria-label={achievement.title}>
                            {achievement.emoji}
                          </span>
                          <span className="text-xs font-medium text-foreground leading-tight">
                            {achievement.title}
                          </span>
                          <span className="text-[10px] text-muted-foreground mt-0.5 capitalize">
                            {achievement.rarity}
                          </span>
                        </div>
                      );
                    })}
                    {unlockedAchievements.length > 12 && (
                      <div className="flex flex-col items-center justify-center p-3 rounded-lg bg-muted/30 text-center">
                        <span className="text-lg font-semibold text-muted-foreground">
                          +{unlockedAchievements.length - 12}
                        </span>
                        <span className="text-[10px] text-muted-foreground">more</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Detailed Reliability */}
            {reliability && (
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3 px-1">
                  Reliability Details
                </p>
                <div className="bg-card rounded-2xl p-5">
                  {isBanned && banTimeRemaining ? (
                    <div className="flex items-center gap-3 text-destructive mb-4">
                      <XCircle className="w-5 h-5" />
                      <div>
                        <p className="font-semibold">Suspended</p>
                        <p className="text-xs opacity-80">{formatBanTime(banTimeRemaining)} remaining</p>
                      </div>
                    </div>
                  ) : null}
                  
                  <div className="grid grid-cols-3 gap-4">
                    <div className="text-center">
                      <p className="text-lg font-bold text-foreground">{reliability.totalRides}</p>
                      <p className="text-[10px] text-muted-foreground">Total Rides</p>
                    </div>
                    <div className="text-center">
                      <p className="text-lg font-bold text-primary">{reliability.confirmedArrivals}</p>
                      <p className="text-[10px] text-muted-foreground">Confirmed</p>
                    </div>
                    <div className="text-center">
                      <p className="text-lg font-bold text-destructive">{reliability.noShowCount}</p>
                      <p className="text-[10px] text-muted-foreground">No-shows</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </TabsContent>

          {/* Activity Tab */}
          <TabsContent value="activity" className="mt-0">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3 px-1">
                Ride History
              </p>
              <div className="flex gap-2 mb-3 px-1">
                {([['all', 'All'], ['DEPARTED', 'Completed'], ['EXPIRED', 'Expired'], ['CANCELLED', 'Cancelled']] as const).map(([value, label]) => (
                  <button
                    key={value}
                    onClick={() => setHistoryFilter(value)}
                    className={cn(
                      "px-3 py-1 rounded-full text-xs font-medium transition-colors",
                      historyFilter === value
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className="bg-card rounded-2xl overflow-hidden">
                {filteredHistory.length === 0 ? (
                  <div className="p-5 text-center text-sm text-muted-foreground">No rides in this category</div>
                ) : (
                  filteredHistory.map((ride, i) => {
                    const split = calculateSplit(ride.total_cost, getQueueVehicle(ride), ride.members.length, ride.max_seats);
                    return (
                      <div
                        key={ride.id}
                        className={cn(
                          "p-4 flex items-center justify-between",
                          i !== 0 && "border-t border-border/30"
                        )}
                      >
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-foreground text-sm truncate">
                            {ride.origin_name} → {ride.destination_name}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-xs text-muted-foreground">
                              {format(new Date(ride.created_at), 'MMM d, h:mm a')}
                            </span>
                            <StatusBadge status={ride.status} />
                          </div>
                        </div>
                        <p className="text-sm font-semibold text-foreground ml-3">₦{split.passengerShare}</p>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="mt-0">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3 px-1">
                Settings
              </p>
              <div className="bg-card rounded-2xl overflow-hidden">
                {[
                  { label: 'Payment methods', path: '/profile/settings' },
                  { label: 'Notifications', path: '/profile/settings' },
                  { label: 'Privacy', path: '/profile/settings' },
                  { label: 'Help & Support', path: '/profile/settings' },
                ].map((item, i) => (
                  <button
                    key={item.label}
                    onClick={() => navigate(item.path)}
                    className={cn(
                      "w-full flex items-center justify-between p-4 transition-colors active:bg-muted/50",
                      i !== 0 && "border-t border-border/30"
                    )}
                  >
                    <span className="font-medium text-foreground">{item.label}</span>
                    <ChevronRight className="w-5 h-5 text-muted-foreground" />
                  </button>
                ))}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      <BottomNav />
    </div>
  );
}
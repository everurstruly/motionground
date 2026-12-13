import { Users, Store, Navigation, TrendingUp, AlertTriangle, Star, Award, MessageSquare, Trophy, Medal } from 'lucide-react';
import { queues, spots, hubs, reviews, leaderboardUsers, getQueueVehicle, getVehicleMaxSeats } from '@/lib/mock-data';
import { 
  ChartContainer, 
  ChartTooltip, 
  ChartTooltipContent,
  type ChartConfig 
} from '@/components/ui/chart';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer 
} from 'recharts';
import { Badge } from '@/components/ui/badge';
import { USER_LEVELS } from '@/stores/user-points-store';

export default function AdminDashboardPage() {
  const activeQueues = queues.filter(q => q.status === 'OPEN' || q.status === 'FULL');
  const departedQueues = queues.filter(q => q.status === 'DEPARTED');

  // Queue/Spot stats
  const stats = [
    { label: 'Active Queues', value: activeQueues.length, icon: Users, color: 'text-primary' },
    { label: 'Total Spots', value: spots.length, icon: Store, color: 'text-captain-badge' },
    { label: 'Departed Today', value: departedQueues.length, icon: Navigation, color: 'text-queue-open' },
    { label: 'Active Hubs', value: hubs.filter(h => h.active_queues > 0).length, icon: TrendingUp, color: 'text-info' },
  ];

  // Review metrics
  const totalReviews = spots.reduce((sum, s) => sum + s.review_count, 0);
  const avgRating = spots.length > 0 
    ? (spots.reduce((sum, s) => sum + s.rating, 0) / spots.length).toFixed(1) 
    : '0.0';
  const totalPointsEarned = leaderboardUsers.reduce((sum, u) => sum + u.points, 0);
  const activeContributors = leaderboardUsers.length;

  const reviewStats = [
    { label: 'Total Reviews', value: totalReviews, icon: MessageSquare, color: 'text-primary' },
    { label: 'Avg Rating', value: avgRating, icon: Star, color: 'text-captain-badge' },
    { label: 'Points Earned', value: totalPointsEarned.toLocaleString(), icon: Award, color: 'text-queue-open' },
    { label: 'Contributors', value: activeContributors, icon: Users, color: 'text-info' },
  ];

  // Reviews by spot chart data
  const reviewsBySpot = spots.map(s => ({
    name: s.name.length > 12 ? s.name.slice(0, 12) + '…' : s.name,
    reviews: s.review_count,
    rating: s.rating,
  }));

  const reviewsBySpotConfig: ChartConfig = {
    reviews: { label: 'Reviews', color: 'hsl(var(--primary))' },
  };

  // Rating distribution
  const ratingRanges = [
    { range: '3.5-4.0', count: spots.filter(s => s.rating >= 3.5 && s.rating < 4.0).length },
    { range: '4.0-4.5', count: spots.filter(s => s.rating >= 4.0 && s.rating < 4.5).length },
    { range: '4.5-5.0', count: spots.filter(s => s.rating >= 4.5).length },
  ];

  const ratingDistConfig: ChartConfig = {
    count: { label: 'Spots', color: 'hsl(var(--captain-badge))' },
  };

  // Level distribution for pie chart
  const levelDistribution = USER_LEVELS.map(level => {
    const count = leaderboardUsers.filter(u => u.level.label === level.label).length;
    return { name: level.label, value: count };
  }).filter(l => l.value > 0);

  const LEVEL_COLORS = [
    'hsl(var(--muted-foreground))', // Newcomer
    'hsl(38 92% 50%)',              // Contributor 
    'hsl(217 91% 60%)',             // Local Expert
    'hsl(142 71% 45%)',             // Trusted Reviewer
  ];

  const levelChartConfig: ChartConfig = {
    Newcomer: { label: 'Newcomer', color: LEVEL_COLORS[0] },
    Contributor: { label: 'Contributor', color: LEVEL_COLORS[1] },
    'Local Expert': { label: 'Local Expert', color: LEVEL_COLORS[2] },
    'Trusted Reviewer': { label: 'Trusted Reviewer', color: LEVEL_COLORS[3] },
  };

  // Top contributors (top 5)
  const topContributors = leaderboardUsers.slice(0, 5);

  // Attribute insights - calculate average scores from reviews
  const attributeAverages = reviews.reduce((acc, review) => {
    review.attributes.forEach(attr => {
      if (!acc[attr.attribute]) {
        acc[attr.attribute] = { total: 0, count: 0 };
      }
      acc[attr.attribute].total += attr.score;
      acc[attr.attribute].count += 1;
    });
    return acc;
  }, {} as Record<string, { total: number; count: number }>);

  const attributeData = Object.entries(attributeAverages).map(([key, data]) => ({
    attribute: key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
    score: Number((data.total / data.count).toFixed(1)),
    fill: 'hsl(var(--primary))',
  }));

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-2xl font-display font-bold text-foreground">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Overview of campus logistics</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="glass-card p-5">
            <div className="flex items-center justify-between mb-3">
              <Icon className={`w-5 h-5 ${color}`} />
              <span className="text-3xl font-display font-bold text-foreground">{value}</span>
            </div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider">{label}</p>
          </div>
        ))}
      </div>

      {/* Review Analytics Stats */}
      <div className="mb-8">
        <h2 className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-4">
          Review Analytics
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {reviewStats.map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="glass-card p-5">
              <div className="flex items-center justify-between mb-3">
                <Icon className={`w-5 h-5 ${color}`} />
                <span className="text-3xl font-display font-bold text-foreground">{value}</span>
              </div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Reviews by Spot */}
        <div className="glass-card p-5">
          <h2 className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-4">
            Reviews by Spot
          </h2>
          <ChartContainer config={reviewsBySpotConfig} className="h-[200px]">
            <BarChart data={reviewsBySpot} layout="vertical" margin={{ left: 0, right: 20 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" />
              <YAxis 
                dataKey="name" 
                type="category" 
                width={100} 
                tick={{ fontSize: 11 }} 
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="reviews" fill="hsl(var(--primary))" radius={4} />
            </BarChart>
          </ChartContainer>
        </div>

        {/* Rating Distribution */}
        <div className="glass-card p-5">
          <h2 className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-4">
            Rating Distribution
          </h2>
          <ChartContainer config={ratingDistConfig} className="h-[200px]">
            <BarChart data={ratingRanges} margin={{ left: 0, right: 20 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="range" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="count" fill="hsl(var(--captain-badge))" radius={4} />
            </BarChart>
          </ChartContainer>
        </div>

        {/* Level Distribution */}
        <div className="glass-card p-5">
          <h2 className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-4">
            Contributor Levels
          </h2>
          <ChartContainer config={levelChartConfig} className="h-[200px]">
            <PieChart>
              <ChartTooltip content={<ChartTooltipContent hideIndicator />} />
              <Pie
                data={levelDistribution}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={2}
              >
                {levelDistribution.map((entry, index) => {
                  const levelIndex = USER_LEVELS.findIndex(l => l.label === entry.name);
                  return (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={LEVEL_COLORS[levelIndex >= 0 ? levelIndex : 0]} 
                    />
                  );
                })}
              </Pie>
            </PieChart>
          </ChartContainer>
          <div className="flex flex-wrap justify-center gap-3 mt-3">
            {levelDistribution.map((entry, index) => {
              const levelIndex = USER_LEVELS.findIndex(l => l.label === entry.name);
              return (
                <div key={entry.name} className="flex items-center gap-1.5 text-xs">
                  <div 
                    className="w-2.5 h-2.5 rounded-full" 
                    style={{ backgroundColor: LEVEL_COLORS[levelIndex >= 0 ? levelIndex : 0] }}
                  />
                  <span className="text-muted-foreground">{entry.name}: {entry.value}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Attribute Insights */}
        <div className="glass-card p-5">
          <h2 className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-4">
            Attribute Scores (Avg)
          </h2>
          <div className="space-y-3">
            {attributeData.map((attr) => (
              <div key={attr.attribute} className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground w-28 truncate">{attr.attribute}</span>
                <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-primary rounded-full transition-all"
                    style={{ width: `${(attr.score / 5) * 100}%` }}
                  />
                </div>
                <span className="text-sm font-semibold text-foreground w-8 text-right">{attr.score}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active Queues */}
        <div className="glass-card p-5">
          <h2 className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-4">
            Live Queues
          </h2>
          <div className="space-y-3">
            {activeQueues.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No active queues</p>
            ) : (
              activeQueues.slice(0, 5).map(q => (
                <div key={q.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {q.origin_name} → {q.destination_name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Capt. {q.captain_name} • {q.members.length}/{getVehicleMaxSeats(getQueueVehicle(q), q.max_seats)} riders
                    </p>
                  </div>
                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                    q.status === 'OPEN' ? 'bg-queue-open/20 text-queue-open' : 'bg-queue-full/20 text-queue-full'
                  }`}>
                    {q.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Top Contributors */}
        <div className="glass-card p-5">
          <h2 className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-4">
            Top Contributors
          </h2>
          <div className="space-y-3">
            {topContributors.map((user) => (
              <div key={user.id} className="flex items-center gap-3 p-3 rounded-lg bg-muted/30">
                <div className="flex items-center justify-center w-7">
                  {user.rank === 1 ? (
                    <Trophy className="w-4 h-4 text-yellow-600" />
                  ) : user.rank === 2 ? (
                    <Medal className="w-4 h-4 text-gray-500" />
                  ) : user.rank === 3 ? (
                    <Medal className="w-4 h-4 text-amber-600" />
                  ) : (
                    <span className="text-xs font-bold text-muted-foreground">#{user.rank}</span>
                  )}
                </div>
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="text-xs font-bold text-primary">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-foreground truncate">{user.name}</p>
                    <Badge 
                      variant="secondary" 
                      className="text-[10px] px-1.5 py-0"
                      style={{ 
                        backgroundColor: `hsl(${user.level.color})`,
                        color: 'white'
                      }}
                    >
                      {user.level.label}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">{user.reviewCount} reviews</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-foreground">{user.points}</p>
                  <p className="text-[10px] text-muted-foreground">pts</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Alerts */}
      <div className="mt-6 glass-card border-warning/30 bg-warning/5 p-5">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-warning flex-shrink-0" />
          <div>
            <h3 className="text-sm font-semibold text-warning">Demo Mode</h3>
            <p className="text-xs text-warning/80 mt-1">
              This admin dashboard is running with mock data. Connect Lovable Cloud to enable real database operations.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

import { Trophy, Medal, Award, Shield } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export interface LeaderboardUser {
  id: string;
  name: string;
  points: number;
  level: {
    label: string;
    color: string;
  };
  reviewCount: number;
  rank: number;
}

interface LeaderboardCardProps {
  users: LeaderboardUser[];
  currentUserId?: string;
  showFullList?: boolean;
  className?: string;
}

function getRankIcon(rank: number) {
  switch (rank) {
    case 1: return Trophy;
    case 2: return Medal;
    case 3: return Award;
    default: return Shield;
  }
}

function getRankColor(rank: number) {
  switch (rank) {
    case 1: return 'text-yellow-600';
    case 2: return 'text-gray-500';
    case 3: return 'text-amber-600';
    default: return 'text-muted-foreground';
  }
}

export default function LeaderboardCard({ 
  users, 
  currentUserId, 
  showFullList = false, 
  className 
}: LeaderboardCardProps) {
  const displayUsers = showFullList ? users : users.slice(0, 5);

  return (
    <div className={cn("bg-card rounded-2xl overflow-hidden", className)}>
      <div className="px-5 py-4 border-b border-border/30">
        <div className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-primary" />
          <h3 className="text-lg font-semibold text-foreground">Top Contributors</h3>
        </div>
        <p className="text-xs text-muted-foreground mt-1">Community leaders by contribution points</p>
      </div>
      
      <div className="divide-y divide-border/30">
        {displayUsers.map((user, index) => {
          const RankIcon = getRankIcon(user.rank);
          const isCurrentUser = currentUserId === user.id;
          
          return (
            <div
              key={user.id}
              className={cn(
                "px-5 py-4 flex items-center gap-3 transition-colors",
                isCurrentUser && "bg-primary/5 border-primary/20"
              )}
            >
              <div className="flex items-center justify-center w-8">
                {user.rank <= 3 ? (
                  <RankIcon className={cn("w-5 h-5", getRankColor(user.rank))} />
                ) : (
                  <span className="text-sm font-bold text-muted-foreground">#{user.rank}</span>
                )}
              </div>
              
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <span className="text-sm font-bold text-primary">
                  {user.name.charAt(0).toUpperCase()}
                </span>
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <p className={cn(
                    "text-sm font-medium truncate",
                    isCurrentUser ? "text-primary" : "text-foreground"
                  )}>
                    {isCurrentUser ? "You" : user.name}
                  </p>
                  <Badge 
                    variant="secondary" 
                    className="text-xs"
                    style={{ 
                      backgroundColor: `hsl(${user.level.color})`,
                      color: 'white'
                    }}
                  >
                    {user.level.label}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  {user.reviewCount} review{user.reviewCount !== 1 ? 's' : ''}
                </p>
              </div>
              
              <div className="text-right">
                <p className="text-lg font-bold text-foreground">{user.points}</p>
                <p className="text-xs text-muted-foreground">pts</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
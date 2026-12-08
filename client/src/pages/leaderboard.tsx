import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Trophy, Medal, Award, Gift, Snowflake, Users } from "lucide-react";

// One player who has found their Santa
type LeaderboardEntry = {
  code: string;
  completedAt: string;
  matchCreatedAt: string;
  timeDifferenceMs: number;
};

function formatDuration(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) {
    const remainingHours = hours % 24;
    return remainingHours > 0 
      ? `${days} day${days > 1 ? 's' : ''} ${remainingHours} hr${remainingHours > 1 ? 's' : ''}`
      : `${days} day${days > 1 ? 's' : ''}`;
  }
  if (hours > 0) {
    const remainingMinutes = minutes % 60;
    return remainingMinutes > 0
      ? `${hours} hr${hours > 1 ? 's' : ''} ${remainingMinutes} min`
      : `${hours} hr${hours > 1 ? 's' : ''}`;
  }
  if (minutes > 0) {
    const remainingSeconds = seconds % 60;
    return remainingSeconds > 0
      ? `${minutes} min ${remainingSeconds} sec`
      : `${minutes} min`;
  }
  return `${seconds} sec`;
}

function getRankIcon(rank: number) {
  if (rank === 1) {
    return <Trophy className="w-6 h-6 text-[#FFD700]" />;
  }
  if (rank === 2) {
    return <Medal className="w-6 h-6 text-[#C0C0C0]" />;
  }
  if (rank === 3) {
    return <Award className="w-6 h-6 text-[#CD7F32]" />;
  }
  return null;
}

function getRankStyle(rank: number) {
  if (rank === 1) {
    return "border-l-4 border-l-[#FFD700] bg-[#FFD700]/5";
  }
  if (rank === 2) {
    return "border-l-4 border-l-[#C0C0C0] bg-[#C0C0C0]/5";
  }
  if (rank === 3) {
    return "border-l-4 border-l-[#CD7F32] bg-[#CD7F32]/5";
  }
  return "";
}

function LeaderboardRow({ entry, rank }: { entry: LeaderboardEntry; rank: number }) {
  const rankIcon = getRankIcon(rank);
  const isTopThree = rank <= 3;

  return (
    <div
      className={`flex items-center gap-3 p-3 rounded-lg bg-muted/50 ${getRankStyle(rank)}`}
      data-testid={`leaderboard-entry-${rank}`}
    >
      <div className="w-10 h-10 rounded-full bg-background flex items-center justify-center flex-shrink-0 border border-border">
        {rankIcon || (
          <span className="text-sm font-bold text-muted-foreground">
            {rank}
          </span>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className={`text-foreground truncate ${isTopThree ? "font-bold text-base" : "font-medium text-sm"}`}>
          {entry.code}
        </p>
        <p className="text-xs text-muted-foreground">
          {formatDuration(entry.timeDifferenceMs)}
        </p>
      </div>
      {isTopThree && (
        <div className={`px-2 py-1 rounded text-xs font-medium ${
          rank === 1
            ? "bg-[#FFD700]/20 text-[#B8860B]"
            : rank === 2
              ? "bg-[#C0C0C0]/20 text-[#808080]"
              : "bg-[#CD7F32]/20 text-[#8B4513]"
        }`}>
          {rank === 1 ? "1st" : rank === 2 ? "2nd" : "3rd"}
        </div>
      )}
    </div>
  );
}

export default function Leaderboard() {
  const { data: leaderboard, isLoading } = useQuery<LeaderboardEntry[]>({
    queryKey: ["/api/leaderboard"],
    retry: false,
    // Load the current ranking every time the page is opened
    staleTime: 0,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background pb-20" data-testid="page-leaderboard">
        <header className="bg-gradient-to-r from-[#C41E3A] to-[#8B0000] text-white py-4 px-4 relative overflow-hidden">
          <div className="absolute top-2 right-4 opacity-20">
            <Snowflake className="w-6 h-6" />
          </div>
          <div className="absolute bottom-1 left-6 opacity-15">
            <Snowflake className="w-5 h-5" />
          </div>
          <div className="max-w-md mx-auto flex items-center gap-2">
            <Trophy className="w-6 h-6" />
            <h1 className="text-xl font-bold">Leaderboard</h1>
          </div>
        </header>
        <main className="px-4 py-6 max-w-md mx-auto space-y-4">
          <Card className="border-t-4 border-t-[#FFD700]">
            <CardContent className="pt-6">
              <Skeleton className="h-8 w-24 mx-auto mb-2" />
              <Skeleton className="h-4 w-32 mx-auto" />
            </CardContent>
          </Card>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-20 w-full rounded-lg" />
            ))}
          </div>
        </main>
      </div>
    );
  }

  const totalCompleted = leaderboard?.length ?? 0;
  const topThree = leaderboard?.slice(0, 3) ?? [];
  const otherPlayers = leaderboard?.slice(3) ?? [];

  return (
    <div className="min-h-screen bg-background pb-24" data-testid="page-leaderboard">
      <header className="bg-gradient-to-r from-[#C41E3A] to-[#8B0000] text-white py-4 px-4 relative overflow-hidden">
        <div className="absolute top-2 right-4 opacity-20">
          <Snowflake className="w-6 h-6" />
        </div>
        <div className="absolute bottom-1 left-6 opacity-15">
          <Snowflake className="w-5 h-5" />
        </div>
        <div className="max-w-md mx-auto flex items-center gap-2">
          <Trophy className="w-6 h-6" />
          <h1 className="text-xl font-bold">Leaderboard</h1>
        </div>
      </header>

      <main className="px-4 py-6 max-w-md mx-auto space-y-4">
        <Card className="border-t-4 border-t-[#FFD700]">
          <CardContent className="pt-6 text-center">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#FFD700] to-[#DAA520] flex items-center justify-center mx-auto mb-3">
              <Trophy className="w-8 h-8 text-white" />
            </div>
            <p className="text-3xl font-bold text-[#C41E3A]" data-testid="text-total-completed">
              {totalCompleted}
            </p>
            <p className="text-sm text-muted-foreground">
              {totalCompleted === 1 ? "Player Found Their Santa" : "Players Found Their Santa"}
            </p>
          </CardContent>
        </Card>

        {totalCompleted === 0 ? (
          <Card>
            <CardContent className="pt-6 pb-6 text-center">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">No One Has Finished Yet</h3>
              <p className="text-sm text-muted-foreground">
                Be the first to find your Secret Santa!
              </p>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* The 3 fastest players, highlighted */}
            <Card className="border-2 border-[#FFD700]/60">
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-semibold text-foreground flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-[#FFD700]" />
                  Top 3 Fastest Players
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3" data-testid="list-leaderboard-top3">
                  {topThree.map((entry, index) => (
                    <LeaderboardRow key={entry.code} entry={entry} rank={index + 1} />
                  ))}
                </div>
              </CardContent>
            </Card>

            {otherPlayers.length > 0 && (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base font-semibold text-foreground flex items-center gap-2">
                    <Gift className="w-4 h-4 text-[#C41E3A]" />
                    Other Players
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3" data-testid="list-leaderboard-entries">
                    {otherPlayers.map((entry, index) => (
                      <LeaderboardRow key={entry.code} entry={entry} rank={index + 4} />
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </>
        )}
      </main>
    </div>
  );
}

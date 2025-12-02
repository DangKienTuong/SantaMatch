import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { AppSettings, Participant, MatchWithParticipants } from "@shared/schema";
import { 
  Settings, Users, Gift, Shuffle, Snowflake, Trophy,
  Clock, CheckCircle, Medal, Award, Crown, Eye, EyeOff, Loader2
} from "lucide-react";
import { useEffect } from "react";
import { useLocation } from "wouter";

export default function Admin() {
  const { user, isLoading: authLoading, isAdmin } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!authLoading && (!user || !isAdmin)) {
      toast({
        title: "Access Denied",
        description: "You must be an admin to access this page.",
        variant: "destructive",
      });
      setLocation("/");
    }
  }, [authLoading, user, isAdmin, setLocation, toast]);

  const { data: settings, isLoading: settingsLoading } = useQuery<AppSettings>({
    queryKey: ["/api/settings"],
    retry: false,
  });

  const { data: participants, isLoading: participantsLoading } = useQuery<Participant[]>({
    queryKey: ["/api/participants"],
    retry: false,
  });

  const { data: matches, isLoading: matchesLoading } = useQuery<MatchWithParticipants[]>({
    queryKey: ["/api/matches"],
    retry: false,
  });

  const toggleRevealMutation = useMutation({
    mutationFn: async (enabled: boolean) => {
      const response = await apiRequest("POST", "/api/admin/toggle-reveal", { enabled });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
      toast({
        title: "Settings Updated",
        description: settings?.isRevealEnabled 
          ? "Santa reveals have been disabled."
          : "Santa reveals are now active!",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const createMatchesMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/admin/create-matches", {});
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/matches"] });
      toast({
        title: "Matches Created!",
        description: `Successfully created ${data.matchCount} Secret Santa pairs.`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error Creating Matches",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const isLoading = authLoading || settingsLoading || participantsLoading || matchesLoading;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background pb-20">
        <header className="bg-gradient-to-r from-[#FFD700] to-[#FFC000] text-[#2C3E50] py-4 px-4">
          <div className="max-w-4xl mx-auto flex items-center gap-2">
            <Settings className="w-6 h-6" />
            <h1 className="text-xl font-bold">Admin Dashboard</h1>
          </div>
        </header>
        <main className="px-4 py-6 max-w-4xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
          </div>
          <Skeleton className="h-48" />
        </main>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return null;
  }

  const totalParticipants = participants?.length ?? 0;
  const matchedParticipants = matches?.length ?? 0;
  const completedGames = matches?.filter(m => m.isGameCompleted).length ?? 0;

  // Get top 10 fastest completions
  const topCompletions = matches
    ?.filter(m => m.isGameCompleted && m.gameCompletedAt)
    .sort((a, b) => new Date(a.gameCompletedAt!).getTime() - new Date(b.gameCompletedAt!).getTime())
    .slice(0, 10) ?? [];

  const formatTime = (dateStr: string | Date) => {
    const date = new Date(dateStr);
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit',
      hour12: true 
    });
  };

  const getMedalIcon = (index: number) => {
    if (index === 0) return <Crown className="w-5 h-5 text-[#FFD700]" />;
    if (index === 1) return <Medal className="w-5 h-5 text-gray-400" />;
    if (index === 2) return <Award className="w-5 h-5 text-amber-600" />;
    return <span className="w-5 h-5 text-center text-sm font-bold text-muted-foreground">{index + 1}</span>;
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="bg-gradient-to-r from-[#FFD700] to-[#FFC000] text-[#2C3E50] py-4 px-4 relative overflow-hidden">
        <div className="absolute top-2 right-4 opacity-20">
          <Snowflake className="w-6 h-6" />
        </div>
        <div className="max-w-4xl mx-auto flex items-center gap-2">
          <Settings className="w-6 h-6" />
          <h1 className="text-xl font-bold">Admin Dashboard</h1>
        </div>
      </header>

      <main className="px-4 py-6 max-w-4xl mx-auto space-y-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Total Participants */}
          <Card className="border-t-4 border-t-[#C41E3A]">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-[#C41E3A]/10 flex items-center justify-center">
                  <Users className="w-6 h-6 text-[#C41E3A]" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Participants</p>
                  <p className="text-3xl font-bold text-[#C41E3A]" data-testid="stat-participants">
                    {totalParticipants}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Matched */}
          <Card className="border-t-4 border-t-[#228B22]">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-[#228B22]/10 flex items-center justify-center">
                  <Gift className="w-6 h-6 text-[#228B22]" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Matched Pairs</p>
                  <p className="text-3xl font-bold text-[#228B22]" data-testid="stat-matches">
                    {matchedParticipants}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Completed Games */}
          <Card className="border-t-4 border-t-[#FFD700]">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-[#FFD700]/10 flex items-center justify-center">
                  <Trophy className="w-6 h-6 text-[#FFD700]" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Games Completed</p>
                  <p className="text-3xl font-bold text-[#FFD700]" data-testid="stat-completed">
                    {completedGames}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Controls */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg font-semibold text-foreground flex items-center gap-2">
              <Settings className="w-5 h-5 text-[#C41E3A]" />
              Admin Controls
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Toggle Reveal */}
            <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
              <div className="flex items-center gap-3">
                {settings?.isRevealEnabled ? (
                  <Eye className="w-5 h-5 text-[#228B22]" />
                ) : (
                  <EyeOff className="w-5 h-5 text-muted-foreground" />
                )}
                <div>
                  <p className="font-medium text-foreground">Santa Reveal</p>
                  <p className="text-sm text-muted-foreground">
                    {settings?.isRevealEnabled 
                      ? "Participants can see their Santa's clues"
                      : "Clues are hidden from participants"}
                  </p>
                </div>
              </div>
              <Switch
                checked={settings?.isRevealEnabled ?? false}
                onCheckedChange={(checked) => toggleRevealMutation.mutate(checked)}
                disabled={toggleRevealMutation.isPending}
                data-testid="switch-reveal"
              />
            </div>

            {/* Create Matches Button */}
            <Button
              className="w-full bg-[#228B22] hover:bg-[#1a6b1a] text-white py-6 font-medium"
              onClick={() => createMatchesMutation.mutate()}
              disabled={createMatchesMutation.isPending || totalParticipants < 2}
              data-testid="button-create-matches"
            >
              {createMatchesMutation.isPending ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Creating Matches...
                </>
              ) : (
                <>
                  <Shuffle className="w-5 h-5 mr-2" />
                  Create Random Matches
                </>
              )}
            </Button>
            {totalParticipants < 2 && (
              <p className="text-sm text-center text-muted-foreground">
                Need at least 2 participants to create matches
              </p>
            )}
          </CardContent>
        </Card>

        {/* Top 10 Fastest */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg font-semibold text-foreground flex items-center gap-2">
              <Trophy className="w-5 h-5 text-[#FFD700]" />
              Top 10 Fastest Matches
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Participants who found their Santa the fastest
            </p>
          </CardHeader>
          <CardContent>
            {topCompletions.length === 0 ? (
              <div className="py-8 text-center text-muted-foreground">
                <Clock className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No completed games yet</p>
              </div>
            ) : (
              <div className="space-y-2">
                {topCompletions.map((match, index) => (
                  <div 
                    key={match.id}
                    className={`flex items-center gap-3 p-3 rounded-lg ${
                      index === 0 
                        ? "bg-[#FFD700]/10 border border-[#FFD700]/30" 
                        : index === 1
                        ? "bg-gray-100 dark:bg-gray-800"
                        : index === 2
                        ? "bg-amber-50 dark:bg-amber-900/20"
                        : "bg-muted/30"
                    }`}
                    data-testid={`leaderboard-item-${index}`}
                  >
                    <div className="w-8 h-8 flex items-center justify-center">
                      {getMedalIcon(index)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-foreground truncate">
                        {match.receiver.fullName}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        Found: {match.santa.fullName}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Clock className="w-4 h-4" />
                      {formatTime(match.gameCompletedAt!)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* All Participants */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg font-semibold text-foreground flex items-center gap-2">
              <Users className="w-5 h-5 text-[#C41E3A]" />
              All Participants
            </CardTitle>
          </CardHeader>
          <CardContent>
            {participants?.length === 0 ? (
              <div className="py-8 text-center text-muted-foreground">
                <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No participants registered yet</p>
              </div>
            ) : (
              <div className="space-y-2">
                {participants?.map((participant, index) => {
                  const hasMatch = matches?.some(
                    m => m.santaId === participant.id || m.receiverId === participant.id
                  );
                  const completedMatch = matches?.find(
                    m => m.receiverId === participant.id && m.isGameCompleted
                  );

                  return (
                    <div 
                      key={participant.id}
                      className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg"
                      data-testid={`participant-${index}`}
                    >
                      <div className="w-8 h-8 rounded-full bg-[#C41E3A]/10 flex items-center justify-center text-sm font-bold text-[#C41E3A]">
                        {participant.fullName.charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-foreground truncate">
                          {participant.fullName}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {participant.email} • {participant.department}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {participant.isAdmin && (
                          <Badge variant="secondary" className="bg-[#FFD700]/20 text-[#b8860b]">
                            Admin
                          </Badge>
                        )}
                        {completedMatch ? (
                          <Badge className="bg-[#34C759]/10 text-[#34C759]">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Found
                          </Badge>
                        ) : hasMatch ? (
                          <Badge variant="outline" className="border-[#228B22] text-[#228B22]">
                            Matched
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-muted-foreground">
                            Waiting
                          </Badge>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

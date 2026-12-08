import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { AppSettings, Participant, MatchWithParticipants } from "@shared/schema";
import { 
  Settings, Users, Gift, Shuffle, Snowflake, Trophy,
  Clock, CheckCircle, Medal, Award, Crown, Eye, EyeOff, Loader2, Search, Download, Trash2
} from "lucide-react";
import { useEffect, useState, useMemo, useCallback, useRef } from "react";
import { useLocation } from "wouter";

type ParticipantWithMatchStatus = Participant & {
  matchStatus: 'matched' | 'unmatched';
};

function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(timer);
    };
  }, [value, delay]);

  return debouncedValue;
}

export default function Admin() {
  const { user, isLoading: authLoading, isAdmin } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  
  const [searchInput, setSearchInput] = useState("");
  const [matchStatusFilter, setMatchStatusFilter] = useState<"all" | "matched" | "unmatched">("all");
  const [exportingParticipants, setExportingParticipants] = useState(false);
  const [exportingMatches, setExportingMatches] = useState(false);
  const [participantToRemove, setParticipantToRemove] = useState<ParticipantWithMatchStatus | null>(null);

  const debouncedSearch = useDebounce(searchInput, 300);

  const handleExportParticipants = async () => {
    setExportingParticipants(true);
    try {
      const response = await fetch("/api/admin/export/participants", { credentials: "include" });
      if (!response.ok) throw new Error("Export failed");
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `participants_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast({
        title: "Export Successful",
        description: "Participants data has been downloaded.",
      });
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Could not export participants data.",
        variant: "destructive",
      });
    } finally {
      setExportingParticipants(false);
    }
  };

  const handleExportMatches = async () => {
    setExportingMatches(true);
    try {
      const response = await fetch("/api/admin/export/matches", { credentials: "include" });
      if (!response.ok) throw new Error("Export failed");
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `matches_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast({
        title: "Export Successful",
        description: "Matches data has been downloaded.",
      });
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Could not export matches data.",
        variant: "destructive",
      });
    } finally {
      setExportingMatches(false);
    }
  };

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

  const { data: allParticipants } = useQuery<ParticipantWithMatchStatus[]>({
    queryKey: ["/api/admin/participants", "", "all", "all"],
    queryFn: async () => {
      const response = await fetch("/api/admin/participants?matchStatus=all", { credentials: "include" });
      if (!response.ok) {
        throw new Error("Failed to fetch all participants");
      }
      return response.json();
    },
    retry: false,
  });

  const buildFilteredUrl = useCallback(() => {
    const params = new URLSearchParams();
    if (debouncedSearch) params.append("search", debouncedSearch);
    params.append("matchStatus", matchStatusFilter);
    return `/api/admin/participants?${params.toString()}`;
  }, [debouncedSearch, matchStatusFilter]);

  const { data: filteredParticipants, isLoading: participantsLoading, isFetching: participantsFetching } = useQuery<ParticipantWithMatchStatus[]>({
    queryKey: ["/api/admin/participants", debouncedSearch, matchStatusFilter],
    queryFn: async () => {
      const response = await fetch(buildFilteredUrl(), { credentials: "include" });
      if (!response.ok) {
        throw new Error("Failed to fetch participants");
      }
      return response.json();
    },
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
      queryClient.invalidateQueries({ queryKey: ["/api/admin/participants"] });
      toast({
        title: "Matches Created!",
        description: `Matched ${data.matchCount} players in one circle.`,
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

  const removeParticipantMutation = useMutation({
    mutationFn: async (participant: ParticipantWithMatchStatus) => {
      const response = await apiRequest("DELETE", `/api/admin/participants/${participant.id}`);
      return response.json();
    },
    onSuccess: (_data, participant) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/participants"] });
      queryClient.invalidateQueries({ queryKey: ["/api/matches"] });
      toast({
        title: "Participant Removed",
        description: `${participant.code} has been removed.`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error Removing Participant",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const isInitialLoading = authLoading || settingsLoading || matchesLoading;

  if (isInitialLoading) {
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

  const totalParticipantCount = allParticipants?.length ?? 0;
  // Admin accounts do not take part in the matching
  const playerCount = allParticipants?.filter(p => !p.isAdmin).length ?? 0;
  const matchedCount = matches?.length ?? 0;
  const completedGames = matches?.filter(m => m.isGameCompleted).length ?? 0;

  // In the circle each participant has a Santa (who they must find) and a
  // receiver (who they are Santa for).
  const getSantaCode = (participantId: string): string | null => {
    const match = matches?.find(m => m.receiverId === participantId);
    return match?.santa?.code ?? null;
  };

  const getReceiverCode = (participantId: string): string | null => {
    const match = matches?.find(m => m.santaId === participantId);
    return match?.receiver?.code ?? null;
  };

  // Time a player needed to find their Santa
  const timeToFindMs = (match: MatchWithParticipants) =>
    new Date(match.gameCompletedAt!).getTime() - new Date(match.createdAt).getTime();

  // Get top 10 fastest completions
  const topCompletions = matches
    ?.filter(m => m.isGameCompleted && m.gameCompletedAt)
    .sort((a, b) => timeToFindMs(a) - timeToFindMs(b))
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
                    {totalParticipantCount}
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
                  <p className="text-sm text-muted-foreground">Matched Players</p>
                  <p className="text-3xl font-bold text-[#228B22]" data-testid="stat-matches">
                    {matchedCount}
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
              disabled={createMatchesMutation.isPending || playerCount < 3}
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
            {playerCount < 3 && (
              <p className="text-sm text-center text-muted-foreground">
                Need at least 3 participants (not counting admins) to create matches
              </p>
            )}
          </CardContent>
        </Card>

        {/* Export Data */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg font-semibold text-foreground flex items-center gap-2">
              <Download className="w-5 h-5 text-[#228B22]" />
              Export Data
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Download participant and matching data as CSV files
            </p>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                variant="outline"
                className="flex-1"
                onClick={handleExportParticipants}
                disabled={exportingParticipants || totalParticipantCount === 0}
                data-testid="button-export-participants"
              >
                {exportingParticipants ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Exporting...
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4 mr-2" />
                    Export Participants
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                className="flex-1"
                onClick={handleExportMatches}
                disabled={exportingMatches || matchedCount === 0}
                data-testid="button-export-matches"
              >
                {exportingMatches ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Exporting...
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4 mr-2" />
                    Export Matches
                  </>
                )}
              </Button>
            </div>
            {totalParticipantCount === 0 && (
              <p className="text-sm text-center text-muted-foreground">
                No data to export yet
              </p>
            )}
          </CardContent>
        </Card>

        {/* Top 10 Fastest */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg font-semibold text-foreground flex items-center gap-2">
              <Trophy className="w-5 h-5 text-[#FFD700]" />
              Top 10 Fastest Players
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
                        {match.receiver.code}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        Found: {match.santa.code}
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

        {/* Participants with Search/Filter */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg font-semibold text-foreground flex items-center gap-2">
              <Users className="w-5 h-5 text-[#C41E3A]" />
              Participants
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Search and filter participants
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by code..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  className="pl-10"
                  data-testid="input-search-participants"
                />
              </div>
              <Select
                value={matchStatusFilter}
                onValueChange={(value: "all" | "matched" | "unmatched") => setMatchStatusFilter(value)}
              >
                <SelectTrigger 
                  className="w-full sm:w-[160px]"
                  data-testid="select-match-status-filter"
                >
                  <SelectValue placeholder="Match Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="matched">Matched</SelectItem>
                  <SelectItem value="unmatched">Unmatched</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Loading State */}
            {participantsLoading || participantsFetching ? (
              <div className="py-8 text-center text-muted-foreground">
                <Loader2 className="w-8 h-8 mx-auto mb-3 animate-spin" />
                <p>Loading participants...</p>
              </div>
            ) : filteredParticipants?.length === 0 ? (
              <div className="py-8 text-center text-muted-foreground">
                <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No participants found</p>
                {(searchInput || matchStatusFilter !== "all") && (
                  <p className="text-sm mt-1">Try adjusting your filters</p>
                )}
              </div>
            ) : (
              <>
                {/* Desktop Table View */}
                <div className="hidden md:block rounded-md border" data-testid="table-participants">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Code</TableHead>
                        <TableHead>Distinguishing Features</TableHead>
                        <TableHead>Santa</TableHead>
                        <TableHead>Gives To</TableHead>
                        <TableHead>Match Status</TableHead>
                        <TableHead className="w-12">
                          <span className="sr-only">Remove</span>
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredParticipants?.map((participant) => {
                        const santaCode = getSantaCode(participant.id);
                        const receiverCode = getReceiverCode(participant.id);
                        return (
                          <TableRow key={participant.id} data-testid={`row-participant-${participant.id}`}>
                            <TableCell className="font-medium">
                              <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-full bg-[#C41E3A]/10 flex items-center justify-center text-sm font-bold text-[#C41E3A]">
                                  {participant.code.charAt(0).toUpperCase()}
                                </div>
                                <span>{participant.code}</span>
                                {participant.isAdmin && (
                                  <Badge variant="secondary" className="bg-[#FFD700]/20 text-[#b8860b]">
                                    Admin
                                  </Badge>
                                )}
                              </div>
                            </TableCell>
                            <TableCell className="text-muted-foreground max-w-xs truncate">
                              {participant.distinguishingFeatures}
                            </TableCell>
                            <TableCell>
                              {santaCode ? (
                                <span className="text-[#C41E3A] font-medium">{santaCode}</span>
                              ) : (
                                <span className="text-muted-foreground">-</span>
                              )}
                            </TableCell>
                            <TableCell>
                              {receiverCode ? (
                                <span className="text-[#228B22] font-medium">{receiverCode}</span>
                              ) : (
                                <span className="text-muted-foreground">-</span>
                              )}
                            </TableCell>
                            <TableCell>
                              {participant.matchStatus === 'matched' ? (
                                <Badge variant="outline" className="border-[#228B22] text-[#228B22]">
                                  <CheckCircle className="w-3 h-3 mr-1" />
                                  Matched
                                </Badge>
                              ) : (
                                <Badge variant="outline" className="text-muted-foreground">
                                  Unmatched
                                </Badge>
                              )}
                            </TableCell>
                            <TableCell>
                              {participant.id !== user.id && (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="text-muted-foreground hover:text-[#C41E3A]"
                                  onClick={() => setParticipantToRemove(participant)}
                                  disabled={removeParticipantMutation.isPending}
                                  title={`Remove ${participant.code}`}
                                  data-testid={`button-remove-participant-${participant.id}`}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              )}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>

                {/* Mobile List View */}
                <div className="md:hidden space-y-2" data-testid="list-participants">
                  {filteredParticipants?.map((participant) => {
                    const santaCode = getSantaCode(participant.id);
                    const receiverCode = getReceiverCode(participant.id);
                    return (
                      <div 
                        key={participant.id}
                        className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg"
                        data-testid={`item-participant-${participant.id}`}
                      >
                        <div className="w-10 h-10 rounded-full bg-[#C41E3A]/10 flex items-center justify-center text-sm font-bold text-[#C41E3A]">
                          {participant.code.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="font-medium text-foreground truncate">
                              {participant.code}
                            </p>
                            {participant.isAdmin && (
                              <Badge variant="secondary" className="bg-[#FFD700]/20 text-[#b8860b]">
                                Admin
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground truncate">
                            {participant.distinguishingFeatures}
                          </p>
                          {(santaCode || receiverCode) && (
                            <>
                              <p className="text-xs text-[#C41E3A] font-medium truncate">
                                Santa: {santaCode ?? "-"}
                              </p>
                              <p className="text-xs text-[#228B22] font-medium truncate">
                                Gives to: {receiverCode ?? "-"}
                              </p>
                            </>
                          )}
                        </div>
                        <div className="flex flex-col items-end gap-1 flex-shrink-0">
                          {participant.matchStatus === 'matched' ? (
                            <Badge variant="outline" className="border-[#228B22] text-[#228B22]">
                              <CheckCircle className="w-3 h-3 mr-1" />
                              Matched
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-muted-foreground">
                              Unmatched
                            </Badge>
                          )}
                          {participant.id !== user.id && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-[#C41E3A]"
                              onClick={() => setParticipantToRemove(participant)}
                              disabled={removeParticipantMutation.isPending}
                              title={`Remove ${participant.code}`}
                              data-testid={`button-remove-participant-mobile-${participant.id}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
            
            {/* Result count */}
            {!participantsLoading && !participantsFetching && filteredParticipants && filteredParticipants.length > 0 && (
              <p className="text-sm text-muted-foreground text-center pt-2">
                Showing {filteredParticipants.length} participant{filteredParticipants.length !== 1 ? 's' : ''}
              </p>
            )}
          </CardContent>
        </Card>
      </main>

      {/* Confirm before removing a participant */}
      <AlertDialog
        open={!!participantToRemove}
        onOpenChange={(open) => {
          if (!open) setParticipantToRemove(null);
        }}
      >
        <AlertDialogContent data-testid="dialog-remove-participant">
          <AlertDialogHeader>
            <AlertDialogTitle>Remove {participantToRemove?.code}?</AlertDialogTitle>
            <AlertDialogDescription>
              This participant will be deleted. The code can be used to check in again.
              {participantToRemove?.matchStatus === 'matched' &&
                " They are already matched, so the circle will be closed without them: the player they were Santa for gets a new Santa to find."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-remove">Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-[#C41E3A] hover:bg-[#8B0000]"
              onClick={() => {
                if (participantToRemove) removeParticipantMutation.mutate(participantToRemove);
              }}
              data-testid="button-confirm-remove"
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

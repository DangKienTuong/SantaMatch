import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { MatchWithParticipants, AppSettings, Participant } from "@shared/schema";
import { 
  Gift, Snowflake, Shirt, Sparkles, Heart, HelpCircle, 
  CheckCircle, XCircle, Clock, User, Mail, Building, Star, Lock
} from "lucide-react";

export default function YourSanta() {
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [selectedEmail, setSelectedEmail] = useState<string | null>(null);
  const [isWrong, setIsWrong] = useState(false);
  const [emailOptions, setEmailOptions] = useState<string[]>([]);

  const { data: settings, isLoading: settingsLoading } = useQuery<AppSettings>({
    queryKey: ["/api/settings"],
    retry: false,
  });

  const { data: matchData, isLoading: matchLoading } = useQuery<MatchWithParticipants | null>({
    queryKey: ["/api/my-match"],
    retry: false,
    enabled: !!settings?.isRevealEnabled,
  });

  const { data: participants } = useQuery<Participant[]>({
    queryKey: ["/api/participants"],
    retry: false,
    enabled: !!settings?.isRevealEnabled && !!matchData && !matchData.isGameCompleted,
  });

  // Generate email options when we have the data
  useEffect(() => {
    if (matchData && participants && participants.length > 0 && !matchData.isGameCompleted) {
      const santaEmail = matchData.santa.email;
      const otherEmails = participants
        .filter(p => p.email !== santaEmail && p.email !== user?.email)
        .map(p => p.email)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);
      
      const allOptions = [...otherEmails, santaEmail].sort(() => Math.random() - 0.5);
      setEmailOptions(allOptions);
    }
  }, [matchData, participants, user?.email]);

  const completeMutation = useMutation({
    mutationFn: async (email: string) => {
      const response = await apiRequest("POST", "/api/complete-game", { email });
      return response.json();
    },
    onSuccess: (data) => {
      if (data.success) {
        queryClient.invalidateQueries({ queryKey: ["/api/my-match"] });
        toast({
          title: "Congratulations!",
          description: "You've found your Secret Santa!",
        });
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleEmailSelect = (email: string) => {
    if (matchData?.isGameCompleted) return;
    
    setSelectedEmail(email);
    
    if (email === matchData?.santa.email) {
      setIsWrong(false);
      completeMutation.mutate(email);
    } else {
      setIsWrong(true);
      setTimeout(() => {
        setIsWrong(false);
        setSelectedEmail(null);
      }, 1500);
    }
  };

  const isLoading = authLoading || settingsLoading || matchLoading;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background pb-20">
        <header className="bg-gradient-to-r from-[#228B22] to-[#1a6b1a] text-white py-4 px-4">
          <div className="max-w-md mx-auto flex items-center gap-2">
            <Gift className="w-6 h-6" />
            <h1 className="text-xl font-bold">Your Santa Claus</h1>
          </div>
        </header>
        <main className="px-4 py-6 max-w-md mx-auto">
          <Card>
            <CardContent className="pt-6 space-y-4">
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  // Not revealed yet
  if (!settings?.isRevealEnabled) {
    return (
      <div className="min-h-screen bg-background pb-24">
        <header className="bg-gradient-to-r from-[#228B22] to-[#1a6b1a] text-white py-4 px-4 relative overflow-hidden">
          <div className="absolute top-2 right-4 opacity-20">
            <Snowflake className="w-6 h-6" />
          </div>
          <div className="max-w-md mx-auto flex items-center gap-2">
            <Gift className="w-6 h-6" />
            <h1 className="text-xl font-bold">Your Santa Claus</h1>
          </div>
        </header>
        <main className="px-4 py-6 max-w-md mx-auto">
          <Card className="border-t-4 border-t-[#FFD700]">
            <CardContent className="pt-8 pb-8 text-center">
              <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                <Lock className="w-10 h-10 text-muted-foreground" />
              </div>
              <h2 className="text-xl font-semibold text-foreground mb-2">
                Not Yet Revealed
              </h2>
              <p className="text-muted-foreground text-sm">
                The admin hasn't enabled the Santa reveal yet. Check back later!
              </p>
              <div className="flex items-center justify-center gap-2 mt-4">
                <Clock className="w-4 h-4 text-[#FFD700]" />
                <span className="text-sm text-muted-foreground">Waiting for admin...</span>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  // No match assigned
  if (!matchData) {
    return (
      <div className="min-h-screen bg-background pb-24">
        <header className="bg-gradient-to-r from-[#228B22] to-[#1a6b1a] text-white py-4 px-4 relative overflow-hidden">
          <div className="absolute top-2 right-4 opacity-20">
            <Snowflake className="w-6 h-6" />
          </div>
          <div className="max-w-md mx-auto flex items-center gap-2">
            <Gift className="w-6 h-6" />
            <h1 className="text-xl font-bold">Your Santa Claus</h1>
          </div>
        </header>
        <main className="px-4 py-6 max-w-md mx-auto">
          <Card className="border-t-4 border-t-[#FFD700]">
            <CardContent className="pt-8 pb-8 text-center">
              <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                <HelpCircle className="w-10 h-10 text-muted-foreground" />
              </div>
              <h2 className="text-xl font-semibold text-foreground mb-2">
                No Match Yet
              </h2>
              <p className="text-muted-foreground text-sm">
                You haven't been matched with a Secret Santa yet. Wait for the admin to create matches.
              </p>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  const santa = matchData.santa;
  const isCompleted = matchData.isGameCompleted;

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="bg-gradient-to-r from-[#228B22] to-[#1a6b1a] text-white py-4 px-4 relative overflow-hidden">
        <div className="absolute top-2 right-4 opacity-20">
          <Snowflake className="w-6 h-6" />
        </div>
        <div className="absolute bottom-1 left-6 opacity-15">
          <Snowflake className="w-5 h-5" />
        </div>
        <div className="max-w-md mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Gift className="w-6 h-6" />
            <h1 className="text-xl font-bold">Your Santa Claus</h1>
          </div>
          {isCompleted && (
            <Badge className="bg-white/20 text-white">
              <CheckCircle className="w-3 h-3 mr-1" />
              Found!
            </Badge>
          )}
        </div>
      </header>

      <main className="px-4 py-6 max-w-md mx-auto space-y-4">
        {/* Success state - Show full santa info */}
        {isCompleted ? (
          <>
            <Card className="border-t-4 border-t-[#FFD700]">
              <CardContent className="pt-6 text-center">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#34C759] to-[#2da64d] flex items-center justify-center mx-auto mb-4">
                  <Star className="w-8 h-8 text-white" />
                </div>
                <h2 className="text-lg font-semibold text-foreground mb-1">
                  You Found Your Santa!
                </h2>
                <p className="text-sm text-muted-foreground">
                  Congratulations on completing the game!
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-semibold text-foreground flex items-center gap-2">
                  <User className="w-4 h-4 text-[#C41E3A]" />
                  Your Secret Santa
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center p-4 bg-[#C41E3A]/5 rounded-lg">
                  <p className="text-2xl font-bold text-[#C41E3A]" data-testid="text-santa-name">
                    {santa.fullName}
                  </p>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#C41E3A]/10 flex items-center justify-center flex-shrink-0">
                    <Mail className="w-4 h-4 text-[#C41E3A]" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Email</p>
                    <p className="text-sm text-foreground" data-testid="text-santa-email">{santa.email}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#228B22]/10 flex items-center justify-center flex-shrink-0">
                    <Building className="w-4 h-4 text-[#228B22]" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Department</p>
                    <p className="text-sm text-foreground" data-testid="text-santa-department">{santa.department}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        ) : (
          <>
            {/* Game state - Show clues and email options */}
            <Card className="border-t-4 border-t-[#FFD700]">
              <CardContent className="pt-6 text-center">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#C41E3A] to-[#8B0000] flex items-center justify-center mx-auto mb-4">
                  <HelpCircle className="w-8 h-8 text-white" />
                </div>
                <h2 className="text-lg font-semibold text-foreground mb-1">
                  Find Your Secret Santa!
                </h2>
                <p className="text-sm text-muted-foreground">
                  Use the clues below to guess who your Santa is.
                </p>
              </CardContent>
            </Card>

            {/* Clues Card */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-semibold text-foreground flex items-center gap-2">
                  <Gift className="w-4 h-4 text-[#FFD700]" />
                  Santa's Clues
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#C41E3A]/10 flex items-center justify-center flex-shrink-0">
                    <Shirt className="w-4 h-4 text-[#C41E3A]" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Outfit Description</p>
                    <p className="text-sm text-foreground" data-testid="text-clue-outfit">{santa.outfitDescription}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#FFD700]/10 flex items-center justify-center flex-shrink-0">
                    <Sparkles className="w-4 h-4 text-[#FFD700]" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Distinguishing Features</p>
                    <p className="text-sm text-foreground" data-testid="text-clue-features">{santa.distinguishingFeatures}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#228B22]/10 flex items-center justify-center flex-shrink-0">
                    <Heart className="w-4 h-4 text-[#228B22]" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Hobbies</p>
                    <p className="text-sm text-foreground" data-testid="text-clue-hobbies">{santa.hobbies}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Email Selection */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-semibold text-foreground flex items-center gap-2">
                  <Mail className="w-4 h-4 text-[#C41E3A]" />
                  Who Is Your Santa?
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  Select the correct email based on the clues above
                </p>
              </CardHeader>
              <CardContent className="space-y-3">
                {emailOptions.map((email, index) => {
                  const isSelected = selectedEmail === email;
                  const isCorrect = isSelected && email === santa.email;
                  const isWrongSelected = isSelected && isWrong;

                  return (
                    <Button
                      key={email}
                      variant="outline"
                      className={`w-full justify-start py-4 border-2 transition-all duration-300 ${
                        isCorrect
                          ? "bg-[#34C759]/10 border-[#34C759] text-[#34C759]"
                          : isWrongSelected
                          ? "bg-red-50 border-red-500 text-red-500 animate-pulse"
                          : "hover:border-[#C41E3A]"
                      }`}
                      onClick={() => handleEmailSelect(email)}
                      disabled={completeMutation.isPending}
                      data-testid={`button-email-${index}`}
                    >
                      <div className="flex items-center gap-3 w-full">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                          isCorrect
                            ? "bg-[#34C759] text-white"
                            : isWrongSelected
                            ? "bg-red-500 text-white"
                            : "bg-muted text-muted-foreground"
                        }`}>
                          {isCorrect ? (
                            <CheckCircle className="w-4 h-4" />
                          ) : isWrongSelected ? (
                            <XCircle className="w-4 h-4" />
                          ) : (
                            String.fromCharCode(65 + index)
                          )}
                        </div>
                        <span className="text-sm truncate">{email}</span>
                      </div>
                    </Button>
                  );
                })}
              </CardContent>
            </Card>
          </>
        )}
      </main>
    </div>
  );
}

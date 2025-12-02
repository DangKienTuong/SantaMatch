import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { User, Mail, Building, Shirt, Sparkles, Heart, LogOut, Gift, Snowflake, CheckCircle } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { AppSettings } from "@shared/schema";

export default function Home() {
  const { user, isLoading, logout } = useAuth();

  const { data: settings } = useQuery<AppSettings>({
    queryKey: ["/api/settings"],
    retry: false,
  });

  const handleLogout = async () => {
    try {
      await fetch("/api/logout", { method: "POST", credentials: "include" });
      logout();
      window.location.href = "/";
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background pb-20">
        <header className="bg-gradient-to-r from-[#C41E3A] to-[#8B0000] text-white py-4 px-4">
          <div className="max-w-md mx-auto flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Gift className="w-6 h-6" />
              <Skeleton className="h-6 w-32 bg-white/20" />
            </div>
          </div>
        </header>
        <main className="px-4 py-6 max-w-md mx-auto">
          <Card>
            <CardContent className="pt-6 space-y-4">
              <Skeleton className="h-20 w-20 rounded-full mx-auto" />
              <Skeleton className="h-6 w-40 mx-auto" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="bg-gradient-to-r from-[#C41E3A] to-[#8B0000] text-white py-4 px-4 relative overflow-hidden">
        <div className="absolute top-2 right-4 opacity-20">
          <Snowflake className="w-6 h-6" />
        </div>
        <div className="absolute bottom-1 left-6 opacity-15">
          <Snowflake className="w-5 h-5" />
        </div>
        <div className="max-w-md mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Gift className="w-6 h-6" />
            <h1 className="text-xl font-bold">My Profile</h1>
          </div>
          <Button 
            variant="ghost" 
            size="icon"
            onClick={handleLogout}
            className="text-white hover:bg-white/20"
            data-testid="button-logout"
          >
            <LogOut className="w-5 h-5" />
          </Button>
        </div>
      </header>

      {/* Main content */}
      <main className="px-4 py-6 max-w-md mx-auto space-y-4">
        {/* Status Card */}
        <Card className="border-t-4 border-t-[#FFD700]">
          <CardContent className="pt-6">
            <div className="flex items-center justify-center mb-4">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#228B22] to-[#1a6b1a] flex items-center justify-center">
                <User className="w-10 h-10 text-white" />
              </div>
            </div>
            <h2 className="text-xl font-semibold text-center text-foreground mb-1" data-testid="text-username">
              {user.fullName}
            </h2>
            <div className="flex items-center justify-center gap-2 mb-4">
              <Badge variant="secondary" className="bg-[#228B22]/10 text-[#228B22] border-[#228B22]/20">
                <CheckCircle className="w-3 h-3 mr-1" />
                Registered
              </Badge>
              {user.isAdmin && (
                <Badge className="bg-[#FFD700] text-[#2C3E50]">
                  Admin
                </Badge>
              )}
            </div>
            {settings?.isRevealEnabled ? (
              <p className="text-sm text-center text-[#228B22] font-medium">
                Santa matching is now active! Check "Your Santa" tab.
              </p>
            ) : (
              <p className="text-sm text-center text-muted-foreground">
                Wait for admin to reveal Santa matches.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Profile Details Card */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold text-foreground flex items-center gap-2">
              <User className="w-4 h-4 text-[#C41E3A]" />
              Profile Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Email */}
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-[#C41E3A]/10 flex items-center justify-center flex-shrink-0">
                <Mail className="w-4 h-4 text-[#C41E3A]" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Email</p>
                <p className="text-sm text-foreground" data-testid="text-email">{user.email}</p>
              </div>
            </div>

            {/* Department */}
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-[#228B22]/10 flex items-center justify-center flex-shrink-0">
                <Building className="w-4 h-4 text-[#228B22]" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Department</p>
                <p className="text-sm text-foreground" data-testid="text-department">{user.department}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Event Details Card */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold text-foreground flex items-center gap-2">
              <Gift className="w-4 h-4 text-[#FFD700]" />
              Event Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Outfit */}
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-[#C41E3A]/10 flex items-center justify-center flex-shrink-0">
                <Shirt className="w-4 h-4 text-[#C41E3A]" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Outfit Description</p>
                <p className="text-sm text-foreground" data-testid="text-outfit">{user.outfitDescription}</p>
              </div>
            </div>

            {/* Features */}
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-[#FFD700]/10 flex items-center justify-center flex-shrink-0">
                <Sparkles className="w-4 h-4 text-[#FFD700]" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Distinguishing Features</p>
                <p className="text-sm text-foreground" data-testid="text-features">{user.distinguishingFeatures}</p>
              </div>
            </div>

            {/* Hobbies */}
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-[#228B22]/10 flex items-center justify-center flex-shrink-0">
                <Heart className="w-4 h-4 text-[#228B22]" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Hobbies</p>
                <p className="text-sm text-foreground" data-testid="text-hobbies">{user.hobbies}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

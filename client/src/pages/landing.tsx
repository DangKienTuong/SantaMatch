import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Gift, Snowflake, TreePine, Star, Users } from "lucide-react";
import { Link } from "wouter";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header with decorative snowflakes */}
      <header className="relative overflow-hidden bg-gradient-to-r from-[#C41E3A] to-[#8B0000] text-white py-8 px-4">
        <div className="absolute top-2 left-4 opacity-30">
          <Snowflake className="w-6 h-6" />
        </div>
        <div className="absolute top-4 right-8 opacity-20">
          <Snowflake className="w-8 h-8" />
        </div>
        <div className="absolute bottom-2 right-4 opacity-25">
          <Snowflake className="w-5 h-5" />
        </div>
        
        <div className="max-w-md mx-auto text-center relative z-10">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Gift className="w-8 h-8" />
            <Star className="w-5 h-5 text-[#FFD700]" />
          </div>
          <h1 className="text-2xl md:text-3xl font-bold mb-2">
            Bosch Digital Christmas 2025
          </h1>
          <p className="text-sm md:text-base opacity-90">
            BD/SWD Secret Santa Event
          </p>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 px-4 py-6 max-w-md mx-auto w-full">
        {/* Welcome Card */}
        <Card className="mb-6 border-t-4 border-t-[#FFD700]">
          <CardContent className="pt-6 text-center">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#228B22] to-[#1a6b1a] flex items-center justify-center">
                <TreePine className="w-8 h-8 text-white" />
              </div>
            </div>
            <h2 className="text-xl font-semibold mb-2 text-foreground">
              Welcome to Secret Santa!
            </h2>
            <p className="text-muted-foreground text-sm leading-relaxed mb-4">
              Join us for a fun gift-giving experience! Sign up to participate 
              in our company-wide Secret Santa event and spread the holiday cheer.
            </p>
            <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
              <Users className="w-4 h-4" />
              <span>Find your Secret Santa partner!</span>
            </div>
          </CardContent>
        </Card>

        {/* How it works */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold mb-4 text-center text-foreground">
            How It Works
          </h3>
          <div className="space-y-3">
            <div className="flex gap-3 items-start">
              <div className="w-8 h-8 rounded-full bg-[#C41E3A] text-white flex items-center justify-center text-sm font-bold flex-shrink-0">
                1
              </div>
              <div>
                <p className="font-medium text-foreground">Sign Up</p>
                <p className="text-sm text-muted-foreground">
                  Register with your details and outfit description
                </p>
              </div>
            </div>
            <div className="flex gap-3 items-start">
              <div className="w-8 h-8 rounded-full bg-[#228B22] text-white flex items-center justify-center text-sm font-bold flex-shrink-0">
                2
              </div>
              <div>
                <p className="font-medium text-foreground">Get Matched</p>
                <p className="text-sm text-muted-foreground">
                  Admin will pair you with your Secret Santa partner
                </p>
              </div>
            </div>
            <div className="flex gap-3 items-start">
              <div className="w-8 h-8 rounded-full bg-[#FFD700] text-[#2C3E50] flex items-center justify-center text-sm font-bold flex-shrink-0">
                3
              </div>
              <div>
                <p className="font-medium text-foreground">Find Your Partner</p>
                <p className="text-sm text-muted-foreground">
                  Use the clues to guess who your Santa is!
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Action buttons */}
        <div className="space-y-3">
          <Link href="/register" className="block">
            <Button 
              className="w-full bg-[#C41E3A] hover:bg-[#a01830] text-white py-6 text-lg font-medium"
              data-testid="button-register"
            >
              <Gift className="w-5 h-5 mr-2" />
              Sign Up to Participate
            </Button>
          </Link>
          <Link href="/login" className="block">
            <Button 
              variant="outline" 
              className="w-full border-2 border-[#C41E3A] text-[#C41E3A] hover:bg-[#C41E3A]/10 py-6 text-lg font-medium"
              data-testid="button-login"
            >
              Already Registered? Log In
            </Button>
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-4 px-4 text-center border-t border-border">
        <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground">
          <Snowflake className="w-3 h-3" />
          <span>Bosch Digital BD/SWD Christmas 2025</span>
          <Snowflake className="w-3 h-3" />
        </div>
      </footer>
    </div>
  );
}

import { Button } from "@/components/ui/button";
import { Gift, Snowflake, Star } from "lucide-react";
import { Link } from "wouter";
import posterImage from "@assets/christmas-party-poster.webp";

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
            BD/SWD Christmas Party
          </h1>
          <p className="text-sm md:text-base opacity-90">
            Jingle &amp; Mingle
          </p>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 px-4 py-6 max-w-md mx-auto w-full">
        {/* Event Poster */}
        <div className="mb-6">
          {/* width/height give the browser the poster's shape before it loads,
              so the buttons below do not jump */}
          <img
            src={posterImage}
            alt="BD/SWD Christmas Party, Jingle & Mingle - December 23, 1:30-5:30 PM at the Co-working Space"
            width={1080}
            height={1700}
            className="w-full h-auto rounded-lg shadow-lg"
            data-testid="img-event-poster"
          />
        </div>

        {/* Action buttons */}
        <div className="space-y-3">
          <Link href="/register" className="block">
            <Button 
              className="w-full bg-[#C41E3A] hover:bg-[#a01830] text-white py-6 text-lg font-medium"
              data-testid="button-register"
            >
              <Gift className="w-5 h-5 mr-2" />
              Check-in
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
          <span>BD/SWD Christmas Party - Jingle &amp; Mingle</span>
          <Snowflake className="w-3 h-3" />
        </div>
      </footer>
    </div>
  );
}

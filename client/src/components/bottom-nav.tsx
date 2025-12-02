import { Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { User, Gift, Trophy, Settings } from "lucide-react";
import type { AppSettings } from "@shared/schema";

export default function BottomNav() {
  const [location] = useLocation();
  const { isAdmin } = useAuth();

  const { data: settings } = useQuery<AppSettings>({
    queryKey: ["/api/settings"],
    retry: false,
  });

  const isRevealEnabled = settings?.isRevealEnabled ?? false;

  const navItems = [
    {
      href: "/",
      label: "Profile",
      icon: User,
      show: true,
    },
    {
      href: "/your-santa",
      label: "Your Santa",
      icon: Gift,
      show: !isAdmin && isRevealEnabled,
    },
    {
      href: "/leaderboard",
      label: "Leaderboard",
      icon: Trophy,
      show: !isAdmin && isRevealEnabled,
    },
    {
      href: "/admin",
      label: "Admin",
      icon: Settings,
      show: isAdmin,
    },
  ];

  const visibleItems = navItems.filter(item => item.show);

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border z-50">
      <div className="max-w-md mx-auto flex items-center justify-around h-16">
        {visibleItems.map((item) => {
          const isActive = location === item.href;
          const Icon = item.icon;

          return (
            <Link key={item.href} href={item.href}>
              <button
                className={`flex flex-col items-center justify-center px-6 py-2 rounded-lg transition-all ${
                  isActive
                    ? "bg-[#C41E3A] text-white"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                }`}
                data-testid={`nav-${item.label.toLowerCase().replace(' ', '-')}`}
              >
                <Icon className="w-5 h-5 mb-1" />
                <span className="text-xs font-medium">{item.label}</span>
              </button>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

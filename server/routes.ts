import type { Express } from "express";
import { createServer, type Server } from "http";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { storage } from "./storage";
import { insertParticipantSchema, loginSchema, updateProfileSchema } from "@shared/schema";
import { z } from "zod";

// Session type extension
declare module "express-session" {
  interface SessionData {
    participantId: string;
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  if (!process.env.SESSION_SECRET) {
    throw new Error(
      "SESSION_SECRET must be set. Use a long random value to sign session cookies.",
    );
  }

  // Session setup with PostgreSQL store
  const pgStore = connectPg(session);
  const sessionStore = new pgStore({
    conString: process.env.DATABASE_URL,
    createTableIfMissing: true,
    tableName: "sessions",
  });

  // Determine if we're behind HTTPS proxy (Replit always uses HTTPS)
  const isReplit = !!process.env.REPL_ID || !!process.env.REPLIT_DOMAINS;
  const isProduction = process.env.NODE_ENV === "production";
  const useSecureCookies = isProduction || isReplit;
  
  console.log("Session config - isReplit:", isReplit);
  console.log("Session config - useSecureCookies:", useSecureCookies);
  console.log("Session config - sameSite:", useSecureCookies ? "none" : "lax");
  
  app.use(
    session({
      secret: process.env.SESSION_SECRET!,
      store: sessionStore,
      resave: false,
      saveUninitialized: false,
      proxy: true, // Trust the reverse proxy
      cookie: {
        httpOnly: true,
        secure: useSecureCookies,
        maxAge: 24 * 60 * 60 * 1000, // 24 hours
        sameSite: useSecureCookies ? "none" : "lax",
      },
    })
  );

  // Middleware to check authentication
  const isAuthenticated = (req: any, res: any, next: any) => {
    if (!req.session.participantId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    next();
  };

  // Middleware to check admin
  const isAdmin = async (req: any, res: any, next: any) => {
    if (!req.session.participantId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    const participant = await storage.getParticipant(req.session.participantId);
    if (!participant?.isAdmin) {
      return res.status(403).json({ message: "Forbidden" });
    }
    next();
  };

  // ==================== AUTH ROUTES ====================
  
  // Debug endpoint
  app.get("/api/debug/session", (req, res) => {
    res.json({
      sessionId: req.session?.id,
      participantId: req.session?.participantId,
      cookieHeader: req.headers.cookie,
      secure: req.secure,
      protocol: req.protocol,
      host: req.headers.host,
      origin: req.headers.origin,
    });
  });

  // Get current user
  app.get("/api/auth/user", async (req, res) => {
    try {
      console.log("Auth check - Session ID:", req.session?.id);
      console.log("Auth check - Participant ID:", req.session?.participantId);
      console.log("Auth check - Cookie header:", req.headers.cookie);
      
      if (!req.session.participantId) {
        return res.status(401).json({ message: "Unauthorized" });
      }
      const participant = await storage.getParticipant(req.session.participantId);
      if (!participant) {
        req.session.destroy(() => {});
        return res.status(401).json({ message: "Unauthorized" });
      }
      res.json(participant);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Register new participant (check-in)
  app.post("/api/register", async (req, res) => {
    try {
      const data = insertParticipantSchema.parse(req.body);
      
      // Check if code already exists
      const existing = await storage.getParticipantByCode(data.code);
      if (existing) {
        return res.status(400).json({ message: "Code already exists. Please log in instead." });
      }

      // Create participant
      const participant = await storage.createParticipant(data);
      
      // Auto-login - save session before responding
      req.session.participantId = participant.id;
      req.session.save((err) => {
        if (err) {
          console.error("Session save error:", err);
          return res.status(500).json({ message: "Failed to create session" });
        }
        res.json(participant);
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      console.error("Error registering:", error);
      res.status(500).json({ message: "Failed to register" });
    }
  });

  // Login
  app.post("/api/login", async (req, res) => {
    try {
      const data = loginSchema.parse(req.body);
      
      const participant = await storage.getParticipantByCode(data.code);
      
      if (!participant) {
        return res.status(401).json({ message: "Invalid code" });
      }

      // Save session before responding
      req.session.participantId = participant.id;
      console.log("Login - Session ID:", req.session.id);
      console.log("Login - Participant ID set:", req.session.participantId);
      
      req.session.save((err) => {
        if (err) {
          console.error("Session save error:", err);
          return res.status(500).json({ message: "Failed to create session" });
        }
        console.log("Login - Session saved successfully");
        res.json(participant);
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      console.error("Error logging in:", error);
      res.status(500).json({ message: "Failed to login" });
    }
  });

  // Logout
  app.post("/api/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: "Failed to logout" });
      }
      res.json({ message: "Logged out successfully" });
    });
  });

  // ==================== PARTICIPANT ROUTES ====================

  // Update profile (outfit, features, hobbies only)
  app.put("/api/profile", isAuthenticated, async (req: any, res) => {
    try {
      const data = updateProfileSchema.parse(req.body);
      
      // Check if user has been matched
      const hasMatch = await storage.hasMatchForParticipant(req.session.participantId);
      if (hasMatch) {
        return res.status(400).json({ message: "Cannot edit profile after matching has begun" });
      }

      // Update participant
      const participant = await storage.updateParticipant(req.session.participantId, data);
      res.json(participant);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      console.error("Error updating profile:", error);
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  // Get all participants (for email game options)
  app.get("/api/participants", isAuthenticated, async (req, res) => {
    try {
      const participants = await storage.getAllParticipants();
      res.json(participants);
    } catch (error) {
      console.error("Error fetching participants:", error);
      res.status(500).json({ message: "Failed to fetch participants" });
    }
  });

  // ==================== MATCH ROUTES ====================

  // Get my match (receiver's perspective - who is my Santa)
  app.get("/api/my-match", isAuthenticated, async (req: any, res) => {
    try {
      const match = await storage.getMatchByReceiverId(req.session.participantId);
      
      if (match) {
        // User has a match
        res.json({ status: "matched", match });
      } else {
        // Check if any matches exist in the system
        const anyMatchesExist = await storage.hasAnyMatches();
        
        if (anyMatchesExist) {
          // Matches exist but this user doesn't have one (for example they checked in
          // after matching) - they're a special gift recipient
          res.json({ status: "special_gift", match: null });
        } else {
          // No matches created yet - waiting for admin
          res.json({ status: "pending", match: null });
        }
      }
    } catch (error) {
      console.error("Error fetching match:", error);
      res.status(500).json({ message: "Failed to fetch match" });
    }
  });

  // Complete the game (guess correct code)
  app.post("/api/complete-game", isAuthenticated, async (req: any, res) => {
    try {
      const { code } = req.body;
      
      const match = await storage.getMatchByReceiverId(req.session.participantId);
      if (!match) {
        return res.status(404).json({ message: "No match found" });
      }

      if (match.isGameCompleted) {
        return res.status(400).json({ message: "Game already completed" });
      }

      if (match.santa.code.toUpperCase() !== code.toUpperCase()) {
        return res.status(400).json({ message: "Incorrect code. Try again!" });
      }

      await storage.completeGame(match.id);
      res.json({ success: true, message: "Congratulations! You found your Santa!" });
    } catch (error) {
      console.error("Error completing game:", error);
      res.status(500).json({ message: "Failed to complete game" });
    }
  });

  // ==================== LEADERBOARD ROUTES ====================

  // Get leaderboard data (all authenticated users)
  app.get("/api/leaderboard", isAuthenticated, async (req, res) => {
    try {
      const leaderboardData = await storage.getLeaderboardData();
      res.json(leaderboardData);
    } catch (error) {
      console.error("Error fetching leaderboard:", error);
      res.status(500).json({ message: "Failed to fetch leaderboard" });
    }
  });

  // ==================== SETTINGS ROUTES ====================

  // Get app settings
  app.get("/api/settings", async (req, res) => {
    try {
      const settings = await storage.getSettings();
      res.json(settings);
    } catch (error) {
      console.error("Error fetching settings:", error);
      res.status(500).json({ message: "Failed to fetch settings" });
    }
  });

  // ==================== ADMIN ROUTES ====================

  // Get participants with filters (admin only)
  app.get("/api/admin/participants", isAdmin, async (req, res) => {
    try {
      const { search, matchStatus } = req.query;
      
      const filters = {
        search: typeof search === 'string' ? search : undefined,
        matchStatus: typeof matchStatus === 'string' && ['matched', 'unmatched', 'all'].includes(matchStatus)
          ? matchStatus as 'matched' | 'unmatched' | 'all'
          : 'all' as const,
      };

      const participants = await storage.getParticipantsWithFilters(filters);
      res.json(participants);
    } catch (error) {
      console.error("Error fetching participants:", error);
      res.status(500).json({ message: "Failed to fetch participants" });
    }
  });

  // Get all matches (admin only)
  app.get("/api/matches", isAdmin, async (req, res) => {
    try {
      const matches = await storage.getAllMatches();
      res.json(matches);
    } catch (error) {
      console.error("Error fetching matches:", error);
      res.status(500).json({ message: "Failed to fetch matches" });
    }
  });

  // Toggle reveal status
  app.post("/api/admin/toggle-reveal", isAdmin, async (req, res) => {
    try {
      const { enabled } = req.body;
      if (typeof enabled !== "boolean") {
        return res.status(400).json({ message: "Invalid enabled value" });
      }
      const settings = await storage.updateSettings(enabled);
      res.json(settings);
    } catch (error) {
      console.error("Error toggling reveal:", error);
      res.status(500).json({ message: "Failed to toggle reveal" });
    }
  });

  // Remove a participant (admin only)
  app.delete("/api/admin/participants/:id", isAdmin, async (req: any, res) => {
    try {
      const { id } = req.params;

      if (id === req.session.participantId) {
        return res.status(400).json({ message: "You cannot remove your own account" });
      }

      const participant = await storage.getParticipant(id);
      if (!participant) {
        return res.status(404).json({ message: "Participant not found" });
      }

      await storage.deleteParticipant(id);
      res.json({ message: `Participant ${participant.code} removed` });
    } catch (error) {
      console.error("Error removing participant:", error);
      res.status(500).json({ message: "Failed to remove participant" });
    }
  });

  // Create random matches as one circle: A is Santa for B, B is Santa for C,
  // ... and the last player is Santa for A. Nobody is matched both ways with
  // the same player, so everyone meets two people: their Santa and their receiver.
  app.post("/api/admin/create-matches", isAdmin, async (req, res) => {
    try {
      // Get all participants and exclude admin accounts from matching
      const allParticipants = await storage.getAllParticipants();
      const participants = allParticipants.filter(p => !p.isAdmin);

      // With only 2 players a circle would be a two-way match
      if (participants.length < 3) {
        return res.status(400).json({ message: "Need at least 3 non-admin participants" });
      }

      // Shuffle participants for random matching (Fisher-Yates)
      const shuffled = [...participants];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }

      // Each player is Santa for the next one; the last wraps around to the first.
      // This replaces any existing matches.
      const createdMatches = await storage.replaceAllMatches(
        shuffled.map((santa, i) => ({
          santaId: santa.id,
          receiverId: shuffled[(i + 1) % shuffled.length].id,
        })),
      );

      res.json({
        message: "Matches created successfully",
        matchCount: createdMatches.length,
      });
    } catch (error) {
      console.error("Error creating matches:", error);
      res.status(500).json({ message: "Failed to create matches" });
    }
  });

  // Helper function to escape CSV values (handles commas, quotes, newlines)
  const escapeCSVValue = (value: string | null | undefined): string => {
    if (value === null || value === undefined) return "";
    const str = String(value);
    if (str.includes(",") || str.includes('"') || str.includes("\n") || str.includes("\r")) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  // Format date for CSV
  const formatDateForCSV = (date: Date | null | undefined): string => {
    if (!date) return "";
    return new Date(date).toISOString();
  };

  // Export participants as CSV (admin only)
  app.get("/api/admin/export/participants", isAdmin, async (req, res) => {
    try {
      const participants = await storage.getAllParticipants();
      
      // CSV headers
      const headers = ["Code", "Features", "Created At"];
      
      // Build CSV rows
      const rows = participants.map(p => [
        escapeCSVValue(p.code),
        escapeCSVValue(p.distinguishingFeatures),
        formatDateForCSV(p.createdAt)
      ].join(","));
      
      // Combine headers and rows
      const csvContent = [headers.join(","), ...rows].join("\n");
      
      // Generate filename with timestamp
      const timestamp = new Date().toISOString().split("T")[0];
      const filename = `participants_${timestamp}.csv`;
      
      // Set headers for file download
      res.setHeader("Content-Type", "text/csv");
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
      res.send(csvContent);
    } catch (error) {
      console.error("Error exporting participants:", error);
      res.status(500).json({ message: "Failed to export participants" });
    }
  });

  // Export matches as CSV (admin only)
  app.get("/api/admin/export/matches", isAdmin, async (req, res) => {
    try {
      const matches = await storage.getAllMatches();
      
      // CSV headers
      const headers = [
        "Santa Code", "Receiver Code",
        "Match Created At", "Santa Completed", "Receiver Completed",
        "Santa Completed At", "Receiver Completed At"
      ];
      
      // Create a map to track completion status for each participant as receiver
      const receiverCompletionMap = new Map<string, { completed: boolean; completedAt: Date | null }>();
      matches.forEach(m => {
        receiverCompletionMap.set(m.receiverId, {
          completed: m.isGameCompleted,
          completedAt: m.gameCompletedAt
        });
      });
      
      // Build CSV rows
      const rows = matches.map(m => {
        // Santa completion: when the santa (as receiver in another match) completed their game
        const santaAsReceiver = receiverCompletionMap.get(m.santaId);
        
        return [
          escapeCSVValue(m.santa.code),
          escapeCSVValue(m.receiver.code),
          formatDateForCSV(m.createdAt),
          santaAsReceiver?.completed ? "Yes" : "No",
          m.isGameCompleted ? "Yes" : "No",
          formatDateForCSV(santaAsReceiver?.completedAt),
          formatDateForCSV(m.gameCompletedAt)
        ].join(",");
      });
      
      // Combine headers and rows
      const csvContent = [headers.join(","), ...rows].join("\n");
      
      // Generate filename with timestamp
      const timestamp = new Date().toISOString().split("T")[0];
      const filename = `matches_${timestamp}.csv`;
      
      // Set headers for file download
      res.setHeader("Content-Type", "text/csv");
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
      res.send(csvContent);
    } catch (error) {
      console.error("Error exporting matches:", error);
      res.status(500).json({ message: "Failed to export matches" });
    }
  });

  return httpServer;
}

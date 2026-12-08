import { 
  participants, 
  matches, 
  appSettings,
  type Participant, 
  type InsertParticipant,
  type Match,
  type InsertMatch,
  type AppSettings,
  type MatchWithParticipants,
  type UpdateProfile
} from "@shared/schema";
import { db } from "./db";
import { eq, and, or, desc, ilike } from "drizzle-orm";

export type ParticipantWithMatchStatus = Participant & {
  matchStatus: 'matched' | 'unmatched';
};

export type ParticipantFilters = {
  search?: string;
  matchStatus?: 'matched' | 'unmatched' | 'all';
};

export type LeaderboardEntry = {
  code: string;
  completedAt: Date;
  matchCreatedAt: Date;
  timeDifferenceMs: number;
};

export interface IStorage {
  // Participant operations
  getParticipant(id: string): Promise<Participant | undefined>;
  getParticipantByCode(code: string): Promise<Participant | undefined>;
  getAllParticipants(): Promise<Participant[]>;
  getParticipantsWithFilters(filters: ParticipantFilters): Promise<ParticipantWithMatchStatus[]>;
  createParticipant(participant: InsertParticipant): Promise<Participant>;
  updateParticipant(id: string, data: UpdateProfile): Promise<Participant>;
  deleteParticipant(id: string): Promise<void>;
  ensureAdmins(codes: string[]): Promise<void>;
  hasMatchForParticipant(participantId: string): Promise<boolean>;

  // Match operations
  getMatch(id: string): Promise<Match | undefined>;
  getMatchByReceiverId(receiverId: string): Promise<MatchWithParticipants | undefined>;
  getAllMatches(): Promise<MatchWithParticipants[]>;
  createMatch(match: InsertMatch): Promise<Match>;
  replaceAllMatches(newMatches: InsertMatch[]): Promise<Match[]>;
  completeGame(matchId: string): Promise<Match>;
  deleteAllMatches(): Promise<void>;
  
  // Settings operations
  getSettings(): Promise<AppSettings>;
  updateSettings(isRevealEnabled: boolean): Promise<AppSettings>;

  // Leaderboard operations
  getLeaderboardData(): Promise<LeaderboardEntry[]>;

  // Check if any matches exist in the system
  hasAnyMatches(): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  // Participant operations
  async getParticipant(id: string): Promise<Participant | undefined> {
    const [participant] = await db.select().from(participants).where(eq(participants.id, id));
    return participant;
  }

  async getParticipantByCode(code: string): Promise<Participant | undefined> {
    const [participant] = await db.select().from(participants).where(eq(participants.code, code.toUpperCase()));
    return participant;
  }

  async getAllParticipants(): Promise<Participant[]> {
    return db.select().from(participants).orderBy(desc(participants.createdAt));
  }

  async getParticipantsWithFilters(filters: ParticipantFilters): Promise<ParticipantWithMatchStatus[]> {
    const allMatches = await db.select().from(matches);
    const matchedParticipantIds = new Set<string>();
    allMatches.forEach(m => {
      matchedParticipantIds.add(m.santaId);
      matchedParticipantIds.add(m.receiverId);
    });

    const conditions: any[] = [];
    
    if (filters.search && filters.search.trim()) {
      const searchTerm = `%${filters.search.trim()}%`;
      conditions.push(
        ilike(participants.code, searchTerm)
      );
    }

    let allParticipants: Participant[];
    if (conditions.length > 0) {
      allParticipants = await db
        .select()
        .from(participants)
        .where(and(...conditions))
        .orderBy(desc(participants.createdAt));
    } else {
      allParticipants = await db
        .select()
        .from(participants)
        .orderBy(desc(participants.createdAt));
    }

    let result = allParticipants.map(p => ({
      ...p,
      matchStatus: matchedParticipantIds.has(p.id) ? 'matched' as const : 'unmatched' as const
    }));

    if (filters.matchStatus === 'matched') {
      result = result.filter(p => p.matchStatus === 'matched');
    } else if (filters.matchStatus === 'unmatched') {
      result = result.filter(p => p.matchStatus === 'unmatched');
    }

    return result;
  }

  async createParticipant(insertParticipant: InsertParticipant): Promise<Participant> {
    const [participant] = await db
      .insert(participants)
      .values({
        ...insertParticipant,
        code: insertParticipant.code.toUpperCase(),
      })
      .returning();
    return participant;
  }

  async updateParticipant(id: string, data: UpdateProfile): Promise<Participant> {
    const updateData: Partial<Participant> = {};
    if (data.features !== undefined) updateData.distinguishingFeatures = data.features;

    const [participant] = await db
      .update(participants)
      .set(updateData)
      .where(eq(participants.id, id))
      .returning();
    return participant;
  }

  async deleteParticipant(id: string): Promise<void> {
    await db.transaction(async (tx) => {
      // In the circle, someone gives to this participant (incoming) and this
      // participant gives to someone else (outgoing).
      const [incoming] = await tx.select().from(matches).where(eq(matches.receiverId, id));
      const [outgoing] = await tx.select().from(matches).where(eq(matches.santaId, id));

      await tx.delete(matches).where(or(eq(matches.santaId, id), eq(matches.receiverId, id)));

      // Close the circle again: the removed participant's Santa now gives to
      // the removed participant's receiver, who gets a new Santa to find.
      if (incoming && outgoing && incoming.santaId !== outgoing.receiverId) {
        await tx.insert(matches).values({
          santaId: incoming.santaId,
          receiverId: outgoing.receiverId,
        });
      }

      await tx.delete(participants).where(eq(participants.id, id));
    });
  }

  // Make each code an admin account: create it if it does not exist yet,
  // otherwise only set the admin flag.
  async ensureAdmins(codes: string[]): Promise<void> {
    for (const code of codes) {
      await db
        .insert(participants)
        .values({ code, distinguishingFeatures: "Event admin", isAdmin: true })
        .onConflictDoUpdate({ target: participants.code, set: { isAdmin: true } });
    }
  }

  async hasMatchForParticipant(participantId: string): Promise<boolean> {
    const match = await db.select().from(matches).where(eq(matches.receiverId, participantId)).limit(1);
    return match.length > 0;
  }

  // Match operations
  async getMatch(id: string): Promise<Match | undefined> {
    const [match] = await db.select().from(matches).where(eq(matches.id, id));
    return match;
  }

  async getMatchByReceiverId(receiverId: string): Promise<MatchWithParticipants | undefined> {
    const result = await db.query.matches.findFirst({
      where: eq(matches.receiverId, receiverId),
      with: {
        santa: true,
        receiver: true,
      },
    });
    return result as MatchWithParticipants | undefined;
  }

  async getAllMatches(): Promise<MatchWithParticipants[]> {
    const result = await db.query.matches.findMany({
      with: {
        santa: true,
        receiver: true,
      },
      orderBy: desc(matches.createdAt),
    });
    return result as MatchWithParticipants[];
  }

  async createMatch(insertMatch: InsertMatch): Promise<Match> {
    const [match] = await db
      .insert(matches)
      .values(insertMatch)
      .returning();
    return match;
  }

  async replaceAllMatches(newMatches: InsertMatch[]): Promise<Match[]> {
    // One transaction, so every match gets the same createdAt and every
    // player's leaderboard clock starts at the same moment.
    return db.transaction(async (tx) => {
      await tx.delete(matches);
      return tx.insert(matches).values(newMatches).returning();
    });
  }

  async completeGame(matchId: string): Promise<Match> {
    const [match] = await db
      .update(matches)
      .set({ 
        isGameCompleted: true, 
        gameCompletedAt: new Date() 
      })
      .where(eq(matches.id, matchId))
      .returning();
    return match;
  }

  async deleteAllMatches(): Promise<void> {
    await db.delete(matches);
  }

  // Settings operations
  async getSettings(): Promise<AppSettings> {
    let [settings] = await db.select().from(appSettings).where(eq(appSettings.id, 1));
    if (!settings) {
      [settings] = await db
        .insert(appSettings)
        .values({ id: 1, isRevealEnabled: false })
        .returning();
    }
    return settings;
  }

  async updateSettings(isRevealEnabled: boolean): Promise<AppSettings> {
    const [settings] = await db
      .update(appSettings)
      .set({ isRevealEnabled, updatedAt: new Date() })
      .where(eq(appSettings.id, 1))
      .returning();
    return settings;
  }

  // Leaderboard operations

  // One entry per player who has found their Santa, fastest first.
  async getLeaderboardData(): Promise<LeaderboardEntry[]> {
    const completedMatches = await db.query.matches.findMany({
      where: eq(matches.isGameCompleted, true),
      with: {
        receiver: true,
      },
    });

    // The receiver is the player: they find the Santa of their match.
    const leaderboardEntries: LeaderboardEntry[] = [];
    for (const match of completedMatches) {
      if (!match.gameCompletedAt) continue;

      leaderboardEntries.push({
        code: match.receiver.code,
        completedAt: match.gameCompletedAt,
        matchCreatedAt: match.createdAt,
        timeDifferenceMs: match.gameCompletedAt.getTime() - match.createdAt.getTime(),
      });
    }

    leaderboardEntries.sort((a, b) => a.timeDifferenceMs - b.timeDifferenceMs);

    return leaderboardEntries;
  }

  // Check if any matches exist in the system
  async hasAnyMatches(): Promise<boolean> {
    const result = await db.select().from(matches).limit(1);
    return result.length > 0;
  }
}

export const storage = new DatabaseStorage();

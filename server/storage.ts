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
import { eq, and, desc, or, ilike, inArray } from "drizzle-orm";

export type ParticipantWithMatchStatus = Participant & {
  matchStatus: 'matched' | 'unmatched';
};

export type ParticipantFilters = {
  search?: string;
  department?: string;
  matchStatus?: 'matched' | 'unmatched' | 'all';
};

export type LeaderboardEntry = {
  participant1Name: string;
  participant2Name: string;
  completedAt: Date;
  matchCreatedAt: Date;
  timeDifferenceMs: number;
};

export interface IStorage {
  // Participant operations
  getParticipant(id: string): Promise<Participant | undefined>;
  getParticipantByEmail(email: string): Promise<Participant | undefined>;
  getParticipantByEmailAndDepartment(email: string, department: string): Promise<Participant | undefined>;
  getAllParticipants(): Promise<Participant[]>;
  getParticipantsWithFilters(filters: ParticipantFilters): Promise<ParticipantWithMatchStatus[]>;
  getUniqueDepartments(): Promise<string[]>;
  createParticipant(participant: InsertParticipant): Promise<Participant>;
  updateParticipant(id: string, data: UpdateProfile): Promise<Participant>;
  hasMatchForParticipant(participantId: string): Promise<boolean>;
  
  // Match operations
  getMatch(id: string): Promise<Match | undefined>;
  getMatchByReceiverId(receiverId: string): Promise<MatchWithParticipants | undefined>;
  getAllMatches(): Promise<MatchWithParticipants[]>;
  createMatch(match: InsertMatch): Promise<Match>;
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

  async getParticipantByEmail(email: string): Promise<Participant | undefined> {
    const [participant] = await db.select().from(participants).where(eq(participants.email, email.toLowerCase()));
    return participant;
  }

  async getParticipantByEmailAndDepartment(email: string, department: string): Promise<Participant | undefined> {
    const [participant] = await db.select().from(participants).where(
      and(
        eq(participants.email, email.toLowerCase()),
        eq(participants.department, department)
      )
    );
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
        or(
          ilike(participants.fullName, searchTerm),
          ilike(participants.email, searchTerm)
        )
      );
    }

    if (filters.department && filters.department.trim()) {
      conditions.push(eq(participants.department, filters.department));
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

  async getUniqueDepartments(): Promise<string[]> {
    const result = await db
      .selectDistinct({ department: participants.department })
      .from(participants)
      .orderBy(participants.department);
    return result.map(r => r.department);
  }

  async createParticipant(insertParticipant: InsertParticipant): Promise<Participant> {
    const [participant] = await db
      .insert(participants)
      .values({
        ...insertParticipant,
        email: insertParticipant.email.toLowerCase(),
      })
      .returning();
    return participant;
  }

  async updateParticipant(id: string, data: UpdateProfile): Promise<Participant> {
    const updateData: Partial<Participant> = {};
    if (data.outfit !== undefined) updateData.outfitDescription = data.outfit;
    if (data.features !== undefined) updateData.distinguishingFeatures = data.features;
    if (data.hobbies !== undefined) updateData.hobbies = data.hobbies;

    const [participant] = await db
      .update(participants)
      .set(updateData)
      .where(eq(participants.id, id))
      .returning();
    return participant;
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
  async getLeaderboardData(): Promise<LeaderboardEntry[]> {
    const completedMatches = await db.query.matches.findMany({
      where: eq(matches.isGameCompleted, true),
      with: {
        santa: true,
        receiver: true,
      },
    });

    const completedBySantaId = new Map<string, MatchWithParticipants>();
    for (const match of completedMatches) {
      completedBySantaId.set(match.santaId, match as MatchWithParticipants);
    }

    const leaderboardEntries: LeaderboardEntry[] = [];
    const processedPairs = new Set<string>();

    for (const match of completedMatches) {
      const reverseMatch = completedBySantaId.get(match.receiverId);
      
      if (reverseMatch && reverseMatch.receiverId === match.santaId) {
        const pairId = [match.santaId, match.receiverId].sort().join('-');
        
        if (!processedPairs.has(pairId)) {
          processedPairs.add(pairId);
          
          const completedAt1 = match.gameCompletedAt!;
          const completedAt2 = reverseMatch.gameCompletedAt!;
          const maxCompletedAt = completedAt1 > completedAt2 ? completedAt1 : completedAt2;
          
          const createdAt1 = match.createdAt;
          const createdAt2 = reverseMatch.createdAt;
          const minCreatedAt = createdAt1 < createdAt2 ? createdAt1 : createdAt2;
          
          const timeDifferenceMs = maxCompletedAt.getTime() - minCreatedAt.getTime();
          
          leaderboardEntries.push({
            participant1Name: match.santa.fullName,
            participant2Name: match.receiver.fullName,
            completedAt: maxCompletedAt,
            matchCreatedAt: minCreatedAt,
            timeDifferenceMs,
          });
        }
      }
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

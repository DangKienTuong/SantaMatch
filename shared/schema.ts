import { sql } from "drizzle-orm";
import { pgTable, text, varchar, boolean, timestamp, index, jsonb, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Session storage table (required for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// Participants table - stores all event participants
export const participants = pgTable("participants", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").notNull().unique(),
  fullName: varchar("full_name").notNull(),
  department: varchar("department").notNull(),
  outfitDescription: text("outfit_description").notNull(),
  distinguishingFeatures: text("distinguishing_features").notNull(),
  hobbies: text("hobbies").notNull(),
  isAdmin: boolean("is_admin").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Matches table - stores Secret Santa pairings
export const matches = pgTable("matches", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  santaId: varchar("santa_id").notNull().references(() => participants.id),
  receiverId: varchar("receiver_id").notNull().references(() => participants.id),
  isGameCompleted: boolean("is_game_completed").default(false).notNull(),
  gameCompletedAt: timestamp("game_completed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// App settings - stores global app configuration
export const appSettings = pgTable("app_settings", {
  id: integer("id").primaryKey().default(1),
  isRevealEnabled: boolean("is_reveal_enabled").default(false).notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Relations
export const participantsRelations = relations(participants, ({ many }) => ({
  santaMatches: many(matches, { relationName: "santa" }),
  receiverMatches: many(matches, { relationName: "receiver" }),
}));

export const matchesRelations = relations(matches, ({ one }) => ({
  santa: one(participants, {
    fields: [matches.santaId],
    references: [participants.id],
    relationName: "santa",
  }),
  receiver: one(participants, {
    fields: [matches.receiverId],
    references: [participants.id],
    relationName: "receiver",
  }),
}));

// Zod schemas for validation
export const insertParticipantSchema = createInsertSchema(participants).omit({
  id: true,
  isAdmin: true,
  createdAt: true,
});

export const loginSchema = z.object({
  email: z.string().min(1, "Email is required"),
  department: z.string().min(1, "Department is required"),
});

export const updateProfileSchema = z.object({
  outfit: z.string().optional(),
  features: z.string().optional(),
  hobbies: z.string().optional(),
});

export type UpdateProfile = z.infer<typeof updateProfileSchema>;

export const insertMatchSchema = createInsertSchema(matches).omit({
  id: true,
  isGameCompleted: true,
  gameCompletedAt: true,
  createdAt: true,
});

// Types
export type InsertParticipant = z.infer<typeof insertParticipantSchema>;
export type Participant = typeof participants.$inferSelect;
export type InsertMatch = z.infer<typeof insertMatchSchema>;
export type Match = typeof matches.$inferSelect;
export type AppSettings = typeof appSettings.$inferSelect;

// Extended types for frontend use
export type MatchWithParticipants = Match & {
  santa: Participant;
  receiver: Participant;
};

export type ParticipantWithMatch = Participant & {
  match?: MatchWithParticipants | null;
};

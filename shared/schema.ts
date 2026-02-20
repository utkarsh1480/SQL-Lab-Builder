import { pgTable, text, serial, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// We don't necessarily need a backend database for this app since the state
// is stored locally in IndexedDB and the SQL runs in browser via PGLite,
// but we'll define the types here for the frontend to use.

// Represents a learning challenge/question
export const challenges = pgTable("challenges", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  initialSql: text("initial_sql").notNull(), // Setup SQL to run before the challenge
  expectedResultSnippet: text("expected_result_snippet").notNull(), // A simple way to verify the result (e.g. "5" or "John Doe")
  difficulty: text("difficulty").notNull(), // "easy", "medium", "hard"
  orderIndex: integer("order_index").notNull(), // To sequence the 10 questions
});

// Zod schemas for validation (even if just used client-side for this app)
export const insertChallengeSchema = createInsertSchema(challenges).omit({ id: true });

// Explicit types
export type Challenge = typeof challenges.$inferSelect;
export type InsertChallenge = z.infer<typeof insertChallengeSchema>;

// Local Progress State (stored in IndexedDB on the client)
export const localProgressSchema = z.object({
  unlockedChallengeIndex: z.number().default(0), // Highest unlocked question index
  scores: z.record(z.string(), z.number()), // mapping challenge ID -> score
  completedChallenges: z.array(z.number()), // array of completed challenge IDs
});

export type LocalProgress = z.infer<typeof localProgressSchema>;

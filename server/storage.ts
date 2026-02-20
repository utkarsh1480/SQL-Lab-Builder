import { db } from "./db";
import { challenges, type Challenge, type InsertChallenge } from "@shared/schema";

export interface IStorage {
  getChallenges(): Promise<Challenge[]>;
  getChallenge(id: number): Promise<Challenge | undefined>;
  createChallenge(challenge: InsertChallenge): Promise<Challenge>;
}

export class DatabaseStorage implements IStorage {
  async getChallenges(): Promise<Challenge[]> {
    return await db.select().from(challenges).orderBy(challenges.orderIndex);
  }

  async getChallenge(id: number): Promise<Challenge | undefined> {
    const [challenge] = await db.select().from(challenges).where(challenges.id.equals(id));
    return challenge;
  }

  async createChallenge(insertChallenge: InsertChallenge): Promise<Challenge> {
    const [challenge] = await db.insert(challenges).values(insertChallenge).returning();
    return challenge;
  }
}

export const storage = new DatabaseStorage();
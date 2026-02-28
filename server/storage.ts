import { db } from "./db";
import { assets, generations, trends } from "@shared/schema";
import type { 
  Asset, InsertAsset, 
  Generation, InsertGeneration, 
  Trend, InsertTrend 
} from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Assets
  getAssets(): Promise<Asset[]>;
  getAsset(id: number): Promise<Asset | undefined>;
  createAsset(asset: InsertAsset): Promise<Asset>;
  updateAssetAnalysis(id: number, analysis: any): Promise<Asset>;

  // Generations
  getGenerations(): Promise<Generation[]>;
  getGeneration(id: number): Promise<Generation | undefined>;
  getGenerationsByAssetId(assetId: number): Promise<Generation[]>;
  createGeneration(generation: InsertGeneration): Promise<Generation>;

  // Trends
  getLatestTrend(): Promise<Trend | undefined>;
  createTrend(trend: InsertTrend): Promise<Trend>;
}

export class DatabaseStorage implements IStorage {
  async getAssets(): Promise<Asset[]> {
    return await db.select().from(assets).orderBy(desc(assets.createdAt));
  }

  async getAsset(id: number): Promise<Asset | undefined> {
    const [asset] = await db.select().from(assets).where(eq(assets.id, id));
    return asset;
  }

  async createAsset(insertAsset: InsertAsset): Promise<Asset> {
    const [asset] = await db.insert(assets).values(insertAsset).returning();
    return asset;
  }

  async updateAssetAnalysis(id: number, analysis: any): Promise<Asset> {
    const [asset] = await db.update(assets)
      .set({ aiAnalysis: analysis })
      .where(eq(assets.id, id))
      .returning();
    return asset;
  }

  async getGenerations(): Promise<Generation[]> {
    return await db.select().from(generations).orderBy(desc(generations.createdAt));
  }

  async getGeneration(id: number): Promise<Generation | undefined> {
    const [gen] = await db.select().from(generations).where(eq(generations.id, id));
    return gen;
  }

  async getGenerationsByAssetId(assetId: number): Promise<Generation[]> {
    return await db.select().from(generations).where(eq(generations.assetId, assetId)).orderBy(desc(generations.createdAt));
  }

  async createGeneration(insertGen: InsertGeneration): Promise<Generation> {
    const [gen] = await db.insert(generations).values(insertGen).returning();
    return gen;
  }

  async getLatestTrend(): Promise<Trend | undefined> {
    const [trend] = await db.select().from(trends).orderBy(desc(trends.date)).limit(1);
    return trend;
  }

  async createTrend(insertTrend: InsertTrend): Promise<Trend> {
    const [trend] = await db.insert(trends).values(insertTrend).returning();
    return trend;
  }
}

export const storage = new DatabaseStorage();

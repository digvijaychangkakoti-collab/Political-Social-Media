import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const assets = pgTable("assets", {
  id: serial("id").primaryKey(),
  imageUrl: text("image_url").notNull(),
  title: text("title"),
  location: text("location"),
  audienceType: text("audience_type"),
  politicalSensitivity: text("political_sensitivity"),
  metadata: jsonb("metadata"), // EXIF, OCR, etc.
  aiAnalysis: jsonb("ai_analysis"), // mood, context, etc.
  createdAt: timestamp("created_at").defaultNow(),
});

export const generations = pgTable("generations", {
  id: serial("id").primaryKey(),
  assetId: integer("asset_id").references(() => assets.id),
  theme: text("theme"),
  alignmentMode: text("alignment_mode"), // Strict, Adaptive, Independent
  intensity: integer("intensity"), // 1-5
  content: jsonb("content").notNull(), // Platform specific outputs: { instagram, x, facebook, linkedin, youtube }
  engagementScore: integer("engagement_score"), // AI scored
  createdAt: timestamp("created_at").defaultNow(),
});

export const trends = pgTable("trends", {
  id: serial("id").primaryKey(),
  date: timestamp("date").defaultNow(),
  nationalTheme: text("national_theme").notNull(),
  toneTrend: text("tone_trend").notNull(),
  strategy: text("strategy").notNull(),
  regionalOpportunity: text("regional_opportunity"),
  sourceData: jsonb("source_data"), // FB posts used
});

export const insertAssetSchema = createInsertSchema(assets).omit({ id: true, createdAt: true });
export const insertGenerationSchema = createInsertSchema(generations).omit({ id: true, createdAt: true });
export const insertTrendSchema = createInsertSchema(trends).omit({ id: true });

// Exports types
export type Asset = typeof assets.$inferSelect;
export type InsertAsset = z.infer<typeof insertAssetSchema>;

export type Generation = typeof generations.$inferSelect;
export type InsertGeneration = z.infer<typeof insertGenerationSchema>;

export type Trend = typeof trends.$inferSelect;
export type InsertTrend = z.infer<typeof insertTrendSchema>;

// Request types
export type CreateAssetRequest = {
  imageUrl: string;
  title?: string;
  location?: string;
  audienceType?: string;
  politicalSensitivity?: string;
};

export type GenerateContentRequest = {
  assetId: number;
  alignmentMode: string;
  intensity: number;
  useEmoji: boolean;
};

export type SyncTrendsRequest = Record<string, never>;

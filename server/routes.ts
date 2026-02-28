import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.get(api.assets.list.path, async (req, res) => {
    const data = await storage.getAssets();
    res.json(data);
  });

  app.get(api.assets.get.path, async (req, res) => {
    const asset = await storage.getAsset(Number(req.params.id));
    if (!asset) return res.status(404).json({ message: "Asset not found" });
    res.json(asset);
  });

  app.post(api.assets.create.path, async (req, res) => {
    try {
      const input = api.assets.create.input.parse(req.body);
      
      // Stubbing AI Vision analysis of the image URL here:
      // Realistically we'd fetch the image or pass the URL to GPT-4 Vision.
      let aiAnalysis = {
        mood: "Energetic and Assertive",
        context: "Large public gathering, focus on grassroots engagement",
        peopleCount: "100+",
        environment: "Outdoor rally",
        messagingOpportunity: "Highlight strong community backing and momentum."
      };

      const asset = await storage.createAsset({
        imageUrl: input.imageUrl,
        title: input.title,
        location: input.location,
        audienceType: input.audienceType,
        politicalSensitivity: input.politicalSensitivity,
        aiAnalysis,
        metadata: {
          exif: { date: new Date().toISOString() },
        }
      });
      
      res.status(201).json(asset);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: String(err) });
    }
  });

  app.get(api.generations.list.path, async (req, res) => {
    const data = await storage.getGenerations();
    res.json(data);
  });

  app.post(api.generations.create.path, async (req, res) => {
    try {
      const input = api.generations.create.input.parse(req.body);
      
      const asset = await storage.getAsset(input.assetId);
      if (!asset) return res.status(400).json({ message: "Asset not found" });

      const trend = await storage.getLatestTrend();
      
      const prompt = `
        You are a highly skilled Political Social Media Strategist.
        Generate social media content for an image with the following context:
        - Title: ${asset.title}
        - Location: ${asset.location}
        - Audience: ${asset.audienceType}
        - AI Vision Analysis: ${JSON.stringify(asset.aiAnalysis)}
        - Alignment Mode: ${input.alignmentMode}
        - Content Intensity (1-5): ${input.intensity}
        - Current National Theme: ${trend?.nationalTheme || 'Unity and Progress'}
        - Tone Trend: ${trend?.toneTrend || 'Optimistic'}
        
        Generate optimized posts for Instagram, X (Twitter), Facebook, LinkedIn, and YouTube Shorts.
        Respond STRICTLY in JSON format matching this structure:
        {
          "instagram": { "caption": "...", "hashtags": ["#tag1", "#tag2"] },
          "x": { "text": "...", "hashtags": ["#tag1", "#tag2"] },
          "facebook": { "caption": "...", "hashtags": [] },
          "linkedin": { "text": "...", "hashtags": [] },
          "youtube": { "title": "...", "description": "...", "script": "..." },
          "engagementScore": 85
        }
        Do not include markdown code block formatting in the output, just raw JSON.
        ${input.useEmoji ? 'Use emojis appropriately.' : 'Do NOT use emojis.'}
      `;

      const completion = await openai.chat.completions.create({
        model: "gpt-5.2",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" }
      });

      const responseContent = completion.choices[0].message.content;
      if (!responseContent) throw new Error("No response from AI");
      
      const parsedContent = JSON.parse(responseContent);
      
      const generation = await storage.createGeneration({
        assetId: asset.id,
        theme: trend?.nationalTheme || 'Default',
        alignmentMode: input.alignmentMode,
        intensity: input.intensity,
        content: parsedContent,
        engagementScore: parsedContent.engagementScore || 50,
      });

      res.status(201).json(generation);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      console.error(err);
      res.status(500).json({ message: "Failed to generate content" });
    }
  });

  app.get(api.trends.getLatest.path, async (req, res) => {
    const trend = await storage.getLatestTrend();
    res.json(trend);
  });

  app.post(api.trends.sync.path, async (req, res) => {
    try {
      const prompt = `
        You are an AI analyzing the latest public political discourse on social media.
        Simulate a Meta Graph API trend analysis. 
        Determine today's:
        1. National Theme of the Day
        2. Tone Trend
        3. Suggested Alignment Strategy
        4. Regional Adaptation Opportunity
        
        Respond STRICTLY in JSON format:
        {
          "nationalTheme": "...",
          "toneTrend": "...",
          "strategy": "...",
          "regionalOpportunity": "..."
        }
      `;
      
      const completion = await openai.chat.completions.create({
        model: "gpt-5.2",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" }
      });
      
      const responseContent = completion.choices[0].message.content;
      if (!responseContent) throw new Error("No response from AI");
      
      const parsed = JSON.parse(responseContent);
      
      const trend = await storage.createTrend({
        nationalTheme: parsed.nationalTheme,
        toneTrend: parsed.toneTrend,
        strategy: parsed.strategy,
        regionalOpportunity: parsed.regionalOpportunity,
        sourceData: { source: "Simulated Meta API" }
      });
      
      res.status(200).json(trend);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Failed to sync trends" });
    }
  });

  // Seed DB if needed
  seedDatabase().catch(console.error);

  return httpServer;
}

async function seedDatabase() {
  const trends = await storage.getLatestTrend();
  if (!trends) {
    await storage.createTrend({
      nationalTheme: "Infrastructure & Progress",
      toneTrend: "Celebratory and Policy-focused",
      strategy: "Highlight recent completions and regional impacts",
      regionalOpportunity: "Connect national highway projects to local job creation",
      sourceData: { note: "Seeded" }
    });
  }
}

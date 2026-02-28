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
      
      let aiAnalysis: Record<string, string> = {
        mood: "Neutral",
        context: "General event",
        peopleCount: "Unknown",
        environment: "Unknown",
        eventType: "Unknown",
        messagingOpportunity: "Contextual engagement opportunity.",
        visibleText: "None detected",
        leadershipFraming: "Standard community presence."
      };

      try {
        const visionPrompt = `
          You are an AI Political Media Analyst. Analyze this image and respond in JSON:
          {
            "eventType": "Rally / Speech / Meeting / Grassroots / Other",
            "mood": "Describe the overall mood and energy",
            "peopleCount": "Estimate: Few / Dozens / Hundreds / Thousands",
            "environment": "Indoor / Outdoor / Stage / Street / etc.",
            "context": "Brief description of what is happening",
            "visibleText": "Any text, banners, signs visible in the image, or 'None'",
            "messagingOpportunity": "Key messaging angle for political communication",
            "leadershipFraming": "How to position the leader in this context"
          }
          Be concise and politically neutral in analysis.
        `;

        const visionCompletion = await openai.chat.completions.create({
          model: "gpt-4o",
          messages: [{
            role: "user",
            content: [
              { type: "text", text: visionPrompt },
              { type: "image_url", image_url: { url: input.imageUrl, detail: "low" } }
            ]
          }],
          response_format: { type: "json_object" },
          max_tokens: 600
        });

        const visionContent = visionCompletion.choices[0].message.content;
        if (visionContent) {
          aiAnalysis = JSON.parse(visionContent);
        }
      } catch (visionErr) {
        console.warn("AI Vision analysis failed, using defaults:", visionErr);
      }

      const asset = await storage.createAsset({
        imageUrl: input.imageUrl,
        title: input.title,
        location: input.location,
        audienceType: input.audienceType,
        politicalSensitivity: input.politicalSensitivity,
        aiAnalysis,
        metadata: {
          exif: { date: new Date().toISOString(), ingestedAt: new Date().toISOString() },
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
      
      const intensityLabels = ['', 'Measured & Diplomatic', 'Informative & Calm', 'Balanced & Confident', 'Bold & Assertive', 'Aggressive & Urgent'];
      const alignmentNote = input.alignmentMode === 'Strict'
        ? 'Strictly mirror the current national narrative. Do not deviate from the national theme.'
        : input.alignmentMode === 'Adaptive'
        ? 'Align with the national narrative but adapt language to regional and personal context.'
        : 'Create independent, original messaging that complements but does not copy national talking points.';

      const prompt = `
        You are a senior Political Social Media Strategist. Generate platform-specific content.
        
        CONTEXT:
        - Event Title: ${asset.title || 'Political Event'}
        - Location: ${asset.location || 'Unknown Location'}
        - Target Audience: ${asset.audienceType || 'General Public'}
        - Political Sensitivity: ${asset.politicalSensitivity || 'Moderate'}
        - AI Vision Analysis: ${JSON.stringify(asset.aiAnalysis)}
        - Alignment Mode: ${input.alignmentMode} — ${alignmentNote}
        - Rhetorical Intensity: ${input.intensity}/5 — ${intensityLabels[input.intensity]}
        - National Theme of the Day: ${trend?.nationalTheme || 'Unity and Progress'}
        - Tone Trend: ${trend?.toneTrend || 'Optimistic'}
        - Active Strategy: ${trend?.strategy || 'Broad engagement'}
        - Regional Opportunity: ${trend?.regionalOpportunity || 'Connect to local impact'}

        STRUCTURE REQUIREMENT — Every post must follow three layers:
        Layer 1: National context (reference the national theme)
        Layer 2: Regional/local relevance (tie to location/community)
        Layer 3: Personal leadership positioning (position the leader as the connector)

        PLATFORM REQUIREMENTS:
        - Instagram: Hook line, readable paragraphs, 15-20 hashtags
        - X (Twitter): Sharp, concise (under 250 chars), 3-5 hashtags
        - Facebook: Narrative tone with share CTA, 5-8 hashtags
        - LinkedIn: Professional tone, policy framing, 5-8 hashtags
        - YouTube Shorts: Attention-grabbing title, SEO description, 10-15 hashtags, 30-second voiceover script

        HASHTAG ENGINE: Mix high-volume, niche political, regional, and personal brand tags. Score total hashtag engagement potential 1-100.

        Respond STRICTLY as raw JSON (no markdown):
        {
          "instagram": { "caption": "...", "hashtags": ["#tag1"] },
          "x": { "text": "...", "hashtags": ["#tag1"] },
          "facebook": { "caption": "...", "hashtags": ["#tag1"] },
          "linkedin": { "text": "...", "hashtags": ["#tag1"] },
          "youtube": { "title": "...", "description": "...", "hashtags": ["#tag1"], "script": "..." },
          "hashtagScore": 75,
          "engagementScore": 85,
          "narrativeHeat": 72
        }
        ${input.useEmoji ? 'Use emojis naturally and sparingly.' : 'Do NOT use any emojis.'}
      `;

      const completion = await openai.chat.completions.create({
        model: "gpt-4o",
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
        You are a political intelligence AI that analyzes social media discourse patterns.
        Based on current general political communication patterns, generate a realistic daily intelligence brief.
        
        Provide concise, actionable intelligence in this format:
        - nationalTheme: The dominant political narrative theme today (8-12 words max)
        - toneTrend: The predominant communication tone (8-12 words max)  
        - strategy: A specific content strategy recommendation (20-30 words max)
        - regionalOpportunity: A specific regional angle to exploit (20-30 words max)
        
        Be specific, realistic, and professionally terse. Write as a briefing note, not an essay.
        
        Respond STRICTLY as raw JSON (no markdown, no caveats, no explanations):
        {
          "nationalTheme": "...",
          "toneTrend": "...",
          "strategy": "...",
          "regionalOpportunity": "..."
        }
      `;
      
      const completion = await openai.chat.completions.create({
        model: "gpt-4o",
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

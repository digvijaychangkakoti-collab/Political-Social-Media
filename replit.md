# Vanguard — AI Political Social Media Intelligence Engine

## Overview
A production-ready full-stack AI dashboard for political campaign social media strategy. Analyzes political photos via AI Vision, tracks social media trends, and generates platform-specific content (Instagram, X, Facebook, LinkedIn, YouTube Shorts).

## Architecture
- **Frontend**: React 18 + TypeScript + Vite + Tailwind CSS + Shadcn UI
- **Backend**: Express.js (Node.js) with TypeScript
- **Database**: PostgreSQL via Drizzle ORM
- **AI**: OpenAI GPT-4 Vision (image analysis) + GPT-4o (content generation, trend analysis)
- **Routing**: wouter (client-side), Express (server-side)
- **State**: TanStack Query v5

## Key Files
- `shared/schema.ts` — Database schema + Zod types (assets, generations, trends)
- `shared/routes.ts` — Typed API route definitions
- `server/routes.ts` — API endpoints + AI integration logic
- `server/storage.ts` — Database abstraction layer (IStorage interface)
- `client/src/pages/dashboard.tsx` — Main intelligence overview
- `client/src/pages/assets.tsx` — Asset library with ingest dialog
- `client/src/pages/asset-detail.tsx` — AI analysis display + Action Studio
- `client/src/pages/generation-detail.tsx` — Multi-platform content output view

## Modules
1. **Photo Intelligence** — GPT-4 Vision analyzes uploaded image URLs for event type, mood, crowd, visible text, messaging opportunities
2. **Party Trend Intelligence** — GPT-4o generates/syncs national theme, tone trend, strategy, regional opportunity
3. **National → Regional → Personal Engine** — Three-layer content structure in every generated post
4. **Platform Content Generator** — Instagram, X, Facebook, LinkedIn, YouTube Shorts with platform-specific formatting
5. **Smart Hashtag Engine** — Mixed hashtag strategy with engagement scoring (1-100)
6. **Narrative Heat Index** — Average heat score across recent generated outputs

## Environment Variables
- `OPENAI_API_KEY` / `AI_INTEGRATIONS_OPENAI_API_KEY` — OpenAI API key (via Replit integration)
- `AI_INTEGRATIONS_OPENAI_BASE_URL` — OpenAI base URL (via Replit integration)
- `DATABASE_URL` — PostgreSQL connection string (auto-provided by Replit DB)
- `FACEBOOK_APP_ID`, `FACEBOOK_APP_SECRET`, `PAGE_ACCESS_TOKEN`, `PAGE_ID` — Optional Meta API keys

## Deployment
- Run command: `npm start` (serves built frontend + backend)
- Build command: `npm run build`
- Binds to `0.0.0.0:${PORT}` (defaults to 3000)
- Compatible with Replit Autoscale Deployment

## User Preferences
- Dark mode strategist aesthetic (dark navy theme, `--background: 224 71% 4%`)
- Card-based layout with glass panels
- Monospace font for metadata, display font for headings

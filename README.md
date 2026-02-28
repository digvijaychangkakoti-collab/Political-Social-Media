# Vanguard — AI Political Social Media Intelligence Engine

A production-ready full-stack AI dashboard for political campaign social media strategy. Built with React, Express, PostgreSQL, and OpenAI GPT-4 Vision.

---

## Features

- **Photo Intelligence** — Upload image URLs for AI Vision analysis (event type, mood, crowd size, visible text, OCR)
- **Party Trend Intelligence** — Sync and analyze social media trends, detect national themes, tone patterns, and engagement signals
- **National → Regional → Personal Engine** — Generates content across three strategic layers
- **Platform Content Generator** — Optimized posts for Instagram, X, Facebook, LinkedIn, and YouTube Shorts
- **Smart Hashtag Engine** — Mixed hashtag strategy with engagement scoring (1–100)
- **Narrative Heat Index** — Real-time indicator of content intensity across recent outputs
- **Dark Mode Strategist UI** — Card-based dashboard with copy buttons and variation controls

---

## Project Structure

```
/
├── client/          # React + Vite frontend
│   └── src/
│       ├── pages/   # Dashboard, Assets, Asset Detail, Generation Detail
│       ├── hooks/   # API hooks (useAssets, useGenerations, useTrends)
│       └── components/
├── server/          # Express backend
│   ├── routes.ts    # API endpoints + AI logic
│   ├── storage.ts   # Database abstraction layer
│   └── db.ts        # PostgreSQL connection
├── shared/          # Shared types, Zod schemas, API route definitions
├── .env.example     # Required environment variables
└── README.md
```

---

## Local Development

### 1. Clone and install

```bash
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Fill in your values in `.env`:
- `OPENAI_API_KEY` — Required for AI Vision and content generation
- `DATABASE_URL` — PostgreSQL connection string
- `FACEBOOK_APP_ID`, `FACEBOOK_APP_SECRET`, `PAGE_ACCESS_TOKEN`, `PAGE_ID` — Optional, for live Meta data

### 3. Push database schema

```bash
npm run db:push
```

### 4. Run in development

```bash
npm run dev
```

The app runs on `http://localhost:5000` (backend + Vite frontend served together).

---

## Production Build

```bash
npm run build   # Builds the React frontend
npm start       # Starts Express serving the built frontend
```

The Express server binds to `0.0.0.0:${PORT}` (defaults to 3000 if `PORT` is not set).

---

## Replit Deployment

### Autoscale Deployment

1. Open your Repl and go to **Deployments**
2. Select **Autoscale**
3. Set the **Run command** to: `npm start`
4. Set the **Build command** to: `npm run build`

### Adding Secrets

In your Repl, go to **Secrets** (the lock icon) and add:

| Key | Value |
|-----|-------|
| `OPENAI_API_KEY` | Your OpenAI API key |
| `FACEBOOK_APP_ID` | Your Meta App ID |
| `FACEBOOK_APP_SECRET` | Your Meta App Secret |
| `PAGE_ACCESS_TOKEN` | Facebook Page Access Token |
| `PAGE_ID` | Target Facebook Page ID |

The `DATABASE_URL` is automatically provided by the Replit PostgreSQL integration.

---

## Security Notes

- All API keys are stored as server-side environment variables only
- No credentials are exposed to the frontend
- No auto-posting — all content requires manual approval before publishing
- Content generation requires human review

---

## Usage

1. **Sync Trends** — Click "Sync Facebook Data" on the dashboard to pull the latest AI-analyzed political trends
2. **Ingest Asset** — Go to Asset Library, click "Ingest Asset", provide an image URL and metadata
3. **Generate Campaign** — Open any asset, configure alignment mode and rhetorical intensity, click "Generate Campaign"
4. **Review & Copy** — Review platform-specific outputs, use copy buttons to transfer content to your scheduling tools

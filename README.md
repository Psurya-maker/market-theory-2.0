# Market Theory 2.0

An interactive Indian stock-market learning, risk-education, and paper-trading platform built with React 19, TypeScript, Vite, Tailwind CSS, Firebase Authentication, Cloud Firestore, Recharts, and Vercel Serverless Functions.

## Architecture Overview

- **Frontend (`src/`):** React 19 SPA with route-level code splitting, UID-isolated `ProgressContext`, `SimulatorContext`, `WatchlistContext`, `TutorContext`, `LanguageContext` (English, Telugu, Hindi), `AlertContext`, and 5-step `OnboardingTourModal`.
- **Shared Pure Engines (`shared/`):**
  - `nseBseInstrumentMaster.ts` — 65 curated NSE/BSE equities + 30 indices.
  - `eodBhavcopy.ts` — UDiFF & legacy NSE/BSE Bhavcopy CSV parser.
  - `portfolioMetrics.ts` — IST daily portfolio tracking, returns, max drawdown, and risk-adjusted scoring.
  - `transactionIntelligence.ts` — Deterministic FIFO transaction analysis.
  - `adaptiveLearning.ts` — Adaptive quiz difficulty (3 up / 2 down), Pre/Post-Test assessment, and misconception detection.
  - `riskEducation.ts` — 10-question risk profiler, 6 Indian investment scam modules, and hypothetical 20% crash simulator.
  - `platformKnowledge.ts` — Verified platform knowledge base for the global AI Tutor.
- **Serverless API (`api/`):** Firebase ID token verification (`authGuard.ts`), RBAC (`learner` / `admin`), Upstash Redis rate limiting, audit logging, AI Tutor + consent endpoints (`/api/ai/tutor`, `/api/ai/consent`), EOD Bhavcopy import/read (`/api/admin/eod-import`, `/api/market/eod-snapshots`), and leaderboard (`/api/leaderboard`).

## One-Command Local Setup

```bash
npm run setup:local && npm run dev
```

Or run step by step:
1. `npm install`
2. Configure `.env` locally (see **Environment Variables** below; never commit `.env`).
3. `npm run dev` (starts Vite frontend + local `/api/*` middleware on `http://localhost:5173`).

## Environment Variables (Names Only)

Client (`VITE_` prefixed):
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`

Server-side only (never `VITE_` prefixed):
- `FIREBASE_PROJECT_ID`
- `GEMINI_API_KEY` (optional `GEMINI_MODEL`)
- `UPSTASH_REDIS_REST_URL` & `UPSTASH_REDIS_REST_TOKEN`
- `ADMIN_UIDS` / `ADMIN_EMAILS`
- `ALLOW_RESTRICTED_DEMO_EOD` / `ALLOW_PUBLIC_EOD_DISPLAY` (default closed)

## Testing, Coverage & Validation Commands

- Lint: `npm run lint`
- Frontend TypeScript: `npx tsc -b`
- API TypeScript: `npx tsc -p tsconfig.api.json --noEmit`
- Run all unit & E2E tests: `npm test`
- Run with Node v8 coverage report: `npm run test:coverage`
- Production build: `npm run build`

## Known Limitations & External Dependencies

- **Real NSE/BSE Market Data (R1.2):** Public EOD/live quotes remain locked (`EOD_DATA_PENDING_AUTHORIZATION`) unless written exchange redistribution permission (`ALLOW_PUBLIC_EOD_DISPLAY=true`) or closed academic evaluation mode (`ALLOW_RESTRICTED_DEMO_EOD=true`) and an admin-imported Bhavcopy snapshot are configured.
- **Leaderboard Submissions (R1.4):** `POST /api/leaderboard` remains fail-closed (`403 SERVER_LEDGER_REQUIRED`) until a server-authoritative trade ledger replaces client-writable Firestore simulator documents.
- **Cohort Learning Gain (R2.3):** Pre-Test and Post-Test flows are implemented locally; demonstrating a `>= 20%` average gain across `>= 10` learners requires real learner cohort participation.

# Market Theory 2.0

**Team ID:** `HWA26-8BL2`  
Interactive Indian stock-market learning, risk-education, and paper-trading platform built with React 19, TypeScript, Vite, Tailwind CSS, Firebase Authentication, Cloud Firestore, Recharts, and Vercel Serverless Functions.

## Key Capabilities

- **Structured Curriculum & Quizzes (R1.1):** 9 structured learning modules covering 18+ chapters with 5+ question quizzes, bookmarks, and UID-isolated cloud progress sync.
- **Paper Trading & Real-Time Market Scenario Lab (R1.2, R1.3):**
  - Isolated Fictional Paper-Trading Simulator (`₹1,00,000`) with dynamic simulated quotes and daily IST portfolio snapshots, returns, and max drawdown tracking.
  - **Market Scenario Lab** (`/simulator#market-scenario-lab`): 10 deterministic seeded crisis/earnings/technical/behavioral scenarios with OHLCV candlestick charts, Market/Limit/Stop-Loss/Take-Profit orders, trading halts, 1%/2% position sizing, margin/leverage impact, pause/resume/restart/replay, and 7-metric rule-adherence scorecards.
  - Restricted Real EOD Paper Lab (`/simulator/eod`) backed by a 65-equity NSE/BSE master and Bhavcopy CSV parser (`ALLOW_PUBLIC_EOD_DISPLAY` default closed pending exchange redistribution permission).
- **Risk-Adjusted Leaderboard (R1.4):** Rankings computed from cumulative return vs max drawdown with mode separation. Score submissions remain fail-closed (`403 SERVER_LEDGER_REQUIRED`) until a server-authoritative trade ledger exists.
- **Adaptive Learning & Trilingual AI Tutor (R2.1–R2.4):**
  - Adaptive quiz difficulty (`3` correct raises level, `2` wrong lowers level) and misconception tracking.
  - Global context-aware AI Tutor supporting **English**, **Telugu (`తెలుగు`)**, and **Hindi (`हिन्दी`)** with automatic detection, independent manual language selector, curriculum citations, financial safety guardrails, live-price refusal, consent-gated personal context, and localized offline fallbacks.
  - 10-question Pre/Post assessment and learning-gain calculator.
- **Risk Education & Investor Protection (R3.1–R3.4):** 10-question risk profiler, 6 Indian investment scam modules, hypothetical 20% market crash simulator, and downloadable `%PDF-1.4` risk report.
- **Security & Access Control (R4):** Server-side Firebase ID token verification, `learner`/`admin` RBAC, Upstash Redis shared rate limiting & audit logging (fail-closed in production when Redis is absent), single-source Redis AI consent, input validation, formula-injection-safe CSV import, and UID isolation.
- **Accessibility, Multilingual UI & Alerts (R5.1–R5.4):** English, Telugu, and Hindi UI support, event-driven toast/opt-in chime/voice alerts with duplicate suppression & throttling, 6-width responsive layout (`360px–1440px`), skip links, landmarks, and 5-step onboarding tour.

## Architecture Overview

```text
src/
  components/   UI modules (common, quiz, simulator + Market Scenario Lab, tutor)
  context/      Auth, Progress, Simulator, Watchlist, Tutor, Language, Alert
  data/         Lessons, modules, quizzes, glossary, NSE/BSE universe
  i18n/         English, Telugu, and Hindi translations
  lib/          Client API wrappers, sync service, PDF export, tutor scope
  pages/        Lazy-loaded routes (Home, Dashboard, Learn, Quizzes, Simulators, Risk, Markets, Leaderboard, Profile, Admin)
shared/
  adaptiveLearning.ts, alertPolicy.ts, eodBhavcopy.ts, nseBseInstrumentMaster.ts,
  platformKnowledge.ts, portfolioMetrics.ts, riskEducation.ts, scenarioDefinitions.ts,
  scenarioEngine.ts, transactionIntelligence.ts, tutorLanguage.ts
api/
  _lib/         authGuard, rateLimit, auditLog, eodSnapshotStore, leaderboardStore,
                tutorConsentStore, tutorPersonalContext, firestoreUserReader, aiTutor
  ai/           tutor.ts, consent.ts
  admin/        audit-logs.ts, eod-import.ts, eod-snapshots.ts, role.ts
  leaderboard/  index.ts
  market/       eod-snapshots.ts + compliant directory/link-out routes
scripts/
  run-coverage.mjs   V8 coverage runner over compiled shared/ and api/ modules
  browser-e2e.mjs    Headless Chrome CDP E2E, responsive, alert & perf runner
tests/
  marketTheory.test.mjs, phase2.test.mjs, trilingualTutor.test.mjs, scenarioLab.test.mjs
```

## Setup & Run Instructions

### One-Command Local Build
```bash
npm run setup:local && npm run dev
```

### Step-by-Step
1. `npm install`
2. Copy `.env.example` to `.env` and fill in your local values (never commit `.env`).
3. `npm run dev` (starts Vite frontend + local `/api/*` middleware at `http://localhost:5173`).

## Environment Variable Names (No Values)

Client (`VITE_` prefixed):
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`

Server-side only (never `VITE_` prefixed):
- `FIREBASE_PROJECT_ID` (falls back to `VITE_FIREBASE_PROJECT_ID` if unset)
- `GEMINI_API_KEY` and optional `GEMINI_MODEL`
- `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` (required in production for rate limiting, audit logs, EOD snapshots, and AI consent)
- `ADMIN_UIDS` / `ADMIN_EMAILS`
- `ALLOW_PUBLIC_EOD_DISPLAY` / `ALLOW_RESTRICTED_DEMO_EOD` (default closed)

## Testing, Coverage & Validation Commands

```bash
npm run lint                                    # oxlint static analysis
npx tsc -b                                      # Frontend TypeScript check
npx tsc -p tsconfig.api.json --noEmit           # Backend/shared TypeScript check
npm test                                        # 36 Node unit/integration tests
npm run test:coverage                           # V8 coverage over shared/ and api/
npm run build                                   # Production Vite build
npm run test:e2e                                # Headless Chrome E2E, 6 widths, FCP/LCP
```

## Known Limitations & External Gates

- **Real NSE/BSE Market Data (R1.2):** Public exchange data display remains disabled (`EOD Data Pending Authorization`) pending written redistribution licensing.
- **Leaderboard Submissions (R1.4):** `POST /api/leaderboard` remains fail-closed (`403 SERVER_LEDGER_REQUIRED`) pending a server-authoritative trade ledger.
- **Cohort Learning Gain (R2.3):** Pre/Post-Test assessment and learning-gain formulas are implemented and tested; demonstrating `>= 20%` gain across `>= 10` real learners requires live cohort participation.
- **Lighthouse CLI (R5.3):** Responsive layout (`360–1440px`, 0 overflow, 0 unnamed buttons), landmarks, and skip links are verified in headless Chrome; numeric Lighthouse score requires running Lighthouse in CI or an environment with the CLI installed.
- **Production Redis:** `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` must be configured in production so protected endpoints do not fail closed with HTTP `503`.

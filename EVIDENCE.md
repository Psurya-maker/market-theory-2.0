# Market Theory 2.0 — Evidence Matrix

**Team ID:** `HWA26-8BL2`

Maps every Phase-2 requirement (R1–R5, NFR) and the Market Scenario Lab to implementation source files, automated tests, screenshots (`docs/screenshots/`), and demo video timestamps (`HWA26-8BL2_demo.mp4`, target duration `05:30`).

| Req ID | Requirement Summary | Status | Source File(s) | Test(s) & Evidence | Screenshot | Demo Timestamp |
|---|---|---|---|---|---|---|
| **R1.1** | >= 8 structured modules, each with 5+ question quiz | **PASS** | `src/data/learningModules.ts`, `src/data/quizzes.ts`, `src/pages/LearnPage.tsx`, `src/pages/QuizCenterPage.tsx` | `tests/marketTheory.test.mjs` (`R1 Phase B`) | `docs/screenshots/02-learn.png` | `00:25–01:05` |
| **R1.2** | Delayed NSE paper trading for 50+ stocks | **PARTIAL** *(public redistribution gated)* | `shared/nseBseInstrumentMaster.ts`, `shared/eodBhavcopy.ts`, `api/_lib/eodSnapshotStore.ts`, `src/pages/RealEodSimulatorPage.tsx`, `src/pages/SimulatorPage.tsx` | `tests/marketTheory.test.mjs` (`Stage 1`, `Stage 2`, `R1 Phase B`) | `docs/screenshots/04-simulator.png`, `docs/screenshots/07-markets.png` | `01:05–01:35` |
| **R1.3** | Daily portfolio value, returns & max drawdown | **PASS** | `shared/portfolioMetrics.ts`, `src/context/SimulatorContext.tsx`, `src/pages/SimulatorPage.tsx` | `tests/marketTheory.test.mjs` (`27. R1.3 Daily Portfolio Snapshots`) | `docs/screenshots/04-simulator.png` | `01:35–01:55` |
| **R1.4** | Risk-adjusted leaderboard | **PARTIAL** *(submissions fail-closed pending server ledger)* | `api/_lib/leaderboardStore.ts`, `api/leaderboard/index.ts`, `src/pages/LeaderboardPage.tsx` | `tests/marketTheory.test.mjs` (`28. R1.4 Leaderboard`) | `docs/screenshots/06-leaderboard.png` | `01:55–02:15` |
| **Scenario Lab** | 10-scenario real-time seeded market simulation terminal & 7-metric scorecard | **PASS** | `shared/scenarioDefinitions.ts`, `shared/scenarioEngine.ts`, `src/components/simulator/MarketScenarioLab.tsx`, `src/components/simulator/ScenarioTerminal.tsx`, `src/components/simulator/ScenarioCandlestickChart.tsx`, `src/components/simulator/ScenarioScorecardView.tsx` | `tests/scenarioLab.test.mjs`, `scripts/browser-e2e.mjs` (start, trade, pause, resume, scorecard, replay) | `docs/screenshots/08-scenario-lab-terminal.png` | `02:15–03:00` |
| **R2.1** | Adaptive quiz (3 correct up / 2 wrong down) | **PASS** | `shared/adaptiveLearning.ts`, `src/components/quiz/QuizRunner.tsx` | `tests/phase2.test.mjs` (`P2-1`), `scripts/browser-e2e.mjs` (Journey B) | `docs/screenshots/03-adaptive-quiz.png` | `03:00–03:20` |
| **R2.2** | AI Tutor with citations, no buy/sell advice, trilingual EN/TE/HI | **PASS** | `api/_lib/aiTutor.ts`, `api/ai/tutor.ts`, `shared/platformKnowledge.ts`, `shared/tutorLanguage.ts`, `src/lib/tutorScope.ts`, `src/context/TutorContext.tsx`, `src/components/tutor/MarketTheoryTutorPanel.tsx` | `tests/phase2.test.mjs` (`P2-2`: 20 prompts), `tests/trilingualTutor.test.mjs` (9-case matrix, switch, override, safety, offline EN/TE/HI) | `docs/screenshots/09-ai-tutor-trilingual.png` | `03:20–04:00` |
| **R2.3** | Pre/Post tests & >= 20% learning gain | **PARTIAL** *(real >=10-learner cohort pending)* | `shared/adaptiveLearning.ts`, `src/pages/ProgressPage.tsx` | `tests/phase2.test.mjs` (`P2-3`) | `docs/screenshots/02-learn.png` | `04:00–04:10` |
| **R2.4** | Common misconception detection | **PASS** | `shared/adaptiveLearning.ts`, `src/components/quiz/QuizRunner.tsx` | `tests/phase2.test.mjs` (`P2-3`) | `docs/screenshots/03-adaptive-quiz.png` | `04:10–04:20` |
| **R3.1–R3.4** | 10-Q risk profile, 6 scams, 20% crash sim, valid PDF report | **PASS** | `shared/riskEducation.ts`, `src/lib/riskPdfExport.ts`, `src/pages/RiskManagementPage.tsx` | `tests/phase2.test.mjs` (`P2-4`), `scripts/browser-e2e.mjs` (Journey D) | `docs/screenshots/05-risk-management.png` | `04:20–04:55` |
| **R4** | RBAC, validation, rate limiting, audit trail, consent, UID isolation | **PASS** | `firestore.rules`, `api/_lib/authGuard.ts`, `api/_lib/rateLimit.ts`, `api/_lib/auditLog.ts`, `api/_lib/tutorConsentStore.ts`, `src/lib/accountDeletion.ts` | `tests/marketTheory.test.mjs` (`R4 Security`, `23`–`26`), `scripts/browser-e2e.mjs` (Journey E) | `docs/screenshots/01-home.png` | `04:55–05:10` |
| **R5.1** | English, Telugu & Hindi support | **PASS** | `src/i18n/translations.ts`, `src/context/LanguageContext.tsx`, `src/components/common/Navbar.tsx`, major pages | `tests/phase2.test.mjs` (`P2-5`), `scripts/browser-e2e.mjs` (`te` & `hi` switch) | `docs/screenshots/10-home-telugu.png` | `05:10–05:20` |
| **R5.2** | Event-driven alerts, dedupe/throttle, opt-in audio/voice | **PASS** | `shared/alertPolicy.ts`, `src/context/AlertContext.tsx`, `src/hooks/useAlerts.ts` | `tests/phase2.test.mjs` (`P2-5`), `scripts/browser-e2e.mjs` (4 live toasts) | `docs/screenshots/05-risk-management.png` | `04:45–04:55` |
| **R5.3** | Accessible & responsive UI (`360–1440px`) | **PARTIAL** *(Lighthouse CLI unavailable locally)* | `src/index.css`, `src/App.tsx`, `src/components/**` | `scripts/browser-e2e.mjs` (42 checks: 6 widths × 7 routes, 0 overflow, 0 unnamed buttons) | `docs/screenshots/11-mobile-360px.png` | `05:20–05:30` |
| **R5.4** | Interactive onboarding tour | **PASS** | `src/components/common/OnboardingTourModal.tsx` | `scripts/browser-e2e.mjs` (Journey A: show, dismiss, persist on reload) | `docs/screenshots/01-home.png` | `00:00–00:25` |
| **NFR.1** | Page-load performance (< 2s) | **PASS** | `vite.config.ts`, `src/App.tsx` (lazy routes + vendor chunks) | `scripts/browser-e2e.mjs` (cold `/` FCP `728ms`, LCP `868ms`; warm `44–60ms` FCP) | `docs/screenshots/01-home.png` | `00:00–00:25` |
| **NFR.2** | Automated tests & coverage | **PARTIAL** *(`58.34%` lines on `shared/`+`api/`; `src/` UI excluded)* | `scripts/run-coverage.mjs`, `tests/*.test.mjs` | `npm test` (`36/36` pass), `npm run test:coverage` | — | — |
| **NFR.3** | Real browser E2E journey | **PASS** | `scripts/browser-e2e.mjs` | `npm run test:e2e` (Journeys A–E + Scenario Lab) | `docs/screenshots/08-scenario-lab-terminal.png` | `02:15–03:00` |
| **NFR.4** | One-command setup, lint, type checks, build | **PASS** | `package.json`, `tsconfig.app.json`, `tsconfig.api.json`, `vite.config.ts` | `npm run lint`, `tsc -b`, `tsc -p tsconfig.api.json --noEmit`, `npm run build` | — | — |

## Demo Video Recording Script (`HWA26-8BL2_demo.mp4`, Target 5:30)

1. `00:00–00:25`: Homepage overview, onboarding tour dismissal, persistence after reload (Team ID `HWA26-8BL2`).
2. `00:25–01:05`: `/learn` curriculum modules and 5+ question quiz structure.
3. `01:05–01:55`: `/simulator` fictional paper trade execution, cash/portfolio update, IST daily history & drawdown.
4. `01:55–02:15`: `/leaderboard` risk-adjusted rankings and fail-closed `SERVER_LEDGER_REQUIRED` notice.
5. `02:15–03:00`: **Market Scenario Lab** — launch Scenario #1 (`Surprise Rate Hike`), execute order with 1% risk sizing, pause/resume, finish, view 7-metric scorecard, replay exact seed.
6. `03:00–03:20`: `/quizzes/market-fundamentals-quiz` adaptive difficulty badge and misconception feedback.
7. `03:20–04:00`: Global AI Tutor — ask in English, Telugu (`P/E ratio అంటే ఏమిటి?`), and Hindi (`RSI क्या होता है?`), switch independent language selector, show live-price/buy-sell safety refusal.
8. `04:00–04:55`: `/risk-management` — 10-question risk profile alert, 6 Indian scam awareness cards, 20% crash simulation, and `%PDF-1.4` risk report download alert.
9. `04:55–05:10`: `/admin/eod-import` unauthenticated access gate & EOD restriction notice.
10. `05:10–05:30`: Switch site language to Telugu & Hindi, resize to `360px` mobile view to confirm zero overflow.

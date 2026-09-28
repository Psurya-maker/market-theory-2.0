# Market Theory — Multi-Device Financial Learning Platform

> **Understand the Market. Master the Concepts.**

Market Theory is a full-fledged, cloud-synchronized stock market education platform designed to guide learners from fundamental exchange mechanics to advanced risk management, technical analysis, and balance sheet forensics.

---

## Key Architecture & Capabilities

1. **Dual-Mode Firebase Architecture**:
   - Runs out-of-the-box in local-first demo mode (with browser persistence) when API keys are not yet configured.
   - Automatically switches to live Firebase Authentication & Cloud Firestore synchronization when environment variables are supplied.
2. **Multi-Device Synchronization**:
   - Completed lessons, quiz scores & attempts, bookmarks, and paper trading portfolio states seamlessly sync to Cloud Firestore.
   - Conflict-free merge algorithm combines local changes with cloud history upon signing in without data loss.
3. **No Gatekeeping for Visitors**:
   - Guests can freely browse all 18 lessons, explore technical charts, and read glossary entries.
   - Contextual modal prompts account creation only when the user decides to save progress or bookmark content.
4. **Paper Trading Simulation**:
   - Frontend educational simulator with ₹1,00,000 virtual capital, order execution, real-time portfolio revaluation, and zero financial risk.

---

## Technology Stack

- **Framework**: React 19 + TypeScript + Vite
- **Styling**: Tailwind CSS (Dark/Light mode with custom financial palette)
- **Routing**: React Router v7
- **Authentication**: Firebase Authentication (Google Sign-In + Email/Password)
- **Database**: Cloud Firestore
- **Charts & Visuals**: Recharts + Custom SVG Canvas
- **Icons**: Lucide Icons
- **Animation**: Framer Motion & CSS Micro-interactions

---

## Firebase Setup Guide

Follow these steps to connect your own Firebase Project for live cloud synchronization:

### 1. Create a Firebase Project
1. Go to the [Firebase Console](https://console.firebase.google.com/).
2. Click **Add project** and name it `market-theory` (or any name you choose).
3. Disable Google Analytics (optional) and click **Create project**.

### 2. Register a Web App
1. On the project overview page, click the **Web** icon (`</>`).
2. Enter an App nickname (e.g., `Market Theory Web`).
3. Click **Register app**.
4. You will see your Firebase SDK configuration object containing `apiKey`, `authDomain`, `projectId`, etc. Keep this page open.

### 3. Enable Authentication Providers
1. In the Firebase Console left navigation, click **Build** → **Authentication**.
2. Click **Get Started**.
3. Under the **Sign-in method** tab:
   - **Email/Password**: Enable the provider and click **Save**.
   - **Google**: Enable Google sign-in, choose a project support email, and click **Save**.
4. Under **Settings** → **Authorized domains**, ensure `localhost` is listed.

### 4. Create Cloud Firestore Database
1. In the Firebase Console left navigation, click **Build** → **Firestore Database**.
2. Click **Create database**.
3. Choose your database location (e.g., `asia-south1` or `us-central1`).
4. Select **Start in production mode** and click **Create**.

### 5. Deploy Firestore Security Rules
1. In the Firestore section, click the **Rules** tab.
2. Replace the editor contents with the rules from the project's `firestore.rules` file:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
      
      match /{allSubcollections=**} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
    }
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```
3. Click **Publish**.

### 6. Configure Environment Variables
1. In your local repository root, copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Populate the `.env` file with your credentials from Step 2:
   ```env
   VITE_FIREBASE_API_KEY=AIzaSy...
   VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your-project-id
   VITE_FIREBASE_STORAGE_BUCKET=your-project.firebasestorage.app
   VITE_FIREBASE_MESSAGING_SENDER_ID=1234567890
   VITE_FIREBASE_APP_ID=1:1234567890:web:abcdef
   ```

---

## Local Development & Testing

```bash
# Install dependencies
npm install

# Run Vite development server
npm run dev

# Run TypeScript check & production build
npm run build
```

---

## Firestore Data Model

```
users/{uid}
  ├── displayName: string
  ├── email: string
  ├── photoURL: string
  ├── createdAt: ISOString
  └── lastLoginAt: ISOString

users/{uid}/progress/main
  ├── completedLessons: string[]
  ├── currentLesson: string
  ├── lastVisitedLesson: string
  ├── bookmarks: Bookmark[]
  ├── quizScores: { [quizId]: { score, total, percentage, date } }
  ├── quizAttempts: QuizAttempt[]
  ├── learningStreak: number
  └── updatedAt: ISOString

users/{uid}/simulator/main
  ├── cashBalance: number
  ├── startingBalance: number
  ├── holdings: { [symbol]: { symbol, companyName, shares, avgPrice, totalCost, currentPrice, totalValue, unrealizedPnL, unrealizedPnLPercent } }
  ├── transactions: SimulatorTransaction[]
  ├── realizedGainLoss: number
  └── lastUpdated: ISOString

users/{uid}/quizAttempts/{attemptId}
  ├── attemptId: string
  ├── quizId: string
  ├── score: number
  ├── totalQuestions: number
  ├── percentage: number
  └── completedAt: ISOString
```

---

## Cross-Device Merge Strategy

When a user signs in after completing lessons or taking quizzes in guest mode:
- **Completed Lessons**: Union of local IDs and cloud IDs (`Set` union).
- **Bookmarks**: Deduplicated union by unique `targetId`.
- **Quiz Scores**: Retains the highest percentage achieved for each quiz topic.
- **Quiz Attempts**: Merges all unique attempt records chronologically.
- **Current Lesson**: Prioritizes the most recent active session.
- **Simulator Portfolio**: Merges transactions and preserves active position balance.

---

## Financial Disclaimer

> **Market Theory is an educational platform.** Content and simulations are provided for learning purposes only and do not constitute investment, trading, tax, or financial advice. Sample data is illustrative and may not reflect actual market conditions.

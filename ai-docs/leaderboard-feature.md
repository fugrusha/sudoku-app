LEADERBOARD FEATURE - IMPLEMENTATION PLAN

🎯 Feature Requirements Summary:

- Users earn points based on:
    - Speed: How fast they solve puzzles
    - Volume: How many puzzles they've completed
    - Difficulty: Higher difficulty = more points
- Leaderboard updates every 5 minutes
- Weekly reset: Every Monday at 12:00 AM (midnight)
- Display: Rank, Username/ID, Points

  ---
📊 PHASE 1: Database Schema & Models

1.1 Database Tables Design

Update user_progress table (already exists, needs modifications):
ALTER TABLE user_progress ADD COLUMN points INTEGER DEFAULT 0;
ALTER TABLE user_progress ADD COLUMN difficulty TEXT;

Create leaderboard table:
CREATE TABLE leaderboard (
id INTEGER PRIMARY KEY AUTOINCREMENT,
telegram_user_id TEXT NOT NULL UNIQUE,
telegram_username TEXT,
total_points INTEGER DEFAULT 0,
puzzles_completed INTEGER DEFAULT 0,
rank INTEGER,
last_updated DATETIME DEFAULT CURRENT_TIMESTAMP
);

Create leaderboard_history table (for archiving weekly winners):
CREATE TABLE leaderboard_history (
id INTEGER PRIMARY KEY AUTOINCREMENT,
week_start DATE NOT NULL,
week_end DATE NOT NULL,
telegram_user_id TEXT NOT NULL,
telegram_username TEXT,
final_points INTEGER NOT NULL,
final_rank INTEGER NOT NULL,
puzzles_completed INTEGER NOT NULL,
archived_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

Create leaderboard_settings table (for tracking reset times):
CREATE TABLE leaderboard_settings (
id INTEGER PRIMARY KEY CHECK (id = 1),
last_reset DATETIME,
next_reset DATETIME,
update_interval INTEGER DEFAULT 300  -- 5 minutes in seconds
);

1.2 Points Calculation Formula

const POINTS_CONFIG = {
easy: {
base: 10,
timeBonus: 5,      // bonus per minute under threshold
threshold: 10      // minutes
},
medium: {
base: 25,
timeBonus: 10,
threshold: 15
},
hard: {
base: 50,
timeBonus: 20,
threshold: 20
},
completionBonus: {
milestone_5: 25,    // bonus for completing 5 puzzles
milestone_10: 50,
milestone_25: 100,
milestone_50: 250
}
};

// Formula: base + timeBonus * (threshold - actualTime) + completionBonus

  ---
🔧 PHASE 2: Backend Implementation

2.1 Create New Files Structure

backend/src/
├── models/
│   ├── Leaderboard.ts         (NEW)
│   └── UserProgress.ts        (NEW)
├── controllers/
│   └── leaderboardController.ts (NEW)
├── routes/
│   └── leaderboardRoutes.ts   (NEW)
├── services/
│   ├── pointsCalculator.ts    (NEW)
│   ├── leaderboardService.ts  (NEW)
│   └── schedulerService.ts    (NEW)
└── utils/
└── cronJobs.ts            (NEW)

2.2 API Endpoints to Create

Leaderboard Endpoints:
- GET /api/leaderboard - Get current leaderboard (top 100)
- GET /api/leaderboard/user/:telegramUserId - Get specific user's rank and stats
- GET /api/leaderboard/top/:limit - Get top N users
- GET /api/leaderboard/history - Get previous week's winners

User Progress Endpoints:
- POST /api/progress/complete - Record puzzle completion
- GET /api/progress/user/:telegramUserId - Get user's completion history
- GET /api/progress/user/:telegramUserId/stats - Get user's stats

2.3 Core Services Implementation

PointsCalculator Service:
- Calculate points based on time, difficulty, and completion count
- Apply bonus multipliers
- Handle edge cases (very fast completions, etc.)

LeaderboardService:
- Update user's total points
- Recalculate rankings
- Handle ties (same points = same rank)
- Archive weekly data before reset

SchedulerService:
- Job 1: Update leaderboard every 5 minutes
- Job 2: Reset leaderboard every Monday at 12 AM
- Use node-cron or node-schedule library

  ---
🎨 PHASE 3: Frontend Implementation

3.1 Create New Components

frontend/src/
├── pages/
│   └── LeaderboardPage.tsx    (NEW)
├── components/
│   ├── LeaderboardTable.tsx   (NEW)
│   ├── UserRankCard.tsx       (NEW)
│   └── LeaderboardHeader.tsx  (NEW)
├── styles/
│   └── Leaderboard.css        (NEW)
├── hooks/
│   └── useLeaderboard.ts      (NEW)
└── utils/
└── formatters.ts          (UPDATE - add rank formatting)

3.2 Leaderboard Page Features

Display Elements:
- Current user's rank badge (highlighted)
- Top 10 players with medals (🥇🥈🥉)
- Full leaderboard table
- Time until next reset countdown
- User's personal stats card

Design Elements:
- Animated rank changes
- Gradient background for top 3
- Responsive table/cards for mobile
- Pull-to-refresh functionality
- Real-time updates (WebSocket or polling)

3.3 Update Existing Components

GamePage.tsx:
- Send completion data to backend when puzzle solved
- Include: telegram_user_id, puzzle_id, time_spent, difficulty
- Show points earned after successful completion

PuzzleListPage.tsx:
- Add leaderboard button/link in header
- Show user's current rank badge

Navigation:
- Add leaderboard icon to bottom navigation (if using Telegram WebApp)

  ---
⚙️ PHASE 4: Scheduling & Automation

4.1 Cron Jobs Setup

Job 1: Update Leaderboard (every 5 minutes)
cron.schedule('*/5 * * * *', async () => {
await leaderboardService.updateLeaderboard();
});

Job 2: Reset Leaderboard (Monday 12 AM)
cron.schedule('0 0 * * 1', async () => {
await leaderboardService.archiveAndReset();
});

4.2 Leaderboard Update Logic

1. Fetch all user completions since last update
2. Recalculate total points for each user
3. Sort by points (DESC)
4. Assign ranks (handle ties)
5. Update leaderboard table
6. Broadcast updates to connected clients (if using WebSocket)

4.3 Weekly Reset Logic

1. Archive current leaderboard to leaderboard_history
2. Store top 10 winners
3. Clear all user points in leaderboard table
4. Reset user_progress points
5. Update last_reset timestamp
6. Send notifications to top players (optional)

  ---
🔐 PHASE 5: Telegram Integration

5.1 User Identification

- Extract telegram_user_id from Telegram WebApp init data
- Fallback to session/cookie if not in Telegram
- Store username from Telegram profile

5.2 Data to Collect

interface TelegramUser {
id: string;           // telegram_user_id
username?: string;    // @username
first_name?: string;
last_name?: string;
photo_url?: string;
}

  ---
📱 PHASE 6: UI/UX Design

6.1 Leaderboard Page Layout

┌─────────────────────────────────┐
│     🏆 WEEKLY LEADERBOARD       │
│   Resets in: 3d 14h 22m        │
├─────────────────────────────────┤
│  YOUR RANK: #42 (1,250 pts)   │
│  Puzzles: 18 | Avg: 8:32      │
├─────────────────────────────────┤
│  🥇 #1  @user1      5,420 pts  │
│  🥈 #2  @user2      4,890 pts  │
│  🥉 #3  @user3      4,200 pts  │
│  👤 #4  @user4      3,850 pts  │
│  👤 #5  @user5      3,600 pts  │
│       ...more...               │
└─────────────────────────────────┘

6.2 Points Toast Notification

After completing puzzle:
┌─────────────────────────┐
│    ✅ Puzzle Complete!   │
│   +75 points earned     │
│   Rank: #42 → #38      │
└─────────────────────────┘

  ---
🧪 PHASE 7: Testing Strategy

7.1 Unit Tests

- Points calculation accuracy
- Ranking algorithm with ties
- Reset logic validation

7.2 Integration Tests

- API endpoints response
- Database transactions
- Cron job execution

7.3 E2E Tests

- Complete puzzle → points awarded
- Leaderboard updates correctly
- Reset happens on schedule

  ---
📦 PHASE 8: Dependencies to Install

Backend:

npm install node-cron
npm install @types/node-cron --save-dev

Frontend:

npm install date-fns  # for date formatting

  ---
🚀 IMPLEMENTATION ORDER

Week 1: Database & Core Logic
1. Update database schema
2. Create models (Leaderboard, UserProgress)
3. Implement PointsCalculator service
4. Create LeaderboardService

Week 2: API & Scheduling
5. Build API endpoints
6. Implement cron jobs
7. Test points calculation
8. Test reset logic

Week 3: Frontend
9. Create LeaderboardPage
10. Build leaderboard components
11. Integrate with GamePage
12. Add navigation

Week 4: Polish & Testing
13. UI/UX refinements
14. Performance optimization
15. Testing
16. Deployment

  ---
💾 Data Flow Diagram

User Completes Puzzle
↓
GamePage sends POST /api/progress/complete
↓
PointsCalculator.calculate()
↓
UserProgress.recordCompletion()
↓
Points added to user's total
↓
[Every 5 min] LeaderboardService.update()
↓
Rankings recalculated
↓
Frontend polls GET /api/leaderboard
↓
Display updated rankings

  ---
📊 Example Database Records

leaderboard table:
| telegram_user_id | username   | total_points | puzzles_completed | rank |
|------------------|------------|--------------|-------------------|------|
| 123456789       | @alice     | 5420         | 48                | 1    |
| 987654321       | @bob       | 4890         | 42                | 2    |
| 456789123       | 456789123  | 4200         | 38                | 3    |

user_progress table:
| telegram_user_id | puzzle_id | time_spent | points | difficulty | completed_at |
|------------------|-----------|------------|--------|------------|--------------|
| 123456789       | 5         | 420        | 75     | easy       | 2025-11-21...|
| 123456789       | 12        | 780        | 85     | medium     | 2025-11-21...|

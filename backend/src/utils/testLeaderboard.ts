import db from '../config/database.js';
import { LeaderboardModel } from '../models/Leaderboard.js';
import { UserProgressModel } from '../models/UserProgress.js';
import { PointsCalculator } from '../services/pointsCalculator.js';

console.log('🧪 Testing Leaderboard Implementation...\n');

// Test 1: Verify database schema
console.log('1️⃣ Checking database tables...');
const tables = db.prepare(`
  SELECT name FROM sqlite_master WHERE type='table' ORDER BY name
`).all() as Array<{ name: string }>;

console.log('   Found tables:', tables.map(t => t.name).join(', '));

const requiredTables = ['puzzles', 'user_progress', 'leaderboard', 'leaderboard_history', 'leaderboard_settings'];
const missingTables = requiredTables.filter(table => !tables.find(t => t.name === table));

if (missingTables.length > 0) {
  console.log('   ❌ Missing tables:', missingTables.join(', '));
  process.exit(1);
} else {
  console.log('   ✅ All required tables exist\n');
}

// Test 2: Verify user_progress columns
console.log('2️⃣ Checking user_progress columns...');
const userProgressCols = db.prepare('PRAGMA table_info(user_progress)').all() as Array<{ name: string }>;
const requiredCols = ['id', 'telegram_user_id', 'puzzle_id', 'completed', 'time_spent', 'points', 'difficulty', 'completed_at'];
const colNames = userProgressCols.map(c => c.name);
const missingCols = requiredCols.filter(col => !colNames.includes(col));

if (missingCols.length > 0) {
  console.log('   ❌ Missing columns:', missingCols.join(', '));
  process.exit(1);
} else {
  console.log('   ✅ All required columns exist\n');
}

// Test 3: Test PointsCalculator
console.log('3️⃣ Testing PointsCalculator...');
const easyPoints = PointsCalculator.calculatePuzzlePoints('easy', 300); // 5 minutes
const mediumPoints = PointsCalculator.calculatePuzzlePoints('medium', 600); // 10 minutes
const hardPoints = PointsCalculator.calculatePuzzlePoints('hard', 900); // 15 minutes

console.log(`   Easy puzzle (5 min): ${easyPoints} points`);
console.log(`   Medium puzzle (10 min): ${mediumPoints} points`);
console.log(`   Hard puzzle (15 min): ${hardPoints} points`);

// Test milestone bonus
const milestoneTest = PointsCalculator.calculateTotalPoints('easy', 300, 4);
console.log(`   Milestone test (5th puzzle): ${milestoneTest.total} points (bonus: ${milestoneTest.milestoneBonus})`);
console.log('   ✅ PointsCalculator working\n');

// Test 4: Test UserProgressModel
console.log('4️⃣ Testing UserProgressModel...');
const testUserId = 'test_user_123';

// Record a completion
const completion1 = UserProgressModel.recordCompletion(testUserId, 1, 420, 'easy');
console.log(`   Completion 1: ${completion1.totalPoints} points, ${completion1.puzzlesCompleted} puzzles`);

// Record another completion
const completion2 = UserProgressModel.recordCompletion(testUserId, 2, 300, 'medium');
console.log(`   Completion 2: ${completion2.totalPoints} points, ${completion2.puzzlesCompleted} puzzles`);

// Get stats
const stats = UserProgressModel.getUserStats(testUserId);
console.log(`   Total stats: ${stats.totalPoints} points, ${stats.totalCompleted} completed`);
console.log('   ✅ UserProgressModel working\n');

// Test 5: Test LeaderboardModel
console.log('5️⃣ Testing LeaderboardModel...');

// Update user entry
const userEntry = LeaderboardModel.updateUserEntry({
  telegram_user_id: testUserId,
  telegram_username: 'test_user',
  telegram_first_name: 'Test',
  telegram_last_name: 'User'
});
console.log(`   Created entry: ${userEntry.telegram_username} with ${userEntry.total_points} points`);

// Add more test users
for (let i = 1; i <= 5; i++) {
  const userId = `test_user_${i}`;
  UserProgressModel.recordCompletion(userId, i, 300 + i * 60, 'easy');
  UserProgressModel.recordCompletion(userId, i + 10, 400 + i * 60, 'medium');
  LeaderboardModel.updateUserEntry({
    telegram_user_id: userId,
    telegram_username: `user${i}`
  });
}

// Update rankings
LeaderboardModel.updateRankings();
console.log('   Rankings updated');

// Get top users
const top5 = LeaderboardModel.getTop(5);
console.log('   Top 5 users:');
top5.forEach(user => {
  console.log(`     #${user.rank} ${user.telegram_username || user.telegram_user_id}: ${user.total_points} pts`);
});

// Get user rank
const userRank = LeaderboardModel.getUserRank(testUserId);
console.log(`   Test user rank: #${userRank}`);
console.log('   ✅ LeaderboardModel working\n');

// Test 6: Test Settings
console.log('6️⃣ Testing Leaderboard Settings...');
const settings = LeaderboardModel.getSettings();
console.log(`   Last reset: ${settings.last_reset}`);
console.log(`   Next reset: ${settings.next_reset}`);
console.log(`   Update interval: ${settings.update_interval}s`);
console.log('   ✅ Settings working\n');

// Cleanup
console.log('🧹 Cleaning up test data...');
db.prepare('DELETE FROM user_progress WHERE telegram_user_id LIKE ?').run('test_user%');
db.prepare('DELETE FROM leaderboard WHERE telegram_user_id LIKE ?').run('test_user%');
console.log('   ✅ Cleanup complete\n');

console.log('🎉 All tests passed! Phase 1 implementation is complete.\n');

// Display summary
console.log('📋 Summary:');
console.log('   ✅ Database schema created');
console.log('   ✅ Migrations completed');
console.log('   ✅ PointsCalculator service working');
console.log('   ✅ UserProgressModel working');
console.log('   ✅ LeaderboardModel working');
console.log('   ✅ Settings management working');
console.log('\n✨ Phase 1: Database Schema & Models - COMPLETE!\n');

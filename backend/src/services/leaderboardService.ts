import { LeaderboardModel } from '../models/Leaderboard.js';
import { UserProgressModel } from '../models/UserProgress.js';

/**
 * Leaderboard Service
 * Handles business logic for leaderboard operations
 */
export class LeaderboardService {
  /**
   * Update leaderboard rankings
   * Called periodically by scheduler
   */
  static updateLeaderboard() {
    try {
      console.log('🔄 Updating leaderboard rankings...');
      LeaderboardModel.updateRankings();
      console.log('✅ Leaderboard updated successfully');
    } catch (error) {
      console.error('❌ Error updating leaderboard:', error);
      throw error;
    }
  }

  /**
   * Archive current leaderboard and reset for new week
   */
  static archiveAndReset() {
    try {
      console.log('📦 Archiving leaderboard and resetting...');

      // Calculate week dates
      const now = new Date();
      const weekEnd = new Date(now);
      weekEnd.setHours(0, 0, 0, 0);

      const weekStart = new Date(weekEnd);
      weekStart.setDate(weekEnd.getDate() - 7);

      // Archive to history
      LeaderboardModel.archiveToHistory(weekStart, weekEnd);
      console.log('📦 Archived to history');

      // Reset leaderboard
      LeaderboardModel.reset();
      console.log('🔄 Reset leaderboard');

      // Calculate next reset (next Monday)
      const nextMonday = new Date(now);
      nextMonday.setDate(now.getDate() + ((1 + 7 - now.getDay()) % 7 || 7));
      nextMonday.setHours(0, 0, 0, 0);

      // Update settings
      LeaderboardModel.updateSettings({
        last_reset: now.toISOString(),
        next_reset: nextMonday.toISOString()
      });

      console.log(`✅ Reset complete. Next reset: ${nextMonday.toISOString()}`);
    } catch (error) {
      console.error('❌ Error archiving and resetting:', error);
      throw error;
    }
  }

  /**
   * Get leaderboard with pagination
   * @param limit - Number of entries to return
   * @param offset - Offset for pagination (optional)
   */
  static getLeaderboard(limit: number = 100, offset: number = 0) {
    const allEntries = LeaderboardModel.getTop(limit + offset);
    return allEntries.slice(offset, offset + limit);
  }

  /**
   * Get user's position on leaderboard
   * @param telegramUserId - Telegram user ID
   */
  static getUserPosition(telegramUserId: string) {
    const entry = LeaderboardModel.getUserEntry(telegramUserId);
    const totalUsers = LeaderboardModel.getTotalUsers();

    if (!entry) {
      return {
        found: false,
        totalUsers
      };
    }

    return {
      found: true,
      rank: entry.rank,
      totalPoints: entry.total_points,
      puzzlesCompleted: entry.puzzles_completed,
      username: entry.telegram_username,
      totalUsers
    };
  }

  /**
   * Get user statistics
   * @param telegramUserId - Telegram user ID
   */
  static getUserStats(telegramUserId: string) {
    const stats = UserProgressModel.getUserStats(telegramUserId);
    const position = this.getUserPosition(telegramUserId);

    return {
      ...stats,
      leaderboard: position
    };
  }

  /**
   * Record puzzle completion and update leaderboard
   * @param telegramUserId - Telegram user ID
   * @param puzzleId - Puzzle ID
   * @param timeSpentSeconds - Time spent in seconds
   * @param difficulty - Puzzle difficulty
   * @param userInfo - Additional user info from Telegram
   */
  static recordCompletion(
    telegramUserId: string,
    puzzleId: number,
    timeSpentSeconds: number,
    difficulty: 'easy' | 'medium' | 'hard',
    userInfo?: {
      username?: string;
      first_name?: string;
      last_name?: string;
    }
  ) {
    // Record completion in user progress
    const result = UserProgressModel.recordCompletion(
      telegramUserId,
      puzzleId,
      timeSpentSeconds,
      difficulty
    );

    // Update leaderboard entry
    LeaderboardModel.updateUserEntry({
      telegram_user_id: telegramUserId,
      telegram_username: userInfo?.username,
      telegram_first_name: userInfo?.first_name,
      telegram_last_name: userInfo?.last_name
    });

    // Get updated position
    const position = this.getUserPosition(telegramUserId);

    return {
      ...result,
      rank: position.rank,
      totalUsers: position.totalUsers
    };
  }

  /**
   * Get weekly history
   * @param weeks - Number of weeks to retrieve
   */
  static getWeeklyHistory(weeks: number = 4) {
    const history = LeaderboardModel.getHistory(weeks * 10); // Get more records

    // Group by week
    const weekMap = new Map<string, any[]>();

    for (const entry of history) {
      const weekKey = entry.week_start;
      if (!weekMap.has(weekKey)) {
        weekMap.set(weekKey, []);
      }
      weekMap.get(weekKey)!.push(entry);
    }

    // Convert to array and sort
    const grouped = Array.from(weekMap.entries()).map(([weekStart, entries]) => ({
      weekStart,
      weekEnd: entries[0].week_end,
      topPlayers: entries.sort((a, b) => a.final_rank - b.final_rank).slice(0, 10)
    }));

    return grouped.slice(0, weeks);
  }

  /**
   * Get time until next reset
   */
  static getTimeUntilReset() {
    const settings = LeaderboardModel.getSettings();
    const nextReset = new Date(settings.next_reset || '');
    const now = new Date();

    const msUntilReset = nextReset.getTime() - now.getTime();
    const daysUntilReset = Math.floor(msUntilReset / (1000 * 60 * 60 * 24));
    const hoursUntilReset = Math.floor((msUntilReset % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutesUntilReset = Math.floor((msUntilReset % (1000 * 60 * 60)) / (1000 * 60));

    return {
      nextReset: settings.next_reset,
      lastReset: settings.last_reset,
      msUntilReset,
      daysUntilReset,
      hoursUntilReset,
      minutesUntilReset
    };
  }
}

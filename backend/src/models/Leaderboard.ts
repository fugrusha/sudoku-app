import db from '../config/database.js';
import { UserProgressModel } from './UserProgress.js';

export interface LeaderboardEntry {
  id: number;
  telegram_user_id: string;
  telegram_username: string | null;
  telegram_first_name: string | null;
  telegram_last_name: string | null;
  total_points: number;
  puzzles_completed: number;
  rank: number | null;
  last_updated: string;
}

export interface LeaderboardUser {
  telegram_user_id: string;
  telegram_username?: string;
  telegram_first_name?: string;
  telegram_last_name?: string;
}

export interface LeaderboardHistoryEntry {
  id: number;
  week_start: string;
  week_end: string;
  telegram_user_id: string;
  telegram_username: string | null;
  final_points: number;
  final_rank: number;
  puzzles_completed: number;
  archived_at: string;
}

export class LeaderboardModel {
  /**
   * Update or create leaderboard entry for a user
   * @param user - User information
   * @returns Updated leaderboard entry
   */
  static updateUserEntry(user: LeaderboardUser): LeaderboardEntry {
    const totalPoints = UserProgressModel.getTotalPoints(user.telegram_user_id);
    const puzzlesCompleted = UserProgressModel.getPuzzlesCompletedCount(user.telegram_user_id);

    const existing = db.prepare(
      'SELECT * FROM leaderboard WHERE telegram_user_id = ?'
    ).get(user.telegram_user_id) as LeaderboardEntry | undefined;

    if (existing) {
      // Update existing entry
      db.prepare(`
        UPDATE leaderboard
        SET telegram_username = ?,
            telegram_first_name = ?,
            telegram_last_name = ?,
            total_points = ?,
            puzzles_completed = ?,
            last_updated = ?
        WHERE telegram_user_id = ?
      `).run(
        user.telegram_username || null,
        user.telegram_first_name || null,
        user.telegram_last_name || null,
        totalPoints,
        puzzlesCompleted,
        new Date().toISOString(),
        user.telegram_user_id
      );
    } else {
      // Insert new entry
      db.prepare(`
        INSERT INTO leaderboard (
          telegram_user_id, telegram_username, telegram_first_name,
          telegram_last_name, total_points, puzzles_completed, last_updated
        )
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(
        user.telegram_user_id,
        user.telegram_username || null,
        user.telegram_first_name || null,
        user.telegram_last_name || null,
        totalPoints,
        puzzlesCompleted,
        new Date().toISOString()
      );
    }

    return db.prepare(
      'SELECT * FROM leaderboard WHERE telegram_user_id = ?'
    ).get(user.telegram_user_id) as LeaderboardEntry;
  }

  /**
   * Recalculate and update rankings for all users
   */
  static updateRankings() {
    // Update all user entries with their current totals
    const allUsers = db.prepare('SELECT DISTINCT telegram_user_id FROM user_progress').all() as Array<{ telegram_user_id: string }>;

    for (const user of allUsers) {
      const totalPoints = UserProgressModel.getTotalPoints(user.telegram_user_id);
      const puzzlesCompleted = UserProgressModel.getPuzzlesCompletedCount(user.telegram_user_id);

      db.prepare(`
        INSERT OR REPLACE INTO leaderboard (
          telegram_user_id, total_points, puzzles_completed, last_updated
        )
        VALUES (?, ?, ?, ?)
      `).run(
        user.telegram_user_id,
        totalPoints,
        puzzlesCompleted,
        new Date().toISOString()
      );
    }

    // Calculate ranks based on points (handle ties with same rank)
    const ranked = db.prepare(`
      SELECT
        id,
        telegram_user_id,
        total_points,
        ROW_NUMBER() OVER (ORDER BY total_points DESC, puzzles_completed DESC, last_updated ASC) as new_rank
      FROM leaderboard
      WHERE total_points > 0
      ORDER BY total_points DESC
    `).all() as Array<{ id: number; telegram_user_id: string; total_points: number; new_rank: number }>;

    // Update ranks
    const updateRank = db.prepare('UPDATE leaderboard SET rank = ? WHERE id = ?');
    const clearRank = db.prepare('UPDATE leaderboard SET rank = NULL WHERE total_points = 0');

    for (const entry of ranked) {
      updateRank.run(entry.new_rank, entry.id);
    }

    // Clear ranks for users with 0 points
    clearRank.run();
  }

  /**
   * Get top N users from leaderboard
   * @param limit - Number of users to return
   * @returns Array of leaderboard entries
   */
  static getTop(limit: number = 100): LeaderboardEntry[] {
    return db.prepare(`
      SELECT * FROM leaderboard
      WHERE total_points > 0
      ORDER BY rank ASC
      LIMIT ?
    `).all(limit) as LeaderboardEntry[];
  }

  /**
   * Get leaderboard entry for a specific user
   * @param telegramUserId - Telegram user ID
   * @returns Leaderboard entry or null
   */
  static getUserEntry(telegramUserId: string): LeaderboardEntry | null {
    return db.prepare(
      'SELECT * FROM leaderboard WHERE telegram_user_id = ?'
    ).get(telegramUserId) as LeaderboardEntry | null;
  }

  /**
   * Get user's rank
   * @param telegramUserId - Telegram user ID
   * @returns Rank number or null if not ranked
   */
  static getUserRank(telegramUserId: string): number | null {
    const entry = this.getUserEntry(telegramUserId);
    return entry?.rank || null;
  }

  /**
   * Get total number of users on leaderboard
   * @returns Total count
   */
  static getTotalUsers(): number {
    const result = db.prepare(
      'SELECT COUNT(*) as count FROM leaderboard WHERE total_points > 0'
    ).get() as { count: number };

    return result.count;
  }

  /**
   * Archive current leaderboard to history
   * @param weekStart - Start date of the week
   * @param weekEnd - End date of the week
   */
  static archiveToHistory(weekStart: Date, weekEnd: Date) {
    const topUsers = this.getTop(100); // Archive top 100

    const insert = db.prepare(`
      INSERT INTO leaderboard_history (
        week_start, week_end, telegram_user_id, telegram_username,
        final_points, final_rank, puzzles_completed
      )
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    for (const user of topUsers) {
      if (user.rank) {
        insert.run(
          weekStart.toISOString().split('T')[0],
          weekEnd.toISOString().split('T')[0],
          user.telegram_user_id,
          user.telegram_username,
          user.total_points,
          user.rank,
          user.puzzles_completed
        );
      }
    }
  }

  /**
   * Reset leaderboard (clear all points and ranks)
   */
  static reset() {
    // Reset points and ranks
    db.prepare('UPDATE leaderboard SET total_points = 0, puzzles_completed = 0, rank = NULL').run();

    // Reset user progress points
    UserProgressModel.resetProgress();
  }

  /**
   * Get leaderboard history
   * @param limit - Number of weeks to return
   * @returns Array of historical entries
   */
  static getHistory(limit: number = 10): LeaderboardHistoryEntry[] {
    return db.prepare(`
      SELECT * FROM leaderboard_history
      ORDER BY week_end DESC, final_rank ASC
      LIMIT ?
    `).all(limit) as LeaderboardHistoryEntry[];
  }

  /**
   * Get history for a specific week
   * @param weekStart - Start date of the week
   * @returns Array of entries for that week
   */
  static getWeekHistory(weekStart: string): LeaderboardHistoryEntry[] {
    return db.prepare(`
      SELECT * FROM leaderboard_history
      WHERE week_start = ?
      ORDER BY final_rank ASC
    `).all(weekStart) as LeaderboardHistoryEntry[];
  }

  /**
   * Get leaderboard settings
   * @returns Settings object
   */
  static getSettings() {
    return db.prepare('SELECT * FROM leaderboard_settings WHERE id = 1').get() as {
      id: number;
      last_reset: string | null;
      next_reset: string | null;
      update_interval: number;
      created_at: string;
    };
  }

  /**
   * Update leaderboard settings
   * @param settings - Settings to update
   */
  static updateSettings(settings: { last_reset?: string; next_reset?: string; update_interval?: number }) {
    const updates: string[] = [];
    const values: any[] = [];

    if (settings.last_reset) {
      updates.push('last_reset = ?');
      values.push(settings.last_reset);
    }

    if (settings.next_reset) {
      updates.push('next_reset = ?');
      values.push(settings.next_reset);
    }

    if (settings.update_interval) {
      updates.push('update_interval = ?');
      values.push(settings.update_interval);
    }

    if (updates.length > 0) {
      values.push(1); // id
      db.prepare(`UPDATE leaderboard_settings SET ${updates.join(', ')} WHERE id = ?`).run(...values);
    }
  }
}

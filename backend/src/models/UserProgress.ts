import db from '../config/database.js';
import { PointsCalculator, Difficulty } from '../services/pointsCalculator.js';

export interface UserProgressRecord {
  id: number;
  telegram_user_id: string;
  puzzle_id: number;
  completed: boolean;
  time_spent: number;
  points: number;
  difficulty: Difficulty;
  completed_at: string;
}

export interface CompletionResult {
  success: boolean;
  points: number;
  milestoneBonus: number;
  totalPoints: number;
  puzzlesCompleted: number;
}

export class UserProgressModel {
  /**
   * Record puzzle completion for a user
   * @param telegramUserId - Telegram user ID
   * @param puzzleId - Puzzle ID
   * @param timeSpentSeconds - Time spent in seconds
   * @param difficulty - Puzzle difficulty
   * @returns Completion result with points earned
   */
  static recordCompletion(
    telegramUserId: string,
    puzzleId: number,
    timeSpentSeconds: number,
    difficulty: Difficulty
  ): CompletionResult {
    try {
      // Check if already completed
      const existing = db.prepare(
        'SELECT * FROM user_progress WHERE telegram_user_id = ? AND puzzle_id = ?'
      ).get(telegramUserId, puzzleId) as UserProgressRecord | undefined;

      if (existing && existing.completed) {
        // Already completed, return existing points
        return {
          success: false,
          points: existing.points,
          milestoneBonus: 0,
          totalPoints: existing.points,
          puzzlesCompleted: this.getPuzzlesCompletedCount(telegramUserId)
        };
      }

      // Get previous puzzle count for milestone calculation
      const previousCount = this.getPuzzlesCompletedCount(telegramUserId);

      // Calculate points
      const pointsResult = PointsCalculator.calculateTotalPoints(
        difficulty,
        timeSpentSeconds,
        previousCount
      );

      // Record or update completion
      if (existing) {
        // Update existing record
        db.prepare(`
          UPDATE user_progress
          SET completed = true,
              time_spent = ?,
              points = ?,
              difficulty = ?,
              completed_at = ?
          WHERE telegram_user_id = ? AND puzzle_id = ?
        `).run(
          timeSpentSeconds,
          pointsResult.total,
          difficulty,
          new Date().toISOString(),
          telegramUserId,
          puzzleId
        );
      } else {
        // Insert new record
        db.prepare(`
          INSERT INTO user_progress (
            telegram_user_id, puzzle_id, completed, time_spent,
            points, difficulty, completed_at
          )
          VALUES (?, ?, true, ?, ?, ?, ?)
        `).run(
          telegramUserId,
          puzzleId,
          timeSpentSeconds,
          pointsResult.total,
          difficulty,
          new Date().toISOString()
        );
      }

      return {
        success: true,
        points: pointsResult.puzzlePoints,
        milestoneBonus: pointsResult.milestoneBonus,
        totalPoints: pointsResult.total,
        puzzlesCompleted: previousCount + 1
      };
    } catch (error) {
      console.error('Error recording completion:', error);
      throw error;
    }
  }

  /**
   * Get number of puzzles completed by user
   * @param telegramUserId - Telegram user ID
   * @returns Number of completed puzzles
   */
  static getPuzzlesCompletedCount(telegramUserId: string): number {
    const result = db.prepare(
      'SELECT COUNT(*) as count FROM user_progress WHERE telegram_user_id = ? AND completed = true'
    ).get(telegramUserId) as { count: number };

    return result.count;
  }

  /**
   * Get total points earned by user
   * @param telegramUserId - Telegram user ID
   * @returns Total points
   */
  static getTotalPoints(telegramUserId: string): number {
    const result = db.prepare(
      'SELECT COALESCE(SUM(points), 0) as total FROM user_progress WHERE telegram_user_id = ? AND completed = true'
    ).get(telegramUserId) as { total: number };

    return result.total;
  }

  /**
   * Get user's completion history
   * @param telegramUserId - Telegram user ID
   * @param limit - Maximum number of records to return
   * @returns Array of completion records
   */
  static getCompletionHistory(telegramUserId: string, limit: number = 50): UserProgressRecord[] {
    return db.prepare(`
      SELECT * FROM user_progress
      WHERE telegram_user_id = ? AND completed = true
      ORDER BY completed_at DESC
      LIMIT ?
    `).all(telegramUserId, limit) as UserProgressRecord[];
  }

  /**
   * Get user statistics
   * @param telegramUserId - Telegram user ID
   * @returns User statistics object
   */
  static getUserStats(telegramUserId: string) {
    const stats = db.prepare(`
      SELECT
        COUNT(*) as total_completed,
        COALESCE(SUM(points), 0) as total_points,
        COALESCE(AVG(time_spent), 0) as avg_time,
        MIN(time_spent) as best_time,
        MAX(points) as max_points
      FROM user_progress
      WHERE telegram_user_id = ? AND completed = true
    `).get(telegramUserId) as {
      total_completed: number;
      total_points: number;
      avg_time: number;
      best_time: number;
      max_points: number;
    };

    // Get stats by difficulty
    const byDifficulty = db.prepare(`
      SELECT
        difficulty,
        COUNT(*) as completed,
        COALESCE(SUM(points), 0) as points,
        COALESCE(AVG(time_spent), 0) as avg_time
      FROM user_progress
      WHERE telegram_user_id = ? AND completed = true
      GROUP BY difficulty
    `).all(telegramUserId) as Array<{
      difficulty: string;
      completed: number;
      points: number;
      avg_time: number;
    }>;

    return {
      totalCompleted: stats.total_completed,
      totalPoints: stats.total_points,
      averageTime: Math.floor(stats.avg_time),
      bestTime: stats.best_time,
      maxPoints: stats.max_points,
      byDifficulty: {
        easy: byDifficulty.find(d => d.difficulty === 'easy') || { completed: 0, points: 0, avg_time: 0 },
        medium: byDifficulty.find(d => d.difficulty === 'medium') || { completed: 0, points: 0, avg_time: 0 },
        hard: byDifficulty.find(d => d.difficulty === 'hard') || { completed: 0, points: 0, avg_time: 0 }
      }
    };
  }

  /**
   * Check if user has completed a specific puzzle
   * @param telegramUserId - Telegram user ID
   * @param puzzleId - Puzzle ID
   * @returns True if completed
   */
  static hasCompleted(telegramUserId: string, puzzleId: number): boolean {
    const result = db.prepare(
      'SELECT completed FROM user_progress WHERE telegram_user_id = ? AND puzzle_id = ?'
    ).get(telegramUserId, puzzleId) as { completed: boolean } | undefined;

    return result?.completed || false;
  }

  /**
   * Reset user's progress (used for weekly reset)
   * @param telegramUserId - Telegram user ID (optional, if not provided resets all users)
   */
  static resetProgress(telegramUserId?: string) {
    if (telegramUserId) {
      db.prepare('UPDATE user_progress SET points = 0 WHERE telegram_user_id = ?').run(telegramUserId);
    } else {
      db.prepare('UPDATE user_progress SET points = 0').run();
    }
  }
}

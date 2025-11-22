import { Request, Response } from 'express';
import { SchedulerService } from '../services/schedulerService.js';
import { LeaderboardService } from '../services/leaderboardService.js';

/**
 * Get scheduler status
 * GET /api/admin/scheduler/status
 */
export async function getSchedulerStatus(_req: Request, res: Response) {
  try {
    const status = SchedulerService.getStatus();

    res.json({
      success: true,
      data: status
    });
  } catch (error) {
    console.error('Error getting scheduler status:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get scheduler status'
    });
  }
}

/**
 * Manually trigger leaderboard update
 * POST /api/admin/scheduler/update-leaderboard
 */
export async function triggerLeaderboardUpdate(_req: Request, res: Response) {
  try {
    console.log('🔧 Manual leaderboard update triggered via API');
    SchedulerService.manualUpdate();

    res.json({
      success: true,
      message: 'Leaderboard update triggered successfully'
    });
  } catch (error) {
    console.error('Error triggering leaderboard update:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to trigger leaderboard update'
    });
  }
}

/**
 * Manually trigger weekly reset
 * POST /api/admin/scheduler/reset-leaderboard
 */
export async function triggerWeeklyReset(_req: Request, res: Response) {
  try {
    console.log('🔧 Manual weekly reset triggered via API');
    SchedulerService.manualReset();

    res.json({
      success: true,
      message: 'Weekly reset triggered successfully'
    });
  } catch (error) {
    console.error('Error triggering weekly reset:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to trigger weekly reset'
    });
  }
}

/**
 * Get reset information
 * GET /api/admin/scheduler/reset-info
 */
export async function getResetInfo(_req: Request, res: Response) {
  try {
    const resetInfo = LeaderboardService.getTimeUntilReset();

    res.json({
      success: true,
      data: resetInfo
    });
  } catch (error) {
    console.error('Error getting reset info:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get reset info'
    });
  }
}

/**
 * Get leaderboard statistics
 * GET /api/admin/stats
 */
export async function getLeaderboardStats(_req: Request, res: Response) {
  try {
    const db = (await import('../config/database.js')).default;

    const totalUsers = db.prepare(
      'SELECT COUNT(DISTINCT telegram_user_id) as count FROM user_progress WHERE completed = true'
    ).get() as { count: number };

    const totalPuzzlesCompleted = db.prepare(
      'SELECT COUNT(*) as count FROM user_progress WHERE completed = true'
    ).get() as { count: number };

    const totalPointsAwarded = db.prepare(
      'SELECT COALESCE(SUM(points), 0) as total FROM user_progress WHERE completed = true'
    ).get() as { total: number };

    const leaderboardSize = db.prepare(
      'SELECT COUNT(*) as count FROM leaderboard WHERE total_points > 0'
    ).get() as { count: number };

    const topPlayer = db.prepare(
      'SELECT telegram_username, total_points, puzzles_completed FROM leaderboard WHERE rank = 1'
    ).get() as { telegram_username: string | null; total_points: number; puzzles_completed: number } | undefined;

    res.json({
      success: true,
      data: {
        totalUsers: totalUsers.count,
        totalPuzzlesCompleted: totalPuzzlesCompleted.count,
        totalPointsAwarded: totalPointsAwarded.total,
        leaderboardSize: leaderboardSize.count,
        topPlayer: topPlayer || null
      }
    });
  } catch (error) {
    console.error('Error getting leaderboard stats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get leaderboard stats'
    });
  }
}

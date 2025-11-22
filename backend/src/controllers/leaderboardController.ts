import { Request, Response } from 'express';
import { LeaderboardService } from '../services/leaderboardService.js';
import { UserProgressModel } from '../models/UserProgress.js';

/**
 * Get current leaderboard
 * GET /api/leaderboard
 * Query params: limit (default 100), offset (default 0)
 */
export async function getLeaderboard(req: Request, res: Response) {
  try {
    const limit = Math.min(parseInt(req.query.limit as string) || 100, 500);
    const offset = parseInt(req.query.offset as string) || 0;

    const leaderboard = LeaderboardService.getLeaderboard(limit, offset);
    const resetInfo = LeaderboardService.getTimeUntilReset();

    res.json({
      success: true,
      data: {
        leaderboard,
        resetInfo,
        pagination: {
          limit,
          offset,
          total: leaderboard.length
        }
      }
    });
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch leaderboard'
    });
  }
}

/**
 * Get top N users
 * GET /api/leaderboard/top/:limit
 */
export async function getTopUsers(req: Request, res: Response) {
  try {
    const limit = Math.min(parseInt(req.params.limit) || 10, 100);
    const leaderboard = LeaderboardService.getLeaderboard(limit);

    res.json({
      success: true,
      data: leaderboard
    });
  } catch (error) {
    console.error('Error fetching top users:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch top users'
    });
  }
}

/**
 * Get specific user's rank and stats
 * GET /api/leaderboard/user/:telegramUserId
 */
export async function getUserRank(req: Request, res: Response) {
  try {
    const { telegramUserId } = req.params;

    const position = LeaderboardService.getUserPosition(telegramUserId);

    res.json({
      success: true,
      data: position
    });
  } catch (error) {
    console.error('Error fetching user rank:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch user rank'
    });
  }
}

/**
 * Get user statistics
 * GET /api/leaderboard/user/:telegramUserId/stats
 */
export async function getUserStats(req: Request, res: Response) {
  try {
    const { telegramUserId } = req.params;

    const stats = LeaderboardService.getUserStats(telegramUserId);

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Error fetching user stats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch user stats'
    });
  }
}

/**
 * Get leaderboard history
 * GET /api/leaderboard/history
 * Query params: weeks (default 4)
 */
export async function getLeaderboardHistory(req: Request, res: Response) {
  try {
    const weeks = Math.min(parseInt(req.query.weeks as string) || 4, 12);

    const history = LeaderboardService.getWeeklyHistory(weeks);

    res.json({
      success: true,
      data: history
    });
  } catch (error) {
    console.error('Error fetching leaderboard history:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch leaderboard history'
    });
  }
}

/**
 * Get user's completion history
 * GET /api/progress/user/:telegramUserId
 * Query params: limit (default 50)
 */
export async function getUserProgress(req: Request, res: Response) {
  try {
    const { telegramUserId } = req.params;
    const limit = Math.min(parseInt(req.query.limit as string) || 50, 200);

    const history = UserProgressModel.getCompletionHistory(telegramUserId, limit);

    res.json({
      success: true,
      data: history
    });
  } catch (error) {
    console.error('Error fetching user progress:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch user progress'
    });
  }
}

/**
 * Record puzzle completion
 * POST /api/progress/complete
 * Body: { telegramUserId, puzzleId, timeSpentSeconds, difficulty, userInfo }
 */
export async function recordCompletion(req: Request, res: Response) {
  try {
    const { telegramUserId, puzzleId, timeSpentSeconds, difficulty, userInfo } = req.body;

    // Validate required fields
    if (!telegramUserId || !puzzleId || timeSpentSeconds === undefined || !difficulty) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: telegramUserId, puzzleId, timeSpentSeconds, difficulty'
      });
    }

    // Validate difficulty
    if (!['easy', 'medium', 'hard'].includes(difficulty)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid difficulty. Must be easy, medium, or hard'
      });
    }

    const result = LeaderboardService.recordCompletion(
      telegramUserId,
      puzzleId,
      timeSpentSeconds,
      difficulty,
      userInfo
    );

    return res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Error recording completion:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to record completion'
    });
  }
}

/**
 * Get reset information
 * GET /api/leaderboard/reset-info
 */
export async function getResetInfo(_req: Request, res: Response) {
  try {
    const resetInfo = LeaderboardService.getTimeUntilReset();

    return res.json({
      success: true,
      data: resetInfo
    });
  } catch (error) {
    console.error('Error fetching reset info:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch reset info'
    });
  }
}

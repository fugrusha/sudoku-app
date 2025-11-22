import express from 'express';
import {
  getLeaderboard,
  getTopUsers,
  getUserRank,
  getUserStats,
  getLeaderboardHistory,
  getUserProgress,
  recordCompletion,
  getResetInfo
} from '../controllers/leaderboardController.js';

const router = express.Router();

// Leaderboard endpoints
router.get('/leaderboard', getLeaderboard);
router.get('/leaderboard/top/:limit', getTopUsers);
router.get('/leaderboard/user/:telegramUserId', getUserRank);
router.get('/leaderboard/user/:telegramUserId/stats', getUserStats);
router.get('/leaderboard/history', getLeaderboardHistory);
router.get('/leaderboard/reset-info', getResetInfo);

// User progress endpoints
router.get('/progress/user/:telegramUserId', getUserProgress);
router.post('/progress/complete', recordCompletion);

export default router;

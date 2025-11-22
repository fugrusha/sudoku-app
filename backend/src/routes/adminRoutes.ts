import express from 'express';
import {
  getSchedulerStatus,
  triggerLeaderboardUpdate,
  triggerWeeklyReset,
  getResetInfo,
  getLeaderboardStats
} from '../controllers/adminController.js';

const router = express.Router();

// Scheduler management endpoints
router.get('/scheduler/status', getSchedulerStatus);
router.post('/scheduler/update-leaderboard', triggerLeaderboardUpdate);
router.post('/scheduler/reset-leaderboard', triggerWeeklyReset);
router.get('/scheduler/reset-info', getResetInfo);

// Statistics endpoints
router.get('/stats', getLeaderboardStats);

export default router;

import * as cron from 'node-cron';
import { LeaderboardService } from './leaderboardService.js';

/**
 * Scheduler Service
 * Manages cron jobs for leaderboard updates and resets
 */
export class SchedulerService {
  private static updateTask: cron.ScheduledTask | null = null;
  private static resetTask: cron.ScheduledTask | null = null;

  /**
   * Start all scheduled tasks
   */
  static start() {
    console.log('🚀 Starting scheduler service...');

    // Job 1: Update leaderboard every 5 minutes
    this.startLeaderboardUpdate();

    // Job 2: Reset leaderboard every Monday at 12:00 AM
    this.startWeeklyReset();

    console.log('✅ Scheduler service started successfully\n');
  }

  /**
   * Stop all scheduled tasks
   */
  static stop() {
    console.log('🛑 Stopping scheduler service...');

    if (this.updateTask) {
      this.updateTask.stop();
      console.log('  ⏸️  Stopped leaderboard update task');
    }

    if (this.resetTask) {
      this.resetTask.stop();
      console.log('  ⏸️  Stopped weekly reset task');
    }

    console.log('✅ Scheduler service stopped\n');
  }

  /**
   * Start leaderboard update task (every 5 minutes)
   */
  private static startLeaderboardUpdate() {
    // Run every 5 minutes: '*/5 * * * *'
    this.updateTask = cron.schedule('*/5 * * * *', () => {
      try {
        console.log('⏰ [Cron] Running scheduled leaderboard update...');
        LeaderboardService.updateLeaderboard();
      } catch (error) {
        console.error('❌ [Cron] Error in leaderboard update:', error);
      }
    });

    console.log('  📅 Scheduled: Leaderboard update every 5 minutes');
  }

  /**
   * Start weekly reset task (every Monday at 12:00 AM)
   */
  private static startWeeklyReset() {
    // Run every Monday at 00:00 (midnight): '0 0 * * 1'
    this.resetTask = cron.schedule('0 0 * * 1', () => {
      try {
        console.log('⏰ [Cron] Running weekly leaderboard reset...');
        LeaderboardService.archiveAndReset();
      } catch (error) {
        console.error('❌ [Cron] Error in weekly reset:', error);
      }
    });

    console.log('  📅 Scheduled: Weekly reset every Monday at 12:00 AM');
  }

  /**
   * Manually trigger leaderboard update (for testing)
   */
  static manualUpdate() {
    console.log('🔧 Manual leaderboard update triggered');
    LeaderboardService.updateLeaderboard();
  }

  /**
   * Manually trigger weekly reset (for testing)
   */
  static manualReset() {
    console.log('🔧 Manual weekly reset triggered');
    LeaderboardService.archiveAndReset();
  }

  /**
   * Get scheduler status
   */
  static getStatus() {
    return {
      updateTaskRunning: this.updateTask !== null,
      resetTaskRunning: this.resetTask !== null,
      updateSchedule: 'Every 5 minutes',
      resetSchedule: 'Every Monday at 12:00 AM'
    };
  }
}

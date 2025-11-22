/**
 * Points calculation service
 * Calculates points based on difficulty, time spent, and completion milestones
 */

export type Difficulty = 'easy' | 'medium' | 'hard';

interface PointsConfig {
  easy: {
    base: number;
    timeBonus: number;
    threshold: number;
  };
  medium: {
    base: number;
    timeBonus: number;
    threshold: number;
  };
  hard: {
    base: number;
    timeBonus: number;
    threshold: number;
  };
  completionBonus: {
    milestone_5: number;
    milestone_10: number;
    milestone_25: number;
    milestone_50: number;
  };
}

// Points configuration
export const POINTS_CONFIG: PointsConfig = {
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
    milestone_5: 25,
    milestone_10: 50,
    milestone_25: 100,
    milestone_50: 250
  }
};

export class PointsCalculator {
  /**
   * Calculate points for completing a puzzle
   * @param difficulty - Puzzle difficulty
   * @param timeSpentSeconds - Time spent in seconds
   * @returns Points earned
   */
  static calculatePuzzlePoints(difficulty: Difficulty, timeSpentSeconds: number): number {
    const config = POINTS_CONFIG[difficulty];
    const timeSpentMinutes = Math.floor(timeSpentSeconds / 60);

    // Base points for difficulty
    let points = config.base;

    // Time bonus: earn bonus points if solved faster than threshold
    if (timeSpentMinutes < config.threshold) {
      const minutesSaved = config.threshold - timeSpentMinutes;
      const timeBonus = minutesSaved * config.timeBonus;
      points += timeBonus;
    }

    // Ensure minimum points (no negative points)
    return Math.max(points, config.base);
  }

  /**
   * Calculate bonus points for reaching completion milestones
   * @param previousCount - Number of puzzles completed before this one
   * @param newCount - Number of puzzles completed after this one
   * @returns Bonus points earned for milestone
   */
  static calculateMilestoneBonus(previousCount: number, newCount: number): number {
    const milestones = [
      { count: 5, bonus: POINTS_CONFIG.completionBonus.milestone_5 },
      { count: 10, bonus: POINTS_CONFIG.completionBonus.milestone_10 },
      { count: 25, bonus: POINTS_CONFIG.completionBonus.milestone_25 },
      { count: 50, bonus: POINTS_CONFIG.completionBonus.milestone_50 }
    ];

    let bonusPoints = 0;

    for (const milestone of milestones) {
      // Check if user just crossed this milestone
      if (previousCount < milestone.count && newCount >= milestone.count) {
        bonusPoints += milestone.bonus;
      }
    }

    return bonusPoints;
  }

  /**
   * Calculate total points including puzzle points and milestone bonus
   * @param difficulty - Puzzle difficulty
   * @param timeSpentSeconds - Time spent in seconds
   * @param previousPuzzleCount - Number of puzzles completed before this one
   * @returns Object with puzzle points, milestone bonus, and total
   */
  static calculateTotalPoints(
    difficulty: Difficulty,
    timeSpentSeconds: number,
    previousPuzzleCount: number
  ): {
    puzzlePoints: number;
    milestoneBonus: number;
    total: number;
  } {
    const puzzlePoints = this.calculatePuzzlePoints(difficulty, timeSpentSeconds);
    const milestoneBonus = this.calculateMilestoneBonus(previousPuzzleCount, previousPuzzleCount + 1);
    const total = puzzlePoints + milestoneBonus;

    return {
      puzzlePoints,
      milestoneBonus,
      total
    };
  }

  /**
   * Get time threshold for a difficulty level
   * @param difficulty - Puzzle difficulty
   * @returns Time threshold in seconds
   */
  static getTimeThreshold(difficulty: Difficulty): number {
    return POINTS_CONFIG[difficulty].threshold * 60; // Convert to seconds
  }

  /**
   * Format points calculation details for display
   * @param difficulty - Puzzle difficulty
   * @param timeSpentSeconds - Time spent in seconds
   * @param previousPuzzleCount - Number of puzzles completed before this one
   * @returns Formatted breakdown string
   */
  static getPointsBreakdown(
    difficulty: Difficulty,
    timeSpentSeconds: number,
    previousPuzzleCount: number
  ): string {
    const result = this.calculateTotalPoints(difficulty, timeSpentSeconds, previousPuzzleCount);
    const config = POINTS_CONFIG[difficulty];
    const timeSpentMinutes = Math.floor(timeSpentSeconds / 60);

    let breakdown = `Base points (${difficulty}): ${config.base}\n`;

    if (timeSpentMinutes < config.threshold) {
      const minutesSaved = config.threshold - timeSpentMinutes;
      const timeBonus = result.puzzlePoints - config.base;
      breakdown += `Time bonus (${minutesSaved} min under threshold): +${timeBonus}\n`;
    }

    breakdown += `Puzzle points: ${result.puzzlePoints}\n`;

    if (result.milestoneBonus > 0) {
      breakdown += `Milestone bonus: +${result.milestoneBonus}\n`;
    }

    breakdown += `Total points: ${result.total}`;

    return breakdown;
  }
}

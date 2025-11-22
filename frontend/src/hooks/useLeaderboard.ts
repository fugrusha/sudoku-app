import { useState, useEffect, useCallback } from 'react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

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

export interface UserPosition {
  found: boolean;
  rank: number | null;
  totalPoints: number;
  puzzlesCompleted: number;
  username: string | null;
  totalUsers: number;
}

export interface ResetInfo {
  nextReset: string;
  lastReset: string | null;
  msUntilReset: number;
  daysUntilReset: number;
  hoursUntilReset: number;
  minutesUntilReset: number;
}

export interface LeaderboardData {
  leaderboard: LeaderboardEntry[];
  resetInfo: ResetInfo;
  pagination: {
    limit: number;
    offset: number;
    total: number;
  };
}

export function useLeaderboard(autoRefresh = true, refreshInterval = 30000) {
  const [data, setData] = useState<LeaderboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchLeaderboard = useCallback(async (limit = 100, offset = 0) => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(
        `${API_BASE_URL}/leaderboard?limit=${limit}&offset=${offset}`
      );

      if (!response.ok) {
        throw new Error('Failed to fetch leaderboard');
      }

      const result = await response.json();

      if (result.success) {
        setData(result.data);
      } else {
        throw new Error(result.error || 'Failed to fetch leaderboard');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      console.error('Error fetching leaderboard:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchUserPosition = useCallback(async (telegramUserId: string): Promise<UserPosition | null> => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/leaderboard/user/${telegramUserId}`
      );

      if (!response.ok) {
        throw new Error('Failed to fetch user position');
      }

      const result = await response.json();

      if (result.success) {
        return result.data;
      } else {
        throw new Error(result.error || 'Failed to fetch user position');
      }
    } catch (err) {
      console.error('Error fetching user position:', err);
      return null;
    }
  }, []);

  const fetchResetInfo = useCallback(async (): Promise<ResetInfo | null> => {
    try {
      const response = await fetch(`${API_BASE_URL}/leaderboard/reset-info`);

      if (!response.ok) {
        throw new Error('Failed to fetch reset info');
      }

      const result = await response.json();

      if (result.success) {
        return result.data;
      } else {
        throw new Error(result.error || 'Failed to fetch reset info');
      }
    } catch (err) {
      console.error('Error fetching reset info:', err);
      return null;
    }
  }, []);

  const refresh = useCallback(() => {
    fetchLeaderboard();
  }, [fetchLeaderboard]);

  // Initial fetch
  useEffect(() => {
    fetchLeaderboard();
  }, [fetchLeaderboard]);

  // Auto-refresh
  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      fetchLeaderboard();
    }, refreshInterval);

    return () => clearInterval(interval);
  }, [autoRefresh, refreshInterval, fetchLeaderboard]);

  return {
    data,
    loading,
    error,
    refresh,
    fetchUserPosition,
    fetchResetInfo,
  };
}

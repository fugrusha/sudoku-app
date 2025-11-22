import { useEffect, useState } from 'react';
import { UserPosition } from '../hooks/useLeaderboard';

interface UserRankCardProps {
  telegramUserId: string;
  fetchUserPosition: (userId: string) => Promise<UserPosition | null>;
}

export default function UserRankCard({ telegramUserId, fetchUserPosition }: UserRankCardProps) {
  const [userPosition, setUserPosition] = useState<UserPosition | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadUserPosition = async () => {
      setLoading(true);
      const position = await fetchUserPosition(telegramUserId);
      setUserPosition(position);
      setLoading(false);
    };

    if (telegramUserId) {
      loadUserPosition();
    }
  }, [telegramUserId, fetchUserPosition]);

  if (loading) {
    return (
      <div className="user-rank-card loading">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  if (!userPosition || !userPosition.found) {
    return (
      <div className="user-rank-card no-rank">
        <div className="card-content">
          <p className="no-rank-text">Complete puzzles to join the leaderboard!</p>
        </div>
      </div>
    );
  }

  const displayRank = userPosition.rank || '—';

  return (
    <div className="user-rank-card">
      <div className="card-content">
        <div className="rank-section">
          <span className="rank-label">YOUR RANK</span>
          <span className="rank-value">#{displayRank}</span>
          {userPosition.totalUsers > 0 && (
            <span className="rank-total">of {userPosition.totalUsers}</span>
          )}
        </div>
        <div className="stats-section">
          <div className="stat-item">
            <span className="stat-value">{userPosition.totalPoints}</span>
            <span className="stat-label">Points</span>
          </div>
          <div className="stat-divider"></div>
          <div className="stat-item">
            <span className="stat-value">{userPosition.puzzlesCompleted}</span>
            <span className="stat-label">Puzzles</span>
          </div>
        </div>
      </div>
    </div>
  );
}

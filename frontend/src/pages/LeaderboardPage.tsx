import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTelegram } from '../hooks/useTelegram';
import { useLeaderboard } from '../hooks/useLeaderboard';
import LeaderboardHeader from '../components/LeaderboardHeader';
import UserRankCard from '../components/UserRankCard';
import LeaderboardTable from '../components/LeaderboardTable';
import '../styles/Leaderboard.css';

export default function LeaderboardPage() {
  const navigate = useNavigate();
  const { tg, user } = useTelegram();
  const { data, loading, error, refresh, fetchUserPosition } = useLeaderboard(true, 30000);

  useEffect(() => {
    // Show back button
    if (tg?.BackButton) {
      tg.BackButton.show();
      tg.BackButton.onClick(() => navigate('/'));
    }

    return () => {
      if (tg?.BackButton) {
        tg.BackButton.hide();
      }
    };
  }, [tg, navigate]);

  const handleRefresh = () => {
    refresh();
  };

  if (loading && !data) {
    return (
      <div className="leaderboard-page">
        <div className="loading-container">
          <div className="loading-spinner large"></div>
          <p>Loading leaderboard...</p>
        </div>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="leaderboard-page">
        <div className="error-container">
          <p className="error-icon">⚠️</p>
          <p className="error-message">{error}</p>
          <button className="retry-button" onClick={handleRefresh}>
            Retry
          </button>
        </div>
      </div>
    );
  }

  const telegramUserId = user?.id?.toString() || '';

  return (
    <div className="leaderboard-page">
      <LeaderboardHeader resetInfo={data?.resetInfo || null} />

      {telegramUserId && (
        <UserRankCard
          telegramUserId={telegramUserId}
          fetchUserPosition={fetchUserPosition}
        />
      )}

      <div className="leaderboard-content">
        <div className="content-header">
          <h2 className="content-title">Top Players</h2>
          <button className="refresh-button" onClick={handleRefresh} disabled={loading}>
            {loading ? '↻' : '🔄'}
          </button>
        </div>

        <LeaderboardTable
          entries={data?.leaderboard || []}
          currentUserId={telegramUserId}
        />
      </div>

      <div className="leaderboard-actions">
        <button className="back-to-puzzles-button" onClick={() => navigate('/')}>
          ← Back to Puzzles
        </button>
      </div>

      {!telegramUserId && (
        <div className="no-user-notice">
          <p>Open in Telegram to see your rank</p>
        </div>
      )}
    </div>
  );
}

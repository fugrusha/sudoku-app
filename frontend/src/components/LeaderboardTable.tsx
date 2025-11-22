import { LeaderboardEntry } from '../hooks/useLeaderboard';

interface LeaderboardTableProps {
  entries: LeaderboardEntry[];
  currentUserId?: string;
}

function getMedalEmoji(rank: number | null): string {
  if (!rank) return '';
  switch (rank) {
    case 1:
      return '🥇';
    case 2:
      return '🥈';
    case 3:
      return '🥉';
    default:
      return '';
  }
}

function getDisplayName(entry: LeaderboardEntry): string {
  if (entry.telegram_username) {
    return `@${entry.telegram_username}`;
  }

  const firstName = entry.telegram_first_name || '';
  const lastName = entry.telegram_last_name || '';
  const fullName = `${firstName} ${lastName}`.trim();

  if (fullName) {
    return fullName;
  }

  return `User ${entry.telegram_user_id.slice(0, 8)}`;
}

export default function LeaderboardTable({ entries, currentUserId }: LeaderboardTableProps) {
  if (entries.length === 0) {
    return (
      <div className="leaderboard-table empty">
        <div className="empty-state">
          <p className="empty-icon">🏆</p>
          <p className="empty-text">No entries yet</p>
          <p className="empty-subtext">Be the first to complete a puzzle!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="leaderboard-table">
      <div className="table-header">
        <div className="header-rank">Rank</div>
        <div className="header-user">Player</div>
        <div className="header-puzzles">Puzzles</div>
        <div className="header-points">Points</div>
      </div>
      <div className="table-body">
        {entries.map((entry) => {
          const isCurrentUser = currentUserId === entry.telegram_user_id;
          const medal = getMedalEmoji(entry.rank);
          const displayName = getDisplayName(entry);

          return (
            <div
              key={entry.id}
              className={`table-row ${isCurrentUser ? 'current-user' : ''} ${
                entry.rank && entry.rank <= 3 ? 'top-three' : ''
              }`}
            >
              <div className="row-rank">
                {medal && <span className="medal">{medal}</span>}
                <span className="rank-number">#{entry.rank || '—'}</span>
              </div>
              <div className="row-user">
                <span className="user-name">{displayName}</span>
                {isCurrentUser && <span className="you-badge">YOU</span>}
              </div>
              <div className="row-puzzles">{entry.puzzles_completed}</div>
              <div className="row-points">{entry.total_points.toLocaleString()}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

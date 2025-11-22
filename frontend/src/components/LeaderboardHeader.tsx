import { useEffect, useState } from 'react';
import { ResetInfo } from '../hooks/useLeaderboard';

interface LeaderboardHeaderProps {
  resetInfo: ResetInfo | null;
}

export default function LeaderboardHeader({ resetInfo }: LeaderboardHeaderProps) {
  const [timeLeft, setTimeLeft] = useState<string>('');

  useEffect(() => {
    if (!resetInfo) return;

    const updateCountdown = () => {
      const now = new Date().getTime();
      const resetTime = new Date(resetInfo.nextReset).getTime();
      const distance = resetTime - now;

      if (distance < 0) {
        setTimeLeft('Resetting soon...');
        return;
      }

      const days = Math.floor(distance / (1000 * 60 * 60 * 24));
      const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);

      let timeString = '';
      if (days > 0) {
        timeString = `${days}d ${hours}h ${minutes}m`;
      } else if (hours > 0) {
        timeString = `${hours}h ${minutes}m ${seconds}s`;
      } else {
        timeString = `${minutes}m ${seconds}s`;
      }

      setTimeLeft(timeString);
    };

    // Update immediately
    updateCountdown();

    // Update every second
    const interval = setInterval(updateCountdown, 1000);

    return () => clearInterval(interval);
  }, [resetInfo]);

  return (
    <div className="leaderboard-header">
      <div className="header-content">
        <h1 className="header-title">🏆 Weekly Leaderboard</h1>
        {resetInfo && (
          <div className="reset-timer">
            <span className="timer-label">Resets in:</span>
            <span className="timer-value">{timeLeft}</span>
          </div>
        )}
      </div>
    </div>
  );
}

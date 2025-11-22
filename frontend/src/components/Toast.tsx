import { useEffect } from 'react';
import '../styles/Toast.css';

export interface ToastProps {
  title: string;
  message: string;
  points?: number;
  milestoneBonus?: number;
  rankChange?: {
    oldRank: number | null;
    newRank: number | null;
  };
  type?: 'success' | 'info' | 'warning' | 'error';
  duration?: number;
  onClose: () => void;
}

export default function Toast({
  title,
  message,
  points,
  milestoneBonus,
  rankChange,
  type = 'success',
  duration = 4000,
  onClose
}: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose]);

  const getIcon = () => {
    switch (type) {
      case 'success':
        return '✅';
      case 'info':
        return 'ℹ️';
      case 'warning':
        return '⚠️';
      case 'error':
        return '❌';
      default:
        return '✅';
    }
  };

  const showRankChange = rankChange && rankChange.oldRank && rankChange.newRank;
  const rankImproved = showRankChange && rankChange.newRank! < rankChange.oldRank!;

  return (
    <div className={`toast toast-${type}`}>
      <div className="toast-content">
        <div className="toast-header">
          <span className="toast-icon">{getIcon()}</span>
          <h3 className="toast-title">{title}</h3>
        </div>

        <p className="toast-message">{message}</p>

        {/* Points Display */}
        {points !== undefined && (
          <div className="toast-points">
            <span className="points-label">Points Earned:</span>
            <span className="points-value">+{points}</span>
          </div>
        )}

        {/* Milestone Bonus */}
        {milestoneBonus !== undefined && milestoneBonus > 0 && (
          <div className="toast-milestone">
            <span className="milestone-icon">🎉</span>
            <span className="milestone-text">Milestone Bonus: +{milestoneBonus}</span>
          </div>
        )}

        {/* Rank Change */}
        {showRankChange && (
          <div className={`toast-rank ${rankImproved ? 'rank-improved' : ''}`}>
            <span className="rank-label">Rank:</span>
            <span className="rank-change">
              #{rankChange.oldRank}
              <span className="rank-arrow">{rankImproved ? '↑' : '↓'}</span>
              #{rankChange.newRank}
            </span>
          </div>
        )}

        {/* Progress Bar */}
        <div className="toast-progress">
          <div
            className="toast-progress-bar"
            style={{
              animation: `toast-progress ${duration}ms linear forwards`
            }}
          />
        </div>
      </div>

      {/* Close Button */}
      <button className="toast-close" onClick={onClose} aria-label="Close">
        ×
      </button>
    </div>
  );
}

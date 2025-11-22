import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTelegram } from '../hooks/useTelegram';
import { getFallbackUser, setFallbackUser, clearFallbackUser } from '../utils/telegramFallback';
import '../styles/TelegramTest.css';

/**
 * Telegram Integration Test Page
 * For Phase 5: Testing and debugging Telegram integration
 */
export default function TelegramTestPage() {
  const navigate = useNavigate();
  const telegram = useTelegram();
  const [fallbackUser, setFallbackUserState] = useState(getFallbackUser());
  const [showRawData, setShowRawData] = useState(false);

  useEffect(() => {
    // Show back button
    if (telegram.tg?.BackButton) {
      telegram.tg.BackButton.show();
      telegram.tg.BackButton.onClick(() => navigate('/'));
    }

    return () => {
      if (telegram.tg?.BackButton) {
        telegram.tg.BackButton.hide();
      }
    };
  }, [telegram.tg, navigate]);

  const handleTestHaptic = (type: 'light' | 'medium' | 'heavy') => {
    telegram.hapticFeedback(type);
  };

  const handleTestNotification = (type: 'error' | 'success' | 'warning') => {
    telegram.hapticNotification(type);
  };

  const handleUpdateFallback = () => {
    const newUsername = prompt('Enter username:', fallbackUser.username || '');
    if (newUsername) {
      setFallbackUser({ username: newUsername });
      setFallbackUserState(getFallbackUser());
    }
  };

  const handleClearFallback = () => {
    clearFallbackUser();
    setFallbackUserState(getFallbackUser());
  };

  return (
    <div className="telegram-test-page">
      <h1 className="test-title">🔐 Telegram Integration Test</h1>

      {/* Telegram Status */}
      <section className="test-section">
        <h2 className="section-title">Status</h2>
        <div className="status-grid">
          <div className="status-item">
            <span className="status-label">Running in Telegram:</span>
            <span className={`status-value ${telegram.isInTelegram ? 'success' : 'warning'}`}>
              {telegram.isInTelegram ? '✅ Yes' : '⚠️ No (Browser Mode)'}
            </span>
          </div>
          <div className="status-item">
            <span className="status-label">Platform:</span>
            <span className="status-value">{telegram.tg?.platform || 'Unknown'}</span>
          </div>
          <div className="status-item">
            <span className="status-label">Version:</span>
            <span className="status-value">{telegram.tg?.version || 'N/A'}</span>
          </div>
          <div className="status-item">
            <span className="status-label">Color Scheme:</span>
            <span className="status-value">{telegram.tg?.colorScheme || 'N/A'}</span>
          </div>
        </div>
      </section>

      {/* User Information */}
      <section className="test-section">
        <h2 className="section-title">User Information</h2>
        {telegram.user ? (
          <div className="user-info">
            <div className="info-item">
              <span className="info-label">ID:</span>
              <code className="info-value">{telegram.user.id}</code>
            </div>
            <div className="info-item">
              <span className="info-label">Username:</span>
              <code className="info-value">{telegram.user.username || 'N/A'}</code>
            </div>
            <div className="info-item">
              <span className="info-label">First Name:</span>
              <code className="info-value">{telegram.user.first_name}</code>
            </div>
            <div className="info-item">
              <span className="info-label">Last Name:</span>
              <code className="info-value">{telegram.user.last_name || 'N/A'}</code>
            </div>
            <div className="info-item">
              <span className="info-label">Display Name:</span>
              <code className="info-value">{telegram.getUserDisplayName()}</code>
            </div>
            <div className="info-item">
              <span className="info-label">Language:</span>
              <code className="info-value">{telegram.user.language_code || 'N/A'}</code>
            </div>
            <div className="info-item">
              <span className="info-label">Premium:</span>
              <code className="info-value">{telegram.user.is_premium ? 'Yes' : 'No'}</code>
            </div>
          </div>
        ) : (
          <p className="no-user">No user data available</p>
        )}
      </section>

      {/* Fallback User (for testing) */}
      {!telegram.isInTelegram && (
        <section className="test-section fallback-section">
          <h2 className="section-title">Fallback User (Browser Mode)</h2>
          <p className="fallback-description">
            Since you're not running in Telegram, a fallback user is being used for testing.
          </p>
          <div className="user-info">
            <div className="info-item">
              <span className="info-label">ID:</span>
              <code className="info-value">{fallbackUser.id}</code>
            </div>
            <div className="info-item">
              <span className="info-label">Username:</span>
              <code className="info-value">{fallbackUser.username}</code>
            </div>
            <div className="info-item">
              <span className="info-label">Name:</span>
              <code className="info-value">{fallbackUser.first_name} {fallbackUser.last_name}</code>
            </div>
          </div>
          <div className="button-group">
            <button className="test-button" onClick={handleUpdateFallback}>
              Update Username
            </button>
            <button className="test-button secondary" onClick={handleClearFallback}>
              Reset Fallback User
            </button>
          </div>
        </section>
      )}

      {/* Haptic Feedback Tests */}
      {telegram.isInTelegram && (
        <section className="test-section">
          <h2 className="section-title">Haptic Feedback Tests</h2>
          <div className="button-group">
            <button className="test-button" onClick={() => handleTestHaptic('light')}>
              Light Impact
            </button>
            <button className="test-button" onClick={() => handleTestHaptic('medium')}>
              Medium Impact
            </button>
            <button className="test-button" onClick={() => handleTestHaptic('heavy')}>
              Heavy Impact
            </button>
          </div>
          <div className="button-group">
            <button className="test-button success" onClick={() => handleTestNotification('success')}>
              Success Notification
            </button>
            <button className="test-button warning" onClick={() => handleTestNotification('warning')}>
              Warning Notification
            </button>
            <button className="test-button error" onClick={() => handleTestNotification('error')}>
              Error Notification
            </button>
          </div>
        </section>
      )}

      {/* Theme Parameters */}
      <section className="test-section">
        <h2 className="section-title">Theme Parameters</h2>
        <div className="theme-grid">
          {Object.entries(telegram.themeParams).map(([key, value]) => (
            <div key={key} className="theme-item">
              <span className="theme-label">{key}:</span>
              <div className="theme-value">
                <code>{value || 'N/A'}</code>
                {value && (
                  <div
                    className="color-preview"
                    style={{ backgroundColor: value }}
                  />
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Raw Data */}
      <section className="test-section">
        <h2 className="section-title">
          Raw Data
          <button
            className="toggle-button"
            onClick={() => setShowRawData(!showRawData)}
          >
            {showRawData ? 'Hide' : 'Show'}
          </button>
        </h2>
        {showRawData && (
          <pre className="raw-data">
            {JSON.stringify(
              {
                user: telegram.user,
                themeParams: telegram.themeParams,
                isInTelegram: telegram.isInTelegram,
                getUserId: telegram.getUserId(),
                getUserDisplayName: telegram.getUserDisplayName(),
                getUserInfo: telegram.getUserInfo(),
              },
              null,
              2
            )}
          </pre>
        )}
      </section>

      {/* Navigation */}
      <div className="navigation">
        <button className="nav-button" onClick={() => navigate('/')}>
          ← Back to Puzzles
        </button>
        <button className="nav-button" onClick={() => navigate('/leaderboard')}>
          View Leaderboard →
        </button>
      </div>
    </div>
  );
}

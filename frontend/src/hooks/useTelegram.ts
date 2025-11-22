import { useEffect, useState } from 'react';
import type { TelegramWebApp, TelegramUser } from '../types/telegram';

/**
 * Telegram WebApp Hook
 * Provides access to Telegram WebApp API and user data
 * Implements Phase 5: Telegram Integration requirements
 */
export function useTelegram() {
  const [tg, setTg] = useState<TelegramWebApp | null>(null);
  const [user, setUser] = useState<TelegramUser | null>(null);

  useEffect(() => {
    const telegram = window.Telegram?.WebApp;

    if (telegram) {
      telegram.ready();
      telegram.expand();
      setTg(telegram);

      // Extract user data
      if (telegram.initDataUnsafe?.user) {
        setUser(telegram.initDataUnsafe.user);
      }
    }
  }, []);

  /**
   * Check if running inside Telegram
   */
  const isInTelegram = !!tg;

  /**
   * Get user ID as string (for API calls)
   */
  const getUserId = (): string | null => {
    return user?.id?.toString() || null;
  };

  /**
   * Get user display name
   */
  const getUserDisplayName = (): string => {
    if (!user) return 'Guest';

    if (user.username) return `@${user.username}`;

    const parts = [user.first_name, user.last_name].filter(Boolean);
    return parts.join(' ') || `User ${user.id}`;
  };

  /**
   * Get user info formatted for API
   */
  const getUserInfo = () => {
    if (!user) return null;

    return {
      username: user.username,
      first_name: user.first_name,
      last_name: user.last_name,
      photo_url: user.photo_url
    };
  };

  /**
   * Trigger haptic feedback
   */
  const hapticFeedback = (type: 'light' | 'medium' | 'heavy' = 'medium') => {
    if (tg?.HapticFeedback) {
      tg.HapticFeedback.impactOccurred(type);
    }
  };

  /**
   * Show notification haptic
   */
  const hapticNotification = (type: 'error' | 'success' | 'warning') => {
    if (tg?.HapticFeedback) {
      tg.HapticFeedback.notificationOccurred(type);
    }
  };

  return {
    tg,
    user,
    isInTelegram,
    getUserId,
    getUserDisplayName,
    getUserInfo,
    hapticFeedback,
    hapticNotification,
    themeParams: tg?.themeParams || {},
  };
}

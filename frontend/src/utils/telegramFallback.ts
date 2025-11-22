import type { TelegramUser } from '../types/telegram';

/**
 * Telegram Fallback Utilities
 * Provides fallback mechanisms for testing outside Telegram
 */

const STORAGE_KEY = 'telegram_fallback_user';

/**
 * Get or create a fallback user for testing
 */
export function getFallbackUser(): TelegramUser {
  // Try to get from localStorage
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      console.error('Failed to parse stored user:', e);
    }
  }

  // Create a new fallback user
  const fallbackUser: TelegramUser = {
    id: Math.floor(Math.random() * 1000000) + 1000000,
    first_name: 'Test',
    last_name: 'User',
    username: 'testuser',
    language_code: 'en'
  };

  // Store for future use
  localStorage.setItem(STORAGE_KEY, JSON.stringify(fallbackUser));

  return fallbackUser;
}

/**
 * Set a custom fallback user (for testing)
 */
export function setFallbackUser(user: Partial<TelegramUser>) {
  const currentUser = getFallbackUser();
  const updatedUser = { ...currentUser, ...user };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedUser));
}

/**
 * Clear fallback user
 */
export function clearFallbackUser() {
  localStorage.removeItem(STORAGE_KEY);
}

/**
 * Check if user is a fallback (test) user
 */
export function isFallbackUser(userId: number): boolean {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return false;

  try {
    const user = JSON.parse(stored);
    return user.id === userId;
  } catch (e) {
    return false;
  }
}

/**
 * Generate a mock Telegram user for testing
 */
export function generateMockUser(options?: {
  id?: number;
  first_name?: string;
  last_name?: string;
  username?: string;
  language_code?: string;
}): TelegramUser {
  return {
    id: options?.id || Math.floor(Math.random() * 1000000) + 1000000,
    first_name: options?.first_name || 'Mock',
    last_name: options?.last_name || 'User',
    username: options?.username || `mock_user_${Date.now()}`,
    language_code: options?.language_code || 'en',
  };
}

/**
 * Get user ID from various sources with fallback
 */
export function getUserIdWithFallback(telegramUser?: TelegramUser | null): string {
  if (telegramUser?.id) {
    return telegramUser.id.toString();
  }

  // Use fallback user
  const fallbackUser = getFallbackUser();
  return fallbackUser.id.toString();
}

/**
 * Format user info for API calls with fallback
 */
export function getUserInfoWithFallback(telegramUser?: TelegramUser | null) {
  const user = telegramUser || getFallbackUser();

  return {
    username: user.username,
    first_name: user.first_name,
    last_name: user.last_name,
    photo_url: user.photo_url
  };
}

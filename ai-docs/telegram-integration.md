# Telegram Integration Documentation
## Phase 5: Telegram Integration - Complete Implementation Guide

---

## 📋 Overview

This document describes the complete Telegram WebApp integration for the Sudoku Mini App, implementing all requirements from Phase 5.

---

## 🔐 User Identification

### Extracting User Data

The app automatically extracts user data from Telegram WebApp when available:

```typescript
// Using the useTelegram hook
const { user, getUserId, getUserDisplayName } = useTelegram();

// User data structure
interface TelegramUser {
  id: number;              // Unique Telegram user ID
  first_name: string;      // User's first name
  last_name?: string;      // User's last name (optional)
  username?: string;       // @username (optional)
  language_code?: string;  // User's language code
  is_premium?: boolean;    // Premium status
  photo_url?: string;      // Profile photo URL
}
```

### Fallback Mechanism

When running outside Telegram (e.g., in a browser for testing), the app uses a fallback system:

- Generates a unique test user ID
- Stores in localStorage for consistency
- Allows custom user data for testing

```typescript
import { getFallbackUser, setFallbackUser } from '../utils/telegramFallback';

// Get or create fallback user
const fallbackUser = getFallbackUser();

// Customize fallback user
setFallbackUser({ username: 'test_user' });
```

---

## 🎨 Features Implemented

### 1. useTelegram Hook

**Location:** `frontend/src/hooks/useTelegram.ts`

**Features:**
- Automatic Telegram WebApp initialization
- User data extraction
- Theme parameter access
- Haptic feedback support
- Utility functions for common operations

**Usage:**
```typescript
import { useTelegram } from '../hooks/useTelegram';

function MyComponent() {
  const {
    tg,                    // Raw Telegram WebApp object
    user,                  // User data
    isInTelegram,          // Boolean: running in Telegram
    getUserId,             // Get user ID as string
    getUserDisplayName,    // Get formatted display name
    getUserInfo,           // Get user info for API calls
    hapticFeedback,        // Trigger haptic feedback
    hapticNotification,    // Trigger notification haptic
    themeParams            // Theme color parameters
  } = useTelegram();

  return (
    <div>
      <p>Hello, {getUserDisplayName()}!</p>
      <button onClick={() => hapticFeedback('medium')}>
        Click me
      </button>
    </div>
  );
}
```

### 2. Type Definitions

**Location:** `frontend/src/types/telegram.ts`

Comprehensive TypeScript interfaces for:
- TelegramUser
- TelegramWebApp
- TelegramInitData
- TelegramThemeParams
- TelegramMainButton
- TelegramBackButton

### 3. Fallback Utilities

**Location:** `frontend/src/utils/telegramFallback.ts`

**Functions:**
- `getFallbackUser()` - Get or create test user
- `setFallbackUser(user)` - Update test user
- `clearFallbackUser()` - Reset test user
- `generateMockUser(options)` - Generate mock user data
- `getUserIdWithFallback(user)` - Get user ID with fallback
- `getUserInfoWithFallback(user)` - Get user info with fallback

### 4. Test Page

**Location:** `frontend/src/pages/TelegramTestPage.tsx`
**Route:** `/telegram-test`

Interactive test page showing:
- Telegram connection status
- User information
- Fallback user management
- Haptic feedback testing
- Theme parameters
- Raw data inspection

---

## 📊 Data Collection

### User Data Sent to Backend

When completing a puzzle or accessing the leaderboard:

```typescript
{
  telegramUserId: string,      // User ID as string
  userInfo: {
    username?: string,         // @username
    first_name?: string,       // First name
    last_name?: string,        // Last name
    photo_url?: string         // Profile photo URL
  }
}
```

### Backend Storage

User data is stored in database tables:
- `user_progress` - Puzzle completions with user ID
- `leaderboard` - User rankings with username and names

---

## 🎯 Integration Points

### 1. GamePage Integration

**File:** `frontend/src/pages/GamePage.tsx`

When a puzzle is completed:
```typescript
const { user } = useTelegram();

// Send completion to backend
await fetch(`${API_BASE_URL}/progress/complete`, {
  method: 'POST',
  body: JSON.stringify({
    telegramUserId: user.id.toString(),
    puzzleId: parseInt(id),
    timeSpentSeconds: timer.seconds,
    difficulty: puzzle.difficulty,
    userInfo: {
      username: user.username,
      first_name: user.first_name,
      last_name: user.last_name
    }
  })
});
```

### 2. LeaderboardPage Integration

**File:** `frontend/src/pages/LeaderboardPage.tsx`

Displays user's rank using their Telegram ID:
```typescript
const { user } = useTelegram();
const telegramUserId = user?.id?.toString() || '';

<UserRankCard
  telegramUserId={telegramUserId}
  fetchUserPosition={fetchUserPosition}
/>
```

### 3. Theme Integration

**File:** `frontend/src/App.tsx`

Automatically applies Telegram theme colors:
```typescript
const { tg } = useTelegram();

useEffect(() => {
  if (tg?.themeParams) {
    const root = document.documentElement;
    const theme = tg.themeParams;

    if (theme.bg_color) root.style.setProperty('--tg-theme-bg-color', theme.bg_color);
    if (theme.text_color) root.style.setProperty('--tg-theme-text-color', theme.text_color);
    // ... more theme colors
  }
}, [tg]);
```

---

## 🧪 Testing

### Browser Testing (Fallback Mode)

1. Navigate to `http://localhost:5173/telegram-test`
2. A fallback user is automatically created
3. Test functionality with the fallback user
4. Customize fallback user as needed

### Telegram Testing

1. Deploy app and configure bot
2. Open via Telegram WebApp
3. Check `/telegram-test` page for integration details
4. Verify user data extraction

### Test Checklist

- [ ] User data extracted correctly
- [ ] Fallback user works in browser
- [ ] Leaderboard shows user's rank
- [ ] Puzzle completion sends user info
- [ ] Theme colors applied from Telegram
- [ ] Haptic feedback works (Telegram only)
- [ ] Back/Main buttons function correctly

---

## 🔒 Security Considerations

### User ID Validation

- User IDs are stored as strings for consistency
- Backend validates user data structure
- Duplicate user detection by telegram_user_id

### Data Privacy

- Only essential user data is collected
- Username is optional (may be null)
- Photo URLs not currently stored (can be added)
- User data follows Telegram privacy policies

---

## 📱 Telegram WebApp Features Used

### Main Button
```typescript
tg.MainButton.show();
tg.MainButton.setText('Submit');
tg.MainButton.onClick(handleSubmit);
```

### Back Button
```typescript
tg.BackButton.show();
tg.BackButton.onClick(handleBack);
```

### Haptic Feedback
```typescript
// Impact feedback
tg.HapticFeedback.impactOccurred('medium');

// Notification feedback
tg.HapticFeedback.notificationOccurred('success');
```

### Theme Colors
```typescript
tg.themeParams.bg_color
tg.themeParams.text_color
tg.themeParams.button_color
// ... etc
```

---

## 🚀 Deployment Notes

### Required Configuration

1. **Bot Setup**
   - Create Telegram Bot via @BotFather
   - Enable WebApp
   - Set bot menu button URL

2. **WebApp URL**
   - Must be HTTPS in production
   - Configure in bot settings

3. **Environment Variables**
   ```
   VITE_API_URL=https://your-api-url.com/api
   ```

### Bot Configuration Example

```
/setmenubutton
@YourBot
Sudoku Mini App
https://your-webapp-url.com
```

---

## 📚 References

- [Telegram WebApp Documentation](https://core.telegram.org/bots/webapps)
- [Telegram WebApp API Reference](https://core.telegram.org/bots/webapps#initializing-web-apps)
- [Bot API Documentation](https://core.telegram.org/bots/api)

---

## ✅ Phase 5 Completion Checklist

- [x] Extract telegram_user_id from Telegram WebApp
- [x] Implement fallback for non-Telegram environments
- [x] Store username from Telegram profile
- [x] Collect user data (id, username, first_name, last_name)
- [x] Support photo_url field
- [x] Integrate with GamePage
- [x] Integrate with LeaderboardPage
- [x] Apply Telegram theme colors
- [x] Add haptic feedback support
- [x] Create comprehensive type definitions
- [x] Build test page for debugging
- [x] Document integration

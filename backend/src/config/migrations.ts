import db from './database.js';

/**
 * Run database migrations
 */
export function runMigrations() {
  console.log('🔄 Running database migrations...\n');

  try {
    // Migration 1: Add points and difficulty columns to user_progress
    migrateUserProgressTable();

    // Migration 2: Create leaderboard table
    createLeaderboardTable();

    // Migration 3: Create leaderboard_history table
    createLeaderboardHistoryTable();

    // Migration 4: Create leaderboard_settings table
    createLeaderboardSettingsTable();

    console.log('✅ All migrations completed successfully\n');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    throw error;
  }
}

/**
 * Migrate user_progress table to add new columns
 */
function migrateUserProgressTable() {
  console.log('📝 Migrating user_progress table...');

  // Check if columns already exist
  const tableInfo = db.prepare('PRAGMA table_info(user_progress)').all() as Array<{ name: string }>;
  const columnNames = tableInfo.map(col => col.name);

  const columnsToAdd = [];

  if (!columnNames.includes('points')) {
    columnsToAdd.push({ name: 'points', definition: 'INTEGER DEFAULT 0' });
  }

  if (!columnNames.includes('difficulty')) {
    columnsToAdd.push({ name: 'difficulty', definition: 'TEXT' });
  }

  if (columnsToAdd.length === 0) {
    console.log('  ℹ️  user_progress table is already up to date');
    return;
  }

  // Add missing columns
  for (const column of columnsToAdd) {
    try {
      db.prepare(`ALTER TABLE user_progress ADD COLUMN ${column.name} ${column.definition}`).run();
      console.log(`  ✓ Added column: ${column.name}`);
    } catch (error: any) {
      // Column might already exist, ignore duplicate column error
      if (!error.message.includes('duplicate column')) {
        throw error;
      }
    }
  }

  console.log('  ✅ user_progress table migrated successfully\n');
}

/**
 * Create leaderboard table
 */
function createLeaderboardTable() {
  console.log('📝 Creating leaderboard table...');

  // Check if table exists
  const tableExists = db.prepare(`
    SELECT name FROM sqlite_master WHERE type='table' AND name='leaderboard'
  `).get();

  if (tableExists) {
    console.log('  ℹ️  leaderboard table already exists');
    return;
  }

  // Create leaderboard table
  db.prepare(`
    CREATE TABLE leaderboard (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      telegram_user_id TEXT NOT NULL UNIQUE,
      telegram_username TEXT,
      telegram_first_name TEXT,
      telegram_last_name TEXT,
      total_points INTEGER DEFAULT 0,
      puzzles_completed INTEGER DEFAULT 0,
      rank INTEGER,
      last_updated DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `).run();

  // Create indexes for better query performance
  db.prepare('CREATE INDEX idx_leaderboard_rank ON leaderboard(rank)').run();
  db.prepare('CREATE INDEX idx_leaderboard_points ON leaderboard(total_points DESC)').run();

  console.log('  ✅ leaderboard table created successfully\n');
}

/**
 * Create leaderboard_history table
 */
function createLeaderboardHistoryTable() {
  console.log('📝 Creating leaderboard_history table...');

  // Check if table exists
  const tableExists = db.prepare(`
    SELECT name FROM sqlite_master WHERE type='table' AND name='leaderboard_history'
  `).get();

  if (tableExists) {
    console.log('  ℹ️  leaderboard_history table already exists');
    return;
  }

  // Create leaderboard_history table
  db.prepare(`
    CREATE TABLE leaderboard_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      week_start DATE NOT NULL,
      week_end DATE NOT NULL,
      telegram_user_id TEXT NOT NULL,
      telegram_username TEXT,
      final_points INTEGER NOT NULL,
      final_rank INTEGER NOT NULL,
      puzzles_completed INTEGER NOT NULL,
      archived_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `).run();

  // Create indexes
  db.prepare('CREATE INDEX idx_history_week ON leaderboard_history(week_start, week_end)').run();
  db.prepare('CREATE INDEX idx_history_rank ON leaderboard_history(final_rank)').run();

  console.log('  ✅ leaderboard_history table created successfully\n');
}

/**
 * Create leaderboard_settings table
 */
function createLeaderboardSettingsTable() {
  console.log('📝 Creating leaderboard_settings table...');

  // Check if table exists
  const tableExists = db.prepare(`
    SELECT name FROM sqlite_master WHERE type='table' AND name='leaderboard_settings'
  `).get();

  if (tableExists) {
    console.log('  ℹ️  leaderboard_settings table already exists');
    return;
  }

  // Create leaderboard_settings table
  db.prepare(`
    CREATE TABLE leaderboard_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      last_reset DATETIME,
      next_reset DATETIME,
      update_interval INTEGER DEFAULT 300,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `).run();

  // Calculate next Monday at midnight
  const now = new Date();
  const nextMonday = new Date(now);
  nextMonday.setDate(now.getDate() + ((1 + 7 - now.getDay()) % 7 || 7));
  nextMonday.setHours(0, 0, 0, 0);

  // Insert default settings
  db.prepare(`
    INSERT INTO leaderboard_settings (id, next_reset, update_interval)
    VALUES (1, ?, 300)
  `).run(nextMonday.toISOString());

  console.log(`  ✅ leaderboard_settings table created (Next reset: ${nextMonday.toISOString()})\n`);
}

// Run migrations if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  try {
    runMigrations();
    console.log('✨ Migration complete!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration error:', error);
    process.exit(1);
  }
}

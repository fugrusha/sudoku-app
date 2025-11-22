import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = process.env.DATABASE_PATH || path.join(__dirname, '../../database/sudoku.db');

// Create database connection
export const db: Database.Database = new Database(dbPath);

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Initialize database schema
export function initializeDatabase() {
  // Create puzzles table
  db.exec(`
    CREATE TABLE IF NOT EXISTS puzzles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      difficulty TEXT NOT NULL CHECK(difficulty IN ('easy', 'medium', 'hard')),
      initial_board TEXT NOT NULL,
      solution TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Create user_progress table
  db.exec(`
    CREATE TABLE IF NOT EXISTS user_progress (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      telegram_user_id TEXT NOT NULL,
      puzzle_id INTEGER NOT NULL,
      completed BOOLEAN DEFAULT FALSE,
      time_spent INTEGER,
      points INTEGER DEFAULT 0,
      difficulty TEXT,
      completed_at DATETIME,
      FOREIGN KEY (puzzle_id) REFERENCES puzzles(id),
      UNIQUE(telegram_user_id, puzzle_id)
    )
  `);

  // Create leaderboard table
  db.exec(`
    CREATE TABLE IF NOT EXISTS leaderboard (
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
  `);

  // Create leaderboard_history table for archiving weekly winners
  db.exec(`
    CREATE TABLE IF NOT EXISTS leaderboard_history (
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
  `);

  // Create leaderboard_settings table for tracking reset times
  db.exec(`
    CREATE TABLE IF NOT EXISTS leaderboard_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      last_reset DATETIME,
      next_reset DATETIME,
      update_interval INTEGER DEFAULT 300,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Initialize leaderboard settings if empty
  const settingsCount = db.prepare('SELECT COUNT(*) as count FROM leaderboard_settings').get() as { count: number };
  if (settingsCount.count === 0) {
    const now = new Date();
    const nextMonday = new Date(now);
    nextMonday.setDate(now.getDate() + ((1 + 7 - now.getDay()) % 7 || 7));
    nextMonday.setHours(0, 0, 0, 0);

    db.prepare(`
      INSERT INTO leaderboard_settings (id, last_reset, next_reset, update_interval)
      VALUES (1, ?, ?, 300)
    `).run(now.toISOString(), nextMonday.toISOString());
  }

  console.log('Database initialized successfully');
}

export default db;

import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

// Database file path
const dbDir = path.join(process.cwd(), 'data');
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}
const dbPath = path.join(dbDir, 'love-roadmap.db');

// Initialize database
const db = new Database(dbPath);

// Create the events table if it doesn't exist
db.exec(`
  CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    datetime TEXT NOT NULL,
    image_url TEXT,
    has_alarm INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Add has_alarm column if it doesn't exist
try {
  db.exec(`ALTER TABLE events ADD COLUMN has_alarm INTEGER DEFAULT 0`);
} catch {
  // Column already exists, ignore
}

export interface Event {
  id?: number;
  title: string;
  description: string;
  datetime: string;
  image_url: string;
  has_alarm?: number;
  created_at?: string;
}

export const getEvents = (): Event[] => {
  const stmt = db.prepare('SELECT * FROM events ORDER BY datetime DESC');
  return stmt.all() as Event[];
};

export const addEvent = (event: Event): void => {
  const stmt = db.prepare(`
    INSERT INTO events (title, description, datetime, image_url, has_alarm)
    VALUES (@title, @description, @datetime, @image_url, @has_alarm)
  `);
  stmt.run({
    title: event.title,
    description: event.description,
    datetime: event.datetime,
    image_url: event.image_url,
    has_alarm: event.has_alarm || 0,
  });
};

export default db;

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
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

export interface Event {
  id?: number;
  title: string;
  description: string;
  datetime: string;
  image_url: string;
  created_at?: string;
}

export const getEvents = (): Event[] => {
  const stmt = db.prepare('SELECT * FROM events ORDER BY datetime DESC');
  return stmt.all() as Event[];
};

export const addEvent = (event: Event): void => {
  const stmt = db.prepare(`
    INSERT INTO events (title, description, datetime, image_url)
    VALUES (@title, @description, @datetime, @image_url)
  `);
  stmt.run({
    title: event.title,
    description: event.description,
    datetime: event.datetime,
    image_url: event.image_url,
  });
};

export default db;

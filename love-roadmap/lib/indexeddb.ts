import { openDB, DBSchema, IDBPDatabase } from 'idb';

export interface Event {
  id?: number;
  title: string;
  description: string;
  datetime: string;
  image_url: string; // Base64 string for offline
  created_at?: string;
}

interface LoveRoadmapDB extends DBSchema {
  events: {
    value: Event;
    key: number;
    indexes: { 'by-date': string };
  };
}

let dbPromise: Promise<IDBPDatabase<LoveRoadmapDB>> | null = null;

export const initDB = async () => {
  if (typeof window === 'undefined') return null;

  if (!dbPromise) {
    dbPromise = openDB<LoveRoadmapDB>('love-roadmap-db', 1, {
      upgrade(db) {
        const store = db.createObjectStore('events', {
          keyPath: 'id',
          autoIncrement: true,
        });
        store.createIndex('by-date', 'datetime');
      },
    });
  }
  return dbPromise;
};

export const getEvents = async (): Promise<Event[]> => {
  const db = await initDB();
  if (!db) return [];
  return db.getAllFromIndex('events', 'by-date');
};

export const addEvent = async (event: Omit<Event, 'id' | 'created_at'>): Promise<number | undefined> => {
  const db = await initDB();
  if (!db) return undefined;

  const eventWithTimestamp = {
    ...event,
    created_at: new Date().toISOString()
  };

  return db.add('events', eventWithTimestamp);
};

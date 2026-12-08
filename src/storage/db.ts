import { openDB, type IDBPDatabase } from 'idb';
import type { Habit } from '../domain/types';

const DB_NAME = 'kebiasaan';
const STORE = 'habits';

export type WriteResult = { ok: true } | { ok: false; error: string };

let dbp: Promise<IDBPDatabase> | null = null;

function getDb(): Promise<IDBPDatabase> {
  if (!dbp) {
    dbp = openDB(DB_NAME, 1, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'id' });
      },
    }).catch((e: unknown) => {
      dbp = null;
      throw e;
    });
  }
  return dbp;
}

/** Hanya untuk test: tutup koneksi agar database bisa dihapus. */
export async function _resetConnection(): Promise<void> {
  if (dbp) {
    try {
      (await dbp).close();
    } catch {
      /* abaikan */
    }
  }
  dbp = null;
}

function describe(e: unknown): string {
  const msg = e instanceof Error ? e.message : String(e);
  return `Penyimpanan di perangkat bermasalah: ${msg}`;
}

async function write(fn: (db: IDBPDatabase) => Promise<void>): Promise<WriteResult> {
  try {
    await fn(await getDb());
    return { ok: true };
  } catch (e) {
    return { ok: false, error: describe(e) };
  }
}

export async function loadHabits(): Promise<Habit[]> {
  const db = await getDb();
  return (await db.getAll(STORE)) as Habit[];
}

export function saveHabit(h: Habit): Promise<WriteResult> {
  return write(async (db) => {
    await db.put(STORE, h);
  });
}

export function deleteHabit(id: string): Promise<WriteResult> {
  return write(async (db) => {
    await db.delete(STORE, id);
  });
}

export function replaceAll(habits: Habit[]): Promise<WriteResult> {
  return write(async (db) => {
    const tx = db.transaction(STORE, 'readwrite');
    await tx.store.clear();
    for (const h of habits) await tx.store.put(h);
    await tx.done;
  });
}

export function clearAll(): Promise<WriteResult> {
  return write(async (db) => {
    await db.clear(STORE);
  });
}

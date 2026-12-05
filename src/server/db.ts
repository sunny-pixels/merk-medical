import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { createSeed, type Db } from "./seed";

/**
 * Minimal JSON-file database for the prototype. Single swap point for a real DB later.
 * Writes are serialised through a promise queue and written atomically.
 */
const DB_DIR = path.join(process.cwd(), ".data");
const DB_FILE = path.join(DB_DIR, "merk-db.json");

let queue: Promise<unknown> = Promise.resolve();

async function load(): Promise<Db> {
  try {
    return JSON.parse(await fs.readFile(DB_FILE, "utf8")) as Db;
  } catch {
    const seed = createSeed();
    await save(seed);
    return seed;
  }
}

async function save(db: Db): Promise<void> {
  await fs.mkdir(DB_DIR, { recursive: true });
  const tmp = `${DB_FILE}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(db, null, 2), "utf8");
  await fs.rename(tmp, DB_FILE);
}

/** Read a consistent snapshot (waits for pending writes). */
export function readDb(): Promise<Db> {
  const run = queue.then(load, load);
  queue = run.catch(() => undefined);
  return run;
}

/** Mutate the database atomically. The mutator may return a value. */
export function writeDb<T>(mutate: (db: Db) => T | Promise<T>): Promise<T> {
  const run = queue.then(async () => {
    const db = await load();
    const result = await mutate(db);
    db.version += 1;
    await save(db);
    return result;
  });
  queue = run.catch(() => undefined);
  return run;
}

export async function resetDb(): Promise<void> {
  const run = queue.then(() => save(createSeed()));
  queue = run.catch(() => undefined);
  await run;
}

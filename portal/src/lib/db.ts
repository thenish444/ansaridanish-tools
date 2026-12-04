import 'server-only';
import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { CONFIG } from './config';
import { decrypt, encrypt } from './crypto';

const dir = path.resolve(/* turbopackIgnore: true */ CONFIG.dataDir);
fs.mkdirSync(dir, { recursive: true });

const g = globalThis as unknown as { __portalDb?: Database.Database };
export const db: Database.Database = g.__portalDb || new Database(path.join(dir, 'portal.db'));
g.__portalDb = db;
db.pragma('journal_mode = WAL');
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY, email TEXT NOT NULL, name TEXT NOT NULL DEFAULT '', status TEXT NOT NULL,
    reason TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL, last_seen TEXT NOT NULL, approved_at TEXT
  );
  CREATE TABLE IF NOT EXISTS keys (
    user_id TEXT NOT NULL, name TEXT NOT NULL, value TEXT NOT NULL, updated_at TEXT NOT NULL,
    tested_at TEXT, test_ok INTEGER, test_message TEXT,
    PRIMARY KEY (user_id, name)
  );
`);

export type UserStatus = 'pending' | 'approved' | 'blocked';
export type User = { id: string; email: string; name: string; status: UserStatus; reason: string; created_at: string; last_seen: string; approved_at: string | null };

const now = () => new Date().toISOString();

export function getUser(id: string): User | undefined {
  return db.prepare('SELECT * FROM users WHERE id = ?').get(id) as User | undefined;
}

export function upsertUser(u: { id: string; email: string; name: string }, status: UserStatus): User {
  const existing = getUser(u.id);
  if (existing) {
    db.prepare('UPDATE users SET email = ?, name = ?, last_seen = ? WHERE id = ?').run(u.email, u.name || existing.name, now(), u.id);
    return getUser(u.id)!;
  }
  db.prepare('INSERT INTO users (id, email, name, status, created_at, last_seen, approved_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .run(u.id, u.email, u.name, status, now(), now(), status === 'approved' ? now() : null);
  return getUser(u.id)!;
}

export function setReason(id: string, reason: string) {
  db.prepare('UPDATE users SET reason = ? WHERE id = ?').run(reason.slice(0, 500), id);
}

export function setStatus(id: string, status: UserStatus) {
  db.prepare('UPDATE users SET status = ?, approved_at = CASE WHEN ? = \'approved\' THEN ? ELSE approved_at END WHERE id = ?').run(status, status, now(), id);
}

const seen = new Map<string, number>();
export function touch(id: string) {
  const t = Date.now();
  if ((seen.get(id) || 0) > t - 5 * 60_000) return;
  seen.set(id, t);
  db.prepare('UPDATE users SET last_seen = ? WHERE id = ?').run(now(), id);
}

export function listUsers(): User[] {
  return db.prepare("SELECT * FROM users ORDER BY CASE status WHEN 'pending' THEN 0 WHEN 'approved' THEN 1 ELSE 2 END, created_at DESC").all() as User[];
}

export function deleteUser(id: string) {
  db.prepare('DELETE FROM keys WHERE user_id = ?').run(id);
  db.prepare('DELETE FROM users WHERE id = ?').run(id);
}

/* -------------------------------------------------------------------- keys */

export type KeyRow = { name: string; value: string; updated_at: string; tested_at: string | null; test_ok: number | null; test_message: string | null };

export function keyRows(userId: string): KeyRow[] {
  return db.prepare('SELECT name, value, updated_at, tested_at, test_ok, test_message FROM keys WHERE user_id = ?').all(userId) as KeyRow[];
}

/** Decrypted name → value map. Values that can't be decrypted (rotated master key) are skipped. */
export function userKeys(userId: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const r of keyRows(userId)) {
    try { out[r.name] = decrypt(r.value, userId); } catch { /* unreadable: ask the user to re-enter */ }
  }
  return out;
}

export function setKey(userId: string, name: string, value: string) {
  db.prepare(`INSERT INTO keys (user_id, name, value, updated_at) VALUES (?, ?, ?, ?)
    ON CONFLICT(user_id, name) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at, tested_at = NULL, test_ok = NULL, test_message = NULL`)
    .run(userId, name, encrypt(value, userId), now());
}

export function deleteKey(userId: string, name: string) {
  db.prepare('DELETE FROM keys WHERE user_id = ? AND name = ?').run(userId, name);
}

export function deleteAllKeys(userId: string) {
  db.prepare('DELETE FROM keys WHERE user_id = ?').run(userId);
}

export function recordTest(userId: string, names: string[], ok: boolean, message: string) {
  const stmt = db.prepare('UPDATE keys SET tested_at = ?, test_ok = ?, test_message = ? WHERE user_id = ? AND name = ?');
  for (const n of names) stmt.run(now(), ok ? 1 : 0, message.slice(0, 300), userId, n);
}

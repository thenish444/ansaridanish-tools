import 'server-only';
import crypto from 'crypto';
import { CONFIG } from './config';

function masterKey(): Buffer {
  if (!CONFIG.masterKey) throw new Error('MASTER_KEY is not set.');
  const k = Buffer.from(CONFIG.masterKey, CONFIG.masterKey.length === 64 ? 'hex' : 'base64');
  if (k.length !== 32) throw new Error('MASTER_KEY must be 32 bytes (64 hex characters).');
  return k;
}

/** AES-256-GCM. Output: v1.<iv>.<tag>.<ciphertext>, all base64url. The user id is bound in as associated data. */
export function encrypt(plain: string, userId: string): string {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', masterKey(), iv);
  c.setAAD(Buffer.from(userId));
  const enc = Buffer.concat([c.update(plain, 'utf8'), c.final()]);
  return ['v1', iv.toString('base64url'), c.getAuthTag().toString('base64url'), enc.toString('base64url')].join('.');
}

export function decrypt(blob: string, userId: string): string {
  const [v, iv, tag, enc] = blob.split('.');
  if (v !== 'v1') throw new Error('Unknown key format');
  const d = crypto.createDecipheriv('aes-256-gcm', masterKey(), Buffer.from(iv, 'base64url'));
  d.setAAD(Buffer.from(userId));
  d.setAuthTag(Buffer.from(tag, 'base64url'));
  return Buffer.concat([d.update(Buffer.from(enc, 'base64url')), d.final()]).toString('utf8');
}

/* ------------------------------------------------------------- session token */

const b64 = (s: string | Buffer) => Buffer.from(s).toString('base64url');

function sign(data: string) {
  if (!CONFIG.sessionSecret) throw new Error('SESSION_SECRET is not set.');
  return crypto.createHmac('sha256', CONFIG.sessionSecret).update(data).digest('base64url');
}

export type SessionClaims = { uid: string; exp: number };

export function makeSession(uid: string, days = 30): string {
  const body = b64(JSON.stringify({ uid, exp: Date.now() + days * 86400_000 } satisfies SessionClaims));
  return `${body}.${sign(body)}`;
}

export function readSession(token?: string | null): SessionClaims | null {
  if (!token) return null;
  const [body, sig] = token.split('.');
  if (!body || !sig) return null;
  const expected = sign(body);
  if (expected.length !== sig.length || !crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(sig))) return null;
  try {
    const c = JSON.parse(Buffer.from(body, 'base64url').toString()) as SessionClaims;
    return c.exp > Date.now() && c.uid ? c : null;
  } catch {
    return null;
  }
}

export function safeEqual(a: string, b: string) {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

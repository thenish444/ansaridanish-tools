import 'server-only';
import { cookies } from 'next/headers';
import { CONFIG, isAdmin } from './config';
import { makeSession, readSession } from './crypto';
import { getUser, touch, type User } from './db';

export const COOKIE = 'tools_session';

export function cookieOptions(maxAgeDays = 30) {
  const secure = CONFIG.portalUrl.startsWith('https://');
  return {
    httpOnly: true,
    secure,
    sameSite: 'lax' as const,
    path: '/',
    maxAge: maxAgeDays * 86400,
    ...(CONFIG.cookieDomain ? { domain: CONFIG.cookieDomain } : {}),
  };
}

export function sessionCookie(uid: string) {
  return { name: COOKIE, value: makeSession(uid), ...cookieOptions() };
}

export function userFromToken(token?: string | null): User | null {
  const c = readSession(token);
  if (!c) return null;
  const u = getUser(c.uid);
  if (!u) return null;
  touch(u.id);
  return u;
}

/** Current user in a server component or route handler. */
export async function currentUser(): Promise<(User & { admin: boolean }) | null> {
  const u = userFromToken((await cookies()).get(COOKIE)?.value);
  return u ? { ...u, admin: isAdmin(u.email) } : null;
}

export function readCookie(header: string | null, name = COOKIE): string | undefined {
  if (!header) return undefined;
  for (const part of header.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return decodeURIComponent(v.join('='));
  }
  return undefined;
}

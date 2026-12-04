import 'server-only';
import { NextResponse } from 'next/server';
import { CONFIG, isAdmin } from './config';
import { safeEqual } from './crypto';
import { currentUser } from './session';
import type { User } from './db';

export class HttpError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export const json = (data: unknown, status = 200) => NextResponse.json(data, { status, headers: { 'cache-control': 'no-store' } });

export function handle<A extends unknown[]>(fn: (...args: A) => Promise<Response>) {
  return async (...args: A) => {
    try { return await fn(...args); } catch (e) {
      if (e instanceof HttpError) return json({ error: e.message }, e.status);
      console.error(e);
      return json({ error: 'Something went wrong on our side. Try again in a minute.' }, 500);
    }
  };
}

export async function requireUser(opts: { approved?: boolean; admin?: boolean } = {}): Promise<User & { admin: boolean }> {
  const u = await currentUser();
  if (!u) throw new HttpError(401, 'Please sign in.');
  if (u.status === 'blocked') throw new HttpError(403, 'This account has been turned off.');
  if (opts.approved && u.status !== 'approved' && !u.admin) throw new HttpError(403, 'Your account is waiting for approval.');
  if (opts.admin && !isAdmin(u.email)) throw new HttpError(403, 'Admins only.');
  return u;
}

export function requireInternal(req: Request) {
  const t = req.headers.get('x-internal-token') || '';
  if (!CONFIG.internalToken || !safeEqual(t, CONFIG.internalToken)) throw new HttpError(403, 'Forbidden');
}

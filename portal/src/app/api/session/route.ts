import { cookies } from 'next/headers';
import { handle, HttpError, json } from '@/lib/http';
import { verifyIdToken } from '@/lib/entra';
import { signInUser } from '@/lib/signup';
import { COOKIE, cookieOptions, sessionCookie } from '@/lib/session';

export const POST = handle(async (req: Request) => {
  const { idToken } = (await req.json().catch(() => ({}))) as { idToken?: string };
  if (!idToken) throw new HttpError(400, 'Missing sign-in token.');
  let identity;
  try { identity = await verifyIdToken(idToken); } catch (e) { throw new HttpError(401, `Sign-in could not be verified: ${(e as Error).message}`); }
  const u = await signInUser(identity);
  if (u.status === 'blocked') throw new HttpError(403, 'This account has been turned off.');
  (await cookies()).set(sessionCookie(u.id));
  return json({ status: u.status });
});

export const DELETE = handle(async () => {
  (await cookies()).set({ name: COOKIE, value: '', ...cookieOptions(0), maxAge: 0 });
  return json({ ok: true });
});

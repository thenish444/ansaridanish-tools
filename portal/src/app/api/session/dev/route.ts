import { cookies } from 'next/headers';
import crypto from 'crypto';
import { CONFIG } from '@/lib/config';
import { handle, HttpError, json } from '@/lib/http';
import { signInUser } from '@/lib/signup';
import { sessionCookie } from '@/lib/session';

/** Local testing only (DEV_LOGIN=1, never on the real domain). */
export const POST = handle(async (req: Request) => {
  if (!CONFIG.devLogin) throw new HttpError(404, 'Not found');
  const { email, name } = (await req.json()) as { email: string; name?: string };
  const id = 'dev-' + crypto.createHash('sha256').update(email.toLowerCase()).digest('hex').slice(0, 16);
  const u = await signInUser({ id, email: email.toLowerCase(), name: name || email.split('@')[0] });
  (await cookies()).set(sessionCookie(u.id));
  return json({ status: u.status });
});

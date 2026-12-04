import { cookies } from 'next/headers';
import { handle, json } from '@/lib/http';
import { COOKIE, cookieOptions } from '@/lib/session';

export const POST = handle(async () => {
  (await cookies()).set({ name: COOKIE, value: '', ...cookieOptions(0), maxAge: 0 });
  return json({ ok: true });
});

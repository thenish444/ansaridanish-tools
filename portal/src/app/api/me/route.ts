import { cookies } from 'next/headers';
import { handle, json, requireUser } from '@/lib/http';
import { deleteUser } from '@/lib/db';
import { meSummary } from '@/lib/me';
import { COOKIE, cookieOptions } from '@/lib/session';

export const GET = handle(async () => json(meSummary(await requireUser())));

/** Deletes the account and every saved key. Tool files are removed by the 7-day clean-up. */
export const DELETE = handle(async () => {
  const u = await requireUser();
  deleteUser(u.id);
  (await cookies()).set({ name: COOKIE, value: '', ...cookieOptions(0), maxAge: 0 });
  return json({ ok: true });
});

import { handle, HttpError, json, requireUser } from '@/lib/http';
import { deleteUser, keyRows, listUsers, setStatus, type UserStatus } from '@/lib/db';
import { usage } from '@/lib/usage';

export const GET = handle(async () => {
  await requireUser({ admin: true });
  return json({ users: listUsers().map((u) => ({ ...u, keys: keyRows(u.id).length, bytes: usage(u.id).bytes })) });
});

export const POST = handle(async (req: Request) => {
  const me = await requireUser({ admin: true });
  const { id, status, remove } = (await req.json()) as { id: string; status?: UserStatus; remove?: boolean };
  if (id === me.id) throw new HttpError(400, 'You can\'t change your own account here.');
  if (remove) deleteUser(id);
  else if (status && ['pending', 'approved', 'blocked'].includes(status)) setStatus(id, status);
  else throw new HttpError(400, 'Nothing to change');
  return json({ ok: true });
});

import { handle, json, requireInternal } from '@/lib/http';
import { getUser, userKeys } from '@/lib/db';

/** Tools fetch a user's decrypted keys here over the private Docker network. */
export const GET = handle(async (req: Request) => {
  requireInternal(req);
  const uid = new URL(req.url).searchParams.get('uid') || '';
  const u = getUser(uid);
  if (!u || u.status === 'blocked') return json({ keys: {} }, 404);
  return json({ keys: userKeys(uid) });
});

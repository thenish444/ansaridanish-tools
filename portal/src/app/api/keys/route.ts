import { handle, HttpError, json, requireUser } from '@/lib/http';
import { deleteAllKeys, deleteKey, setKey } from '@/lib/db';
import { FIELD_NAMES } from '@/lib/catalog';
import { meSummary } from '@/lib/me';

/** Body: { set: { NAME: value }, remove: [NAME] }. Values are trimmed and encrypted; they are never sent back. */
export const PUT = handle(async (req: Request) => {
  const u = await requireUser({ approved: true });
  const body = (await req.json()) as { set?: Record<string, string>; remove?: string[] };
  for (const [name, raw] of Object.entries(body.set || {})) {
    if (!FIELD_NAMES.has(name)) throw new HttpError(400, `Unknown field ${name}`);
    const v = String(raw).trim();
    if (v.length > 8000) throw new HttpError(400, `${name} is too long.`);
    if (v) setKey(u.id, name, v);
  }
  for (const name of body.remove || []) if (FIELD_NAMES.has(name)) deleteKey(u.id, name);
  return json(meSummary(u));
});

export const DELETE = handle(async () => {
  const u = await requireUser();
  deleteAllKeys(u.id);
  return json(meSummary(u));
});

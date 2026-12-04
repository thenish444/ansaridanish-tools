import { handle, HttpError, json, requireUser } from '@/lib/http';
import { recordTest, userKeys } from '@/lib/db';
import { SERVICES } from '@/lib/catalog';
import { testService } from '@/lib/keytests';

export const POST = handle(async (req: Request) => {
  const u = await requireUser({ approved: true });
  const { service } = (await req.json()) as { service: string };
  const s = SERVICES.find((x) => x.id === service);
  if (!s) throw new HttpError(400, 'Unknown service');
  const k = userKeys(u.id);
  const names = s.fields.map((f) => f.name).filter((n) => k[n]);
  if (!names.length) throw new HttpError(400, 'Save the key first, then test it.');
  const r = await testService(s.id, k);
  recordTest(u.id, names, r.ok, r.message);
  return json(r);
});

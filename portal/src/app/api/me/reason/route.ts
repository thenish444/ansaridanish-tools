import { handle, json, requireUser } from '@/lib/http';
import { setReason } from '@/lib/db';

export const POST = handle(async (req: Request) => {
  const u = await requireUser();
  const { reason } = (await req.json()) as { reason: string };
  setReason(u.id, String(reason || ''));
  return json({ ok: true });
});

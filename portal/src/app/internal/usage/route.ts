import { CONFIG } from '@/lib/config';
import { handle, json, requireInternal } from '@/lib/http';
import { usage } from '@/lib/usage';

export const GET = handle(async (req: Request) => {
  requireInternal(req);
  const uid = new URL(req.url).searchParams.get('uid') || '';
  const u = usage(uid, new URL(req.url).searchParams.get('fresh') === '1');
  return json({ bytes: u.bytes, quotaBytes: CONFIG.quotaMb * 1024 * 1024, retentionDays: CONFIG.retentionDays });
});

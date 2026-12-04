import { CONFIG } from '@/lib/config';
import { json } from '@/lib/http';
import { keyRows } from '@/lib/db';
import { currentUser } from '@/lib/session';
import { usage } from '@/lib/usage';

/** Read by the tools (as /__account/status on their own host) for the bar at the top. */
export async function GET() {
  const u = await currentUser();
  if (!u) return json({ signedIn: false, portalUrl: CONFIG.portalUrl });
  const use = usage(u.id);
  return json({
    signedIn: true,
    email: u.email,
    name: u.name,
    status: u.status,
    admin: u.admin,
    usedBytes: use.bytes,
    quotaBytes: CONFIG.quotaMb * 1024 * 1024,
    retentionDays: CONFIG.retentionDays,
    portalUrl: CONFIG.portalUrl,
    keys: keyRows(u.id).map((r) => r.name),
  });
}

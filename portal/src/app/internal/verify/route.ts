import { CONFIG, isAdmin } from '@/lib/config';
import { readCookie, userFromToken } from '@/lib/session';

/**
 * Caddy forward_auth target. 200 + identity headers lets the request through to the tool;
 * anything else is sent back to the browser as is (a redirect to sign in, or JSON for API calls).
 */
export async function GET(req: Request) {
  const host = req.headers.get('x-forwarded-host') || '';
  const uri = req.headers.get('x-forwarded-uri') || '/';
  const proto = req.headers.get('x-forwarded-proto') || 'https';
  const original = `${proto}://${host}${uri}`;
  const wantsJson = uri.startsWith('/api/') || (req.headers.get('accept') || '').includes('application/json') && !(req.headers.get('accept') || '').includes('text/html');
  const u = userFromToken(readCookie(req.headers.get('cookie')));

  const deny = (status: number, path: string, error: string) => wantsJson
    ? Response.json({ error, signin: `${CONFIG.portalUrl}${path}` }, { status })
    : new Response(null, { status: 302, headers: { location: `${CONFIG.portalUrl}${path}` } });

  if (!u) return deny(401, `/signin?next=${encodeURIComponent(original)}`, 'Please sign in again.');
  if (u.status === 'blocked') return deny(403, '/pending', 'This account has been turned off.');
  if (u.status !== 'approved' && !isAdmin(u.email)) return deny(403, '/pending', 'Your account is waiting for approval.');
  return new Response(null, {
    status: 200,
    headers: { 'x-user-id': u.id, 'x-user-email': u.email, 'x-user-name': encodeURIComponent(u.name || '') },
  });
}

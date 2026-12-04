import 'server-only';
import crypto from 'crypto';
import { CONFIG } from './config';

type Jwk = crypto.JsonWebKey & { kid: string };
let jwks: { at: number; keys: Jwk[] } | null = null;

async function keys(force = false): Promise<Jwk[]> {
  if (force || !jwks || Date.now() - jwks.at > 6 * 3600_000) {
    const r = await fetch(`${CONFIG.entraAuthority}/discovery/v2.0/keys`, { cache: 'no-store' });
    if (!r.ok) throw new Error(`Could not load sign-in keys (${r.status})`);
    jwks = { at: Date.now(), keys: ((await r.json()) as { keys: Jwk[] }).keys };
  }
  return jwks.keys;
}

export type Identity = { id: string; email: string; name: string };

/** Verifies an Entra External ID token (signature, audience, expiry, tenant) and returns who it belongs to. */
export async function verifyIdToken(token: string): Promise<Identity> {
  const [h, p, s] = token.split('.');
  if (!h || !p || !s) throw new Error('Malformed token');
  const header = JSON.parse(Buffer.from(h, 'base64url').toString()) as { kid: string; alg: string };
  const claims = JSON.parse(Buffer.from(p, 'base64url').toString()) as Record<string, unknown>;
  if (header.alg !== 'RS256') throw new Error('Unexpected token algorithm');
  let jwk = (await keys()).find((k) => k.kid === header.kid);
  if (!jwk) jwk = (await keys(true)).find((k) => k.kid === header.kid);
  if (!jwk) throw new Error('Unknown signing key');
  const ok = crypto.verify('RSA-SHA256', Buffer.from(`${h}.${p}`), crypto.createPublicKey({ key: jwk, format: 'jwk' }), Buffer.from(s, 'base64url'));
  if (!ok) throw new Error('Bad token signature');
  const nowS = Math.floor(Date.now() / 1000);
  if (claims.aud !== CONFIG.entraClientId) throw new Error('Token is for another app');
  if (typeof claims.exp !== 'number' || claims.exp < nowS - 60) throw new Error('Token expired, sign in again');
  const tenant = CONFIG.entraAuthority.split('/').pop() || '';
  if (typeof claims.iss !== 'string' || !claims.iss.includes(tenant)) throw new Error('Token from another tenant');
  const email = String(claims.email || (Array.isArray(claims.emails) ? claims.emails[0] : '') || claims.preferred_username || '').toLowerCase();
  if (!email) throw new Error('Your account has no email address');
  return { id: String(claims.oid || claims.sub), email, name: String(claims.name || '') };
}

/** Server-side settings, all from the environment. Nothing secret has a default. */
const list = (v?: string) => (v || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);

export const CONFIG = {
  /** Public address of this portal, e.g. https://tools.ansaridanish.com */
  portalUrl: (process.env.PORTAL_URL || 'http://localhost:3000').replace(/\/+$/, ''),
  /** Tools live on <slug>.<toolsDomain>; the session cookie is shared with them. */
  toolsDomain: process.env.TOOLS_DOMAIN || 'tools.ansaridanish.com',
  toolsScheme: process.env.TOOLS_SCHEME || 'https',
  cookieDomain: process.env.COOKIE_DOMAIN || process.env.TOOLS_DOMAIN || '',
  entraClientId: process.env.ENTRA_CLIENT_ID || '',
  entraAuthority: (process.env.ENTRA_AUTHORITY || '').replace(/\/+$/, ''),
  adminEmails: list(process.env.ADMIN_EMAILS),
  /** Comma-separated emails that are approved the first time they sign in. */
  autoApprove: list(process.env.AUTO_APPROVE_EMAILS),
  sessionSecret: process.env.SESSION_SECRET || '',
  masterKey: process.env.MASTER_KEY || '',
  internalToken: process.env.INTERNAL_TOKEN || '',
  quotaMb: Number(process.env.USER_QUOTA_MB || 1024),
  retentionDays: Number(process.env.RETENTION_DAYS || 7),
  dataRoot: process.env.TOOLS_DATA_ROOT || '/tools-data',
  dataDir: process.env.DATA_DIR || './data',
  /** Local testing only: lets you sign in with any email. Refused on the real domain. */
  devLogin: process.env.DEV_LOGIN === '1' && !(process.env.PORTAL_URL || '').includes('ansaridanish.com'),
  resendKey: process.env.RESEND_API_KEY || '',
  mailFrom: process.env.MAIL_FROM || '',
};

export function toolUrl(slug: string, path = '/') {
  return `${CONFIG.toolsScheme}://${slug}.${CONFIG.toolsDomain}${path}`;
}

export function isAdmin(email?: string | null) {
  return Boolean(email && CONFIG.adminEmails.includes(email.toLowerCase()));
}

/** Only allow redirects back to the portal or one of the tool subdomains. */
export function safeNext(next?: string | null): string {
  if (!next) return '/';
  if (next.startsWith('/') && !next.startsWith('//')) return next;
  try {
    const u = new URL(next);
    const host = u.hostname;
    const portalHost = new URL(CONFIG.portalUrl).hostname;
    if (host === portalHost || host.endsWith(`.${CONFIG.toolsDomain}`)) return u.toString();
  } catch { /* fall through */ }
  return '/';
}

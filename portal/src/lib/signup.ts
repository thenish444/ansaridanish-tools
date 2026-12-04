import 'server-only';
import { CONFIG, isAdmin } from './config';
import { getUser, upsertUser, type User } from './db';
import type { Identity } from './entra';

/** First sign-in creates the account. Admins and AUTO_APPROVE_EMAILS start approved; everyone else waits. */
export async function signInUser(id: Identity): Promise<User> {
  const isNew = !getUser(id.id);
  const approved = isAdmin(id.email) || CONFIG.autoApprove.includes(id.email);
  const u = upsertUser(id, approved ? 'approved' : 'pending');
  if (isNew && u.status === 'pending') void notifyAdmins(u);
  return u;
}

async function notifyAdmins(u: User) {
  if (!CONFIG.resendKey || !CONFIG.mailFrom || !CONFIG.adminEmails.length) return;
  try {
    await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${CONFIG.resendKey}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        from: CONFIG.mailFrom, to: CONFIG.adminEmails,
        subject: `Tools: ${u.email} is waiting for approval`,
        text: `${u.name || u.email} (${u.email}) signed up for the tools.\n\nApprove or block: ${CONFIG.portalUrl}/admin`,
      }),
    });
  } catch { /* email is best-effort */ }
}

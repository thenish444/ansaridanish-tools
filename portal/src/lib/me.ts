import 'server-only';
import { CONFIG } from './config';
import { keyRows, type User } from './db';
import { usage } from './usage';
import { readiness, TOOLS } from './tools';
import { ALL_FIELDS } from './catalog';

export function meSummary(u: User & { admin: boolean }) {
  const rows = keyRows(u.id);
  const have = new Set(rows.map((r) => r.name));
  const use = usage(u.id);
  return {
    user: { id: u.id, email: u.email, name: u.name, status: u.status, admin: u.admin, created_at: u.created_at },
    keys: rows.map((r) => {
      const f = ALL_FIELDS.find((x) => x.name === r.name);
      return { name: r.name, updated_at: r.updated_at, tested_at: r.tested_at, test_ok: r.test_ok, test_message: r.test_message, secret: f?.secret ?? true };
    }),
    usage: { bytes: use.bytes, byTool: use.byTool, quotaBytes: CONFIG.quotaMb * 1024 * 1024 },
    limits: { quotaMb: CONFIG.quotaMb, retentionDays: CONFIG.retentionDays },
    tools: TOOLS.map((t) => ({ slug: t.slug, ...readiness(t, have) })),
  };
}

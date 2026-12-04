import { handle, json, requireUser } from '@/lib/http';
import { userKeys } from '@/lib/db';
import { LLM_FIELDS } from '@/lib/catalog';

/** For the Creative Analyzer, which calls the AI provider straight from the browser. Same-origin only. */
export const GET = handle(async () => {
  const u = await requireUser({ approved: true });
  const k = userKeys(u.id);
  return json(Object.fromEntries(LLM_FIELDS.filter((n) => k[n]).map((n) => [n, k[n]])));
});

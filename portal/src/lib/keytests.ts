import 'server-only';

/** Cheap read-only calls that tell whether a key works. Nothing is generated or billed. */
type Result = { ok: boolean; message: string; detail?: string[] };

async function get(url: string, headers: Record<string, string> = {}, init: RequestInit = {}) {
  const r = await fetch(url, { headers, cache: 'no-store', signal: AbortSignal.timeout(15_000), ...init });
  let body: unknown = null;
  try { body = await r.json(); } catch { /* not json */ }
  return { status: r.status, ok: r.ok, body: body as Record<string, unknown> | null };
}

function errMsg(body: Record<string, unknown> | null, fallback: string) {
  const e = body?.error as Record<string, unknown> | string | undefined;
  if (typeof e === 'string') return e;
  return String(e?.message || body?.message || fallback).slice(0, 240);
}

export async function testService(id: string, k: Record<string, string>): Promise<Result> {
  try {
    switch (id) {
      case 'gemini': {
        const r = await get(`https://generativelanguage.googleapis.com/v1beta/models?pageSize=100&key=${encodeURIComponent(k.GEMINI_API_KEY)}`);
        if (!r.ok) return { ok: false, message: `Google rejected the key: ${errMsg(r.body, String(r.status))}` };
        const models = ((r.body?.models as { name: string }[]) || []).map((m) => m.name.replace('models/', ''));
        const img = models.some((m) => m.includes('image'));
        return { ok: true, message: `Key works. ${models.length} models available${img ? ', including image models' : ''}. Image and video generation also need billing on the project.` };
      }
      case 'openai': {
        const r = await get('https://api.openai.com/v1/models', { authorization: `Bearer ${k.OPENAI_API_KEY}` });
        if (!r.ok) return { ok: false, message: `OpenAI rejected the key: ${errMsg(r.body, String(r.status))}` };
        const ids = ((r.body?.data as { id: string }[]) || []).map((m) => m.id);
        return { ok: true, message: `Key works.${ids.some((x) => x.startsWith('gpt-image')) ? ' GPT Image is available.' : ' GPT Image is not listed for this key yet; it may need organisation verification.'}` };
      }
      case 'anthropic': {
        const r = await get('https://api.anthropic.com/v1/models', { 'x-api-key': k.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' });
        return r.ok ? { ok: true, message: 'Key works.' } : { ok: false, message: `Anthropic rejected the key: ${errMsg(r.body, String(r.status))}` };
      }
      case 'byteplus': {
        // Looking up a task that doesn't exist: 401/403 means a bad key, anything else means the key was accepted.
        const r = await get('https://ark.ap-southeast.bytepluses.com/api/v3/contents/generations/tasks/cgt-00000000000000-test', { authorization: `Bearer ${k.ARK_API_KEY}` });
        if (r.status === 401 || r.status === 403) return { ok: false, message: `BytePlus rejected the key: ${errMsg(r.body, String(r.status))}` };
        return { ok: true, message: 'Key accepted. Make sure Seedance is activated in ModelArk with a resource pack or pay-as-you-go.' };
      }
      case 'fal': {
        const r = await get('https://queue.fal.run/fal-ai/fast-sdxl/requests/00000000-0000-0000-0000-000000000000/status', { authorization: `Key ${k.FAL_KEY}` });
        if (r.status === 401 || r.status === 403) return { ok: false, message: `fal.ai rejected the key: ${errMsg(r.body, String(r.status))}` };
        return { ok: true, message: 'Key accepted.' };
      }
      case 'removebg': {
        const r = await get('https://api.remove.bg/v1.0/account', { 'x-api-key': k.REMOVE_BG_API_KEY });
        if (!r.ok) return { ok: false, message: `remove.bg rejected the key: ${errMsg(r.body, String(r.status))}` };
        const credits = (r.body?.data as { attributes?: { credits?: { total?: number }; api?: { free_calls?: number } } })?.attributes;
        return { ok: true, message: `Key works. Credits: ${credits?.credits?.total ?? 0}, free previews left: ${credits?.api?.free_calls ?? 0}.` };
      }
      case 'meta': {
        const r = await get(`https://graph.facebook.com/v26.0/me/adaccounts?fields=name,account_id,currency,account_status&limit=100&access_token=${encodeURIComponent(k.META_ACCESS_TOKEN)}`);
        if (!r.ok) return { ok: false, message: `Meta rejected the token: ${errMsg(r.body, String(r.status))}` };
        const accts = (r.body?.data as { name: string; account_id: string; currency: string }[]) || [];
        if (!accts.length) return { ok: false, message: 'The token works but can see no ad accounts. Give it access to at least one ad account.' };
        return { ok: true, message: `Token works and can see ${accts.length} ad account${accts.length === 1 ? '' : 's'}. Copy the IDs you want into "Ad account IDs".`, detail: accts.map((a) => `act_${a.account_id}  ${a.name} (${a.currency})`) };
      }
      case 'google-ads': {
        const need = ['GOOGLE_ADS_DEVELOPER_TOKEN', 'GOOGLE_ADS_CLIENT_ID', 'GOOGLE_ADS_CLIENT_SECRET', 'GOOGLE_ADS_REFRESH_TOKEN'].filter((n) => !k[n]);
        if (need.length) return { ok: false, message: `Fill in ${need.length} more field${need.length === 1 ? '' : 's'} first.` };
        const t = await get('https://oauth2.googleapis.com/token', { 'content-type': 'application/x-www-form-urlencoded' }, {
          method: 'POST',
          body: new URLSearchParams({ client_id: k.GOOGLE_ADS_CLIENT_ID, client_secret: k.GOOGLE_ADS_CLIENT_SECRET, refresh_token: k.GOOGLE_ADS_REFRESH_TOKEN, grant_type: 'refresh_token' }),
        });
        if (!t.ok) return { ok: false, message: `Google sign-in failed: ${String(t.body?.error_description || t.body?.error || t.status)}. Check the client ID, secret and refresh token belong together.` };
        const r = await get('https://googleads.googleapis.com/v26/customers:listAccessibleCustomers', {
          authorization: `Bearer ${t.body?.access_token}`, 'developer-token': k.GOOGLE_ADS_DEVELOPER_TOKEN,
        });
        if (!r.ok) return { ok: false, message: `Google Ads refused: ${errMsg(r.body, String(r.status))}` };
        const ids = ((r.body?.resourceNames as string[]) || []).map((n) => n.split('/')[1].replace(/(\d{3})(\d{3})(\d{4})/, '$1-$2-$3'));
        return { ok: true, message: `Sign-in works. You can reach ${ids.length} account${ids.length === 1 ? '' : 's'} directly (accounts under a manager are reached through the manager ID).`, detail: ids };
      }
      case 'hubspot': {
        const r = await get('https://api.hubapi.com/crm/v3/objects/contacts?limit=1', { authorization: `Bearer ${k.HUBSPOT_TOKEN}` });
        return r.ok ? { ok: true, message: 'Token works and can read contacts.' } : { ok: false, message: `HubSpot refused: ${errMsg(r.body, String(r.status))}` };
      }
      default:
        return { ok: false, message: 'This service has no automatic test. It is checked when the tool first uses it.' };
    }
  } catch (e) {
    return { ok: false, message: `Couldn't reach the service: ${(e as Error).message}` };
  }
}

'use client';
import { useEffect, useMemo, useState } from 'react';
import { GROUPS, SERVICES, type Service, type ToolSlug } from '@/lib/catalog';
import { Notice, Pill } from './ui';
import { when } from '@/lib/format';

type KeyInfo = { name: string; updated_at: string; tested_at: string | null; test_ok: number | null; test_message: string | null };
type Me = { keys: KeyInfo[] };

const TOOL_LABEL: Record<ToolSlug, string> = { studio: 'Creative Studio', feed: 'Feed Optimizer', analytics: 'Analytics Hub', analyzer: 'Creative Analyzer' };

export function KeysManager({ initial }: { initial: Me }) {
  const [me, setMe] = useState<Me>(initial);
  const [filter, setFilter] = useState<ToolSlug | 'all'>('all');
  const saved = useMemo(() => new Map(me.keys.map((k) => [k.name, k])), [me]);

  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView({ block: 'start' });
  }, []);

  const shown = SERVICES.filter((s) => filter === 'all' || s.tools.includes(filter));
  const groups = (Object.keys(GROUPS) as Service['group'][]).filter((g) => shown.some((s) => s.group === g));

  return (
    <div className="space-y-8">
      <div className="max-w-3xl">
        <h1 className="text-3xl font-semibold tracking-tight">Your keys</h1>
        <p className="mt-2 text-[16px] leading-relaxed text-ink-2">Add only the services you want to use. Each key is encrypted on this server, used only for your own requests, and never shown again after you save it. Remove any key at any time.</p>
      </div>

      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Show keys for">
        <span className="mr-1 text-[14px] font-semibold">Show keys for:</span>
        {(['all', 'studio', 'feed', 'analytics', 'analyzer'] as const).map((t) => (
          <button key={t} type="button" className="chip" aria-pressed={filter === t} onClick={() => setFilter(t)}>{t === 'all' ? 'All tools' : TOOL_LABEL[t]}</button>
        ))}
      </div>

      {groups.map((g) => (
        <section key={g} aria-labelledby={`g-${g}`} className="space-y-4">
          <div className="max-w-3xl">
            <h2 id={`g-${g}`} className="text-xl font-semibold">{GROUPS[g].title}</h2>
            <p className="mt-1 text-[14px] leading-relaxed text-ink-2">{GROUPS[g].intro}</p>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            {shown.filter((s) => s.group === g).map((s) => <ServiceCard key={s.id} s={s} saved={saved} onChange={setMe} />)}
          </div>
        </section>
      ))}

      <DangerZone hasKeys={me.keys.length > 0} onChange={setMe} />
    </div>
  );
}

function status(s: Service, saved: Map<string, KeyInfo>) {
  const required = s.fields.filter((f) => !f.optional);
  const have = s.fields.filter((f) => saved.has(f.name));
  if (!have.length) return { tone: 'neutral' as const, label: 'Not added' };
  if (required.some((f) => !saved.has(f.name))) return { tone: 'ok' as const, label: 'Incomplete' };
  const first = saved.get(have[0].name)!;
  if (first.test_ok === 1) return { tone: 'good' as const, label: 'Works' };
  if (first.test_ok === 0) return { tone: 'bad' as const, label: 'Test failed' };
  return { tone: 'signal' as const, label: s.testable ? 'Saved, not tested' : 'Saved' };
}

function ServiceCard({ s, saved, onChange }: { s: Service; saved: Map<string, KeyInfo>; onChange: (m: Me) => void }) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<'' | 'save' | 'test' | 'remove'>('');
  const [result, setResult] = useState<{ ok: boolean; message: string; detail?: string[] } | null>(null);
  const [error, setError] = useState('');
  const st = status(s, saved);
  const anySaved = s.fields.some((f) => saved.has(f.name));
  const lastTest = s.fields.map((f) => saved.get(f.name)).find((k) => k?.tested_at);

  async function call(url: string, init: RequestInit) {
    const r = await fetch(url, { ...init, headers: { 'content-type': 'application/json' } });
    const j = await r.json().catch(() => ({}));
    if (r.status === 401) { window.location.assign('/signin?next=/keys'); throw new Error('Please sign in again.'); }
    if (!r.ok) throw new Error(j.error || `HTTP ${r.status}`);
    return j;
  }

  async function test() {
    setBusy('test'); setError(''); setResult(null);
    try { setResult(await call('/api/keys/test', { method: 'POST', body: JSON.stringify({ service: s.id }) })); onChange(await call('/api/me', { method: 'GET' })); }
    catch (e) { setError((e as Error).message); }
    setBusy('');
  }

  async function save() {
    const set = Object.fromEntries(Object.entries(values).filter(([, v]) => v.trim()));
    if (!Object.keys(set).length) { setError('Paste a value first.'); return; }
    setBusy('save'); setError(''); setResult(null);
    try {
      onChange(await call('/api/keys', { method: 'PUT', body: JSON.stringify({ set }) }));
      setValues({});
      const complete = s.fields.filter((f) => !f.optional).every((f) => set[f.name] || saved.has(f.name));
      if (s.testable && complete) { setBusy(''); await test(); return; }
    } catch (e) { setError((e as Error).message); }
    setBusy('');
  }

  async function remove() {
    if (!confirm(`Remove your ${s.name} details from this server?`)) return;
    setBusy('remove'); setError(''); setResult(null);
    try { onChange(await call('/api/keys', { method: 'PUT', body: JSON.stringify({ remove: s.fields.map((f) => f.name) }) })); }
    catch (e) { setError((e as Error).message); }
    setBusy('');
  }

  return (
    <article id={s.id} className="card scroll-mt-6 p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="text-[17px] font-semibold">{s.name}</h3>
        <Pill tone={st.tone}>{st.label}</Pill>
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {s.tools.map((t) => <span key={t} className="rounded-md bg-inset px-2 py-0.5 text-[12px] font-medium text-ink-2">{TOOL_LABEL[t]}</span>)}
      </div>
      <p className="mt-3 text-[14px] leading-relaxed text-ink-2">{s.usedFor}</p>

      <details className="mt-4 rounded-xl bg-inset p-4" open={!anySaved}>
        <summary className="cursor-pointer text-[14px] font-semibold">How to get {s.fields.length > 1 ? 'these' : 'this key'}</summary>
        <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-[14px] leading-relaxed text-ink-2">
          {s.steps.map((x) => <li key={x}>{x}</li>)}
        </ol>
        <a className="btn btn-secondary mt-3 !min-h-[40px]" href={s.link.url} target="_blank" rel="noreferrer">{s.link.label} ↗</a>
        <p className="mt-3 text-[13px] text-muted"><strong>Cost:</strong> {s.cost}</p>
      </details>

      <form className="mt-4 space-y-3" onSubmit={(e) => { e.preventDefault(); void save(); }}>
        {s.fields.map((f) => {
          const has = saved.has(f.name);
          const v = values[f.name] || '';
          const bad = v && f.pattern && !new RegExp(f.pattern).test(v.trim());
          return (
            <div key={f.name}>
              <label className="label" htmlFor={`${s.id}-${f.name}`}>{f.label}{f.optional && <span className="font-normal text-muted"> (optional)</span>}</label>
              <input
                id={`${s.id}-${f.name}`} className="input font-mono !text-[15px]" autoComplete="off" spellCheck={false}
                type={f.secret ? 'password' : 'text'} value={v}
                placeholder={has ? (f.secret ? 'Saved. Paste a new value to replace it.' : 'Saved. Type to replace it.') : f.placeholder || ''}
                onChange={(e) => setValues((x) => ({ ...x, [f.name]: e.target.value }))}
              />
              {f.help && <p className="mt-1 text-[13px] text-muted">{f.help}</p>}
              {bad && <p className="mt-1 text-[13px] text-ok">{f.patternHint} Check you copied the whole value.</p>}
            </div>
          );
        })}
        {error && <Notice tone="error">{error}</Notice>}
        {result && (
          <Notice tone={result.ok ? 'info' : 'error'}>
            <span className="font-semibold">{result.ok ? '✓ ' : '✗ '}</span>{result.message}
            {result.detail && result.detail.length > 0 && (
              <ul className="mt-2 max-h-48 space-y-0.5 overflow-auto font-mono text-[13px]">{result.detail.map((d) => <li key={d} className="select-all">{d}</li>)}</ul>
            )}
          </Notice>
        )}
        {!result && lastTest?.test_message && (
          <p className={`text-[13px] ${lastTest.test_ok ? 'text-good' : 'text-bad'}`}>Last test {when(lastTest.tested_at)}: {lastTest.test_message}</p>
        )}
        {s.testNote && <p className="text-[13px] text-muted">{s.testNote}</p>}
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-primary" type="submit" disabled={!!busy}>{busy === 'save' ? 'Saving…' : s.testable ? 'Save and test' : 'Save'}</button>
          {s.testable && anySaved && <button className="btn btn-secondary" type="button" disabled={!!busy} onClick={test}>{busy === 'test' ? 'Testing…' : 'Test again'}</button>}
          {anySaved && <button className="btn btn-secondary" type="button" disabled={!!busy} onClick={remove}>{busy === 'remove' ? 'Removing…' : 'Remove'}</button>}
        </div>
      </form>
    </article>
  );
}

function DangerZone({ hasKeys, onChange }: { hasKeys: boolean; onChange: (m: Me) => void }) {
  if (!hasKeys) return null;
  return (
    <section className="card border-bad/30 p-5 sm:p-6">
      <h2 className="text-lg font-semibold">Remove all keys</h2>
      <p className="mt-1 text-[14px] text-ink-2">Deletes every key you have saved here. The tools will stop working until you add them again.</p>
      <button className="btn btn-secondary mt-3" type="button" onClick={async () => {
        if (!confirm('Remove every saved key?')) return;
        const r = await fetch('/api/keys', { method: 'DELETE' });
        if (r.ok) onChange(await r.json());
      }}>Remove all keys</button>
    </section>
  );
}

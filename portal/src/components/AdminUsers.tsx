'use client';
import { useCallback, useEffect, useState } from 'react';
import { Notice, Pill } from './ui';
import { mb, when } from '@/lib/format';

type U = { id: string; email: string; name: string; status: 'pending' | 'approved' | 'blocked'; reason: string; created_at: string; last_seen: string; keys: number; bytes: number };

export function AdminUsers() {
  const [users, setUsers] = useState<U[] | null>(null);
  const [error, setError] = useState('');
  const [nonce, setNonce] = useState(0);
  const reload = useCallback(() => setNonce((n) => n + 1), []);

  useEffect(() => {
    let live = true;
    fetch('/api/admin/users', { cache: 'no-store' }).then((r) => r.json()).then((j) => { if (live) { if (j.error) setError(j.error); else setUsers(j.users); } });
    return () => { live = false; };
  }, [nonce]);

  async function act(id: string, body: Record<string, unknown>) {
    const r = await fetch('/api/admin/users', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id, ...body }) });
    const j = await r.json();
    if (!r.ok) setError(j.error); else reload();
  }

  const pending = users?.filter((u) => u.status === 'pending').length || 0;
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">People</h1>
        <p className="mt-2 text-[15px] text-ink-2">{users ? `${users.length} accounts, ${pending} waiting for approval.` : 'Loading…'}</p>
      </div>
      {error && <Notice tone="error">{error}</Notice>}
      <div className="space-y-3">
        {users?.map((u) => (
          <article key={u.id} className="card flex flex-wrap items-start justify-between gap-4 p-4 sm:p-5">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-semibold">{u.name || u.email}</p>
                <Pill tone={u.status === 'approved' ? 'good' : u.status === 'pending' ? 'ok' : 'bad'}>{u.status}</Pill>
              </div>
              <p className="text-[14px] text-ink-2">{u.email}</p>
              {u.reason && <p className="mt-2 max-w-xl rounded-lg bg-inset px-3 py-2 text-[14px]">&ldquo;{u.reason}&rdquo;</p>}
              <p className="mt-2 text-[13px] text-muted">Joined {when(u.created_at)} · last seen {when(u.last_seen)} · {u.keys} keys · {mb(u.bytes)}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {u.status !== 'approved' && <button className="btn btn-primary" onClick={() => act(u.id, { status: 'approved' })}>Approve</button>}
              {u.status !== 'blocked' && <button className="btn btn-secondary" onClick={() => act(u.id, { status: 'blocked' })}>Block</button>}
              <button className="btn btn-secondary" onClick={() => { if (confirm(`Delete ${u.email} and their keys?`)) void act(u.id, { remove: true }); }}>Delete</button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

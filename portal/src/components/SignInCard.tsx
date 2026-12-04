'use client';
import { useState } from 'react';
import { startSignIn } from '@/lib/msal';
import { Notice } from './ui';

export function SignInCard({ clientId, authority, next, devLogin }: { clientId: string; authority: string; next: string; devLogin: boolean }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [email, setEmail] = useState('');
  const configured = Boolean(clientId && authority);

  return (
    <section className="card p-6 sm:p-8">
      <h1 className="text-2xl font-semibold tracking-tight">Sign in to the tools</h1>
      <p className="mt-2 text-[15px] text-ink-2">Free to use with your own API keys.</p>
      <div className="mt-6 space-y-3">
        {error && <Notice tone="error">{error}</Notice>}
        {!configured && <Notice tone="warn">Sign-in is not configured on this server yet (ENTRA_CLIENT_ID and ENTRA_AUTHORITY).</Notice>}
        <button type="button" className="btn btn-primary w-full" disabled={busy || !configured} onClick={async () => {
          setBusy(true); setError('');
          try { await startSignIn(clientId, authority, next); } catch (e) { setError(`Couldn't open sign-in: ${(e as Error).message}`); setBusy(false); }
        }}>{busy ? 'Opening sign-in…' : 'Continue with Google, LinkedIn, Facebook or email'}</button>
      </div>
      {devLogin && (
        <form className="mt-6 space-y-2 border-t border-line pt-5" onSubmit={async (e) => {
          e.preventDefault();
          const r = await fetch('/api/session/dev', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email }) });
          const j = await r.json();
          if (!r.ok) { setError(j.error); return; }
          window.location.assign(j.status === 'approved' ? next : '/pending');
        }}>
          <label className="label" htmlFor="dev-email">Local test sign-in</label>
          <input id="dev-email" className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          <button className="btn btn-secondary w-full" type="submit">Sign in for testing</button>
        </form>
      )}
    </section>
  );
}

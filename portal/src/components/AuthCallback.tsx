'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { msal } from '@/lib/msal';
import { Notice } from './ui';

export function AuthCallback({ clientId, authority }: { clientId: string; authority: string }) {
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const p = await msal(clientId, authority);
        const result = await p.handleRedirectPromise();
        const token = result?.idToken;
        if (!token) { window.location.replace('/signin'); return; }
        const r = await fetch('/api/session', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ idToken: token }) });
        const j = await r.json();
        if (!r.ok) throw new Error(j.error || `HTTP ${r.status}`);
        let next = '/';
        try { next = sessionStorage.getItem('tools_next') || '/'; sessionStorage.removeItem('tools_next'); } catch { /* ignore */ }
        window.location.replace(j.status === 'approved' ? next : '/pending');
      } catch (e) {
        setError((e as Error).message);
      }
    })();
  }, [clientId, authority]);

  return (
    <div className="mx-auto max-w-md py-10 text-center">
      {error ? (
        <div className="space-y-4 text-left">
          <Notice tone="error">Sign-in didn&apos;t finish: {error}</Notice>
          <Link href="/signin" className="btn btn-primary">Try again</Link>
        </div>
      ) : (
        <p className="text-[16px] text-ink-2" role="status">Signing you in…</p>
      )}
    </div>
  );
}

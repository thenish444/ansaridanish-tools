'use client';

export function SignOutButton({ className = 'inline-flex min-h-[44px] items-center rounded-lg px-3 text-ink-2 hover:bg-inset hover:text-ink' }: { className?: string }) {
  return (
    <button type="button" className={className} onClick={async () => {
      await fetch('/api/logout', { method: 'POST' }).catch(() => {});
      try { sessionStorage.clear(); } catch { /* ignore */ }
      window.location.assign('/');
    }}>Sign out</button>
  );
}

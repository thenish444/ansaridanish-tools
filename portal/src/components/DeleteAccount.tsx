'use client';

export function DeleteAccount() {
  return (
    <section className="card p-5 sm:p-6">
      <h2 className="text-lg font-semibold">Delete account</h2>
      <p className="mt-1 text-[14px] leading-relaxed text-ink-2">Deletes your account and every saved key straight away. Files in the tools are removed by the regular clean-up within 7 days. You can sign up again later.</p>
      <button type="button" className="btn btn-secondary mt-3 !text-bad" onClick={async () => {
        if (!confirm('Delete your account and all saved keys? This can\'t be undone.')) return;
        const r = await fetch('/api/me', { method: 'DELETE' });
        if (r.ok) window.location.assign('/');
      }}>Delete my account</button>
    </section>
  );
}

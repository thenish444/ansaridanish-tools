import Link from 'next/link';
import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/session';
import { meSummary } from '@/lib/me';
import { TOOLS } from '@/lib/tools';
import { mb, when } from '@/lib/format';
import { DeleteAccount } from '@/components/DeleteAccount';
import { SignOutButton } from '@/components/SignOutButton';

export const metadata = { title: 'Account' };

export default async function Account() {
  const u = await currentUser();
  if (!u) redirect('/signin?next=/account');
  const me = meSummary(u);
  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-3xl font-semibold tracking-tight">Account</h1>
      <section className="card p-5 sm:p-6">
        <dl className="grid grid-cols-[120px_1fr] gap-y-2 text-[15px]">
          <dt className="text-muted">Name</dt><dd>{u.name || '–'}</dd>
          <dt className="text-muted">Email</dt><dd>{u.email}</dd>
          <dt className="text-muted">Status</dt><dd className="capitalize">{u.status}{u.admin ? ' (admin)' : ''}</dd>
          <dt className="text-muted">Joined</dt><dd>{when(u.created_at)}</dd>
          <dt className="text-muted">Keys saved</dt><dd>{me.keys.length} <Link className="ml-2 text-signal underline" href="/keys">Manage</Link></dd>
        </dl>
        <div className="mt-4"><SignOutButton className="btn btn-secondary" /></div>
      </section>
      <section className="card p-5 sm:p-6">
        <h2 className="text-lg font-semibold">Storage: {mb(me.usage.bytes)} of {mb(me.usage.quotaBytes)}</h2>
        <ul className="mt-3 space-y-1 text-[15px] text-ink-2">
          {TOOLS.filter((t) => t.slug in me.usage.byTool).map((t) => <li key={t.slug} className="flex justify-between"><span>{t.name}</span><span>{mb(me.usage.byTool[t.slug] || 0)}</span></li>)}
        </ul>
        <p className="mt-3 text-[14px] text-muted">Files are deleted {me.limits.retentionDays} days after they&apos;re created. To free space sooner, delete projects inside each tool.</p>
      </section>
      <DeleteAccount />
    </div>
  );
}

import Link from 'next/link';
import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/session';
import { PendingForm } from '@/components/PendingForm';
import { SignOutButton } from '@/components/SignOutButton';

export const metadata = { title: 'Waiting for approval' };

export default async function Pending() {
  const u = await currentUser();
  if (!u) redirect('/signin');
  if (u.status === 'approved' || u.admin) redirect('/');
  const blocked = u.status === 'blocked';
  return (
    <div className="mx-auto max-w-xl space-y-6">
      <section className="card p-6 sm:p-8">
        <p className="font-mono text-[13px] uppercase tracking-wide text-signal">{blocked ? 'Account turned off' : 'Almost there'}</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">{blocked ? 'This account can\'t use the tools' : `Thanks, ${u.name || u.email}. Your account is waiting for approval.`}</h1>
        {blocked ? (
          <p className="mt-3 text-[15px] leading-relaxed text-ink-2">If you think this is a mistake, write to <a className="text-signal underline" href="mailto:hi@ansaridanish.com">hi@ansaridanish.com</a>.</p>
        ) : (
          <>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-2">The test server is shared, so new accounts are approved by hand, usually within a day. Refresh this page later, or come back to <strong>tools.ansaridanish.com</strong>; you will go straight in once approved.</p>
            <PendingForm initial={u.reason} />
          </>
        )}
      </section>
      <section className="card p-6">
        <h2 className="text-lg font-semibold">While you wait</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] text-ink-2">
          <li>Read <Link className="text-signal underline" href="/guide">how the tools work</Link> and which API keys each one needs.</li>
          <li>Get a free Gemini key at <a className="text-signal underline" href="https://aistudio.google.com/apikey">aistudio.google.com/apikey</a>. It is the one key that works in all the AI tools.</li>
          <li>Prefer your own server? Every tool is open source on <a className="text-signal underline" href="https://github.com/thenish444">GitHub</a> and runs with Docker.</li>
        </ul>
        <div className="mt-4"><SignOutButton className="btn btn-secondary" /></div>
      </section>
    </div>
  );
}

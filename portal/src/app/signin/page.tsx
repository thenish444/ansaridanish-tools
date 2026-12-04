import { redirect } from 'next/navigation';
import { CONFIG, safeNext } from '@/lib/config';
import { currentUser } from '@/lib/session';
import { SignInCard } from '@/components/SignInCard';

export const metadata = { title: 'Sign in' };

export default async function SignIn({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const next = safeNext((await searchParams).next);
  const u = await currentUser();
  if (u && (u.status === 'approved' || u.admin)) redirect(next);
  if (u) redirect('/pending');
  return (
    <div className="mx-auto max-w-md">
      <SignInCard clientId={CONFIG.entraClientId} authority={CONFIG.entraAuthority} next={next} devLogin={CONFIG.devLogin} />
      <div className="mt-6 space-y-3 text-[14px] leading-relaxed text-ink-2">
        <p><strong className="text-ink">What happens next:</strong> you choose Google, LinkedIn, Facebook or an email code on the next page. It is the same account as ansaridanish.com.</p>
        <p>New accounts are reviewed before the tools open, usually within a day. You will see the status straight after signing in.</p>
        <p>We only receive your name and email address. Your ad accounts and API keys are never shared with anyone.</p>
      </div>
    </div>
  );
}

import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/session';
import { meSummary } from '@/lib/me';
import { KeysManager } from '@/components/KeysManager';

export const metadata = { title: 'Your keys' };

export default async function Keys() {
  const u = await currentUser();
  if (!u) redirect('/signin?next=/keys');
  if (u.status !== 'approved' && !u.admin) redirect('/pending');
  return <KeysManager initial={meSummary(u)} />;
}

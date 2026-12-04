import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/session';
import { AdminUsers } from '@/components/AdminUsers';

export const metadata = { title: 'Admin' };

export default async function Admin() {
  const u = await currentUser();
  if (!u?.admin) redirect('/');
  return <AdminUsers />;
}

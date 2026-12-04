import { CONFIG } from '@/lib/config';
import { AuthCallback } from '@/components/AuthCallback';

export const metadata = { title: 'Signing in' };

export default function Auth() {
  return <AuthCallback clientId={CONFIG.entraClientId} authority={CONFIG.entraAuthority} />;
}

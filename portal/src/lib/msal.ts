'use client';
import { PublicClientApplication } from '@azure/msal-browser';

let ready: Promise<PublicClientApplication> | null = null;

export function msal(clientId: string, authority: string) {
  if (!ready) {
    ready = (async () => {
      const p = new PublicClientApplication({
        auth: {
          clientId,
          authority,
          knownAuthorities: [new URL(authority).host],
          redirectUri: `${window.location.origin}/auth`,
          postLogoutRedirectUri: `${window.location.origin}/`,
        },
        cache: { cacheLocation: 'sessionStorage' },
      });
      await p.initialize();
      return p;
    })();
  }
  return ready;
}

export async function startSignIn(clientId: string, authority: string, next: string) {
  try { sessionStorage.setItem('tools_next', next); } catch { /* storage blocked */ }
  const p = await msal(clientId, authority);
  await p.loginRedirect({ scopes: ['openid', 'profile', 'email'] });
}

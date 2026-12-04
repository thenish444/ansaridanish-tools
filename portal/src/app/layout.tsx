import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';
import { currentUser } from '@/lib/session';
import { SignOutButton } from '@/components/SignOutButton';

export const metadata: Metadata = {
  title: { default: 'Free marketing tools by Danish Ansari', template: '%s · Tools by Danish Ansari' },
  description: 'Try four open-source marketing tools with your own API keys: AI Ad Creative Studio, Product Feed Optimizer, Ads Analytics Hub and AI Ad Creative Analyzer.',
  icons: { icon: '/icon.svg' },
  robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const u = await currentUser();
  const active = u && (u.status === 'approved' || u.admin);
  return (
    <html lang="en">
      <body className="min-h-screen">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2">Skip to content</a>
        <header className="border-b border-line bg-white/90 backdrop-blur">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <Link href="/" className="flex min-h-[44px] items-center gap-2 font-mono text-[15px] font-semibold">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-ink text-white">d</span>
              danish.ansari<span className="text-muted">/tools</span>
            </Link>
            <nav aria-label="Main" className="flex flex-wrap items-center gap-1 text-[15px]">
              {active && <NavLink href="/">Tools</NavLink>}
              {active && <NavLink href="/keys">Your keys</NavLink>}
              <NavLink href="/guide">Help</NavLink>
              {u?.admin && <NavLink href="/admin">Admin</NavLink>}
              {u ? (
                <>
                  <NavLink href="/account">Account</NavLink>
                  <SignOutButton />
                </>
              ) : (
                <Link href="/signin" className="btn btn-primary ml-1">Sign in</Link>
              )}
            </nav>
          </div>
        </header>
        <main id="main" className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">{children}</main>
        <footer className="border-t border-line">
          <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-3 px-4 py-6 text-[14px] text-muted sm:px-6">
            <span>Built by <a className="font-medium text-ink underline-offset-4 hover:underline" href="https://ansaridanish.com">Danish Ansari</a>. Free and open source (MIT).</span>
            <span className="flex gap-4">
              <Link className="hover:text-ink" href="/guide#privacy">Privacy and keys</Link>
              <a className="hover:text-ink" href="https://github.com/thenish444">GitHub</a>
            </span>
          </div>
        </footer>
      </body>
    </html>
  );
}

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return <Link href={href} className="inline-flex min-h-[44px] items-center rounded-lg px-3 text-ink-2 hover:bg-inset hover:text-ink">{children}</Link>;
}

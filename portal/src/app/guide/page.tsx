import Link from 'next/link';
import { CONFIG } from '@/lib/config';
import { TOOLS } from '@/lib/tools';
import { SERVICES } from '@/lib/catalog';

export const metadata = { title: 'Help' };

const FAQ: [string, React.ReactNode][] = [
  ['Is it really free?', 'Yes. The tools are free and open source. Generation runs on your own API keys, so Google, OpenAI, BytePlus and the rest bill you directly for what you use. There is no subscription here.'],
  ['Which key should I get first?', <>A <a className="text-signal underline" href="https://aistudio.google.com/apikey">Gemini key</a>. It works in Creative Studio (storylines, images and Gemini Omni video), Feed Optimizer (AI copy) and Creative Analyzer. Add BytePlus later for Seedance video.</>],
  ['Why is my account waiting for approval?', 'The test server is shared and has limited disk and processing, so accounts are approved by hand, usually within a day.'],
  ['Why did my files disappear?', `Uploads and generated files are deleted ${CONFIG.retentionDays} days after they're created to keep space free for everyone. Download what you want to keep.`],
  ['"Storage full"', `Each account has ${CONFIG.quotaMb >= 1024 ? `${CONFIG.quotaMb / 1024} GB` : `${CONFIG.quotaMb} MB`}. Delete old projects or generations in the tool to free space; the bar at the top of each tool shows what you use.`],
  ['Can I publish to Meta or Google Merchant Center from here?', 'Not on this test server. You can download every image and feed file. To publish automatically, run the Feed Optimizer on your own server (see below).'],
  ['A tool says my key was rejected', <>Open <Link className="text-signal underline" href="/keys">Your keys</Link>, paste the key again and click Save and test. Most failures are a missing character when copying, or billing not turned on with the provider.</>],
  ['I was sent back to the sign-in page', 'Sessions last 30 days. Signing in again takes one click if you are still signed in to Google, LinkedIn or Facebook.'],
];

export default function Guide() {
  return (
    <div className="grid gap-10 lg:grid-cols-[220px_1fr]">
      <nav aria-label="On this page" className="hidden lg:block">
        <ul className="sticky top-6 space-y-1 text-[14px]">
          {[['start', 'Getting started'], ['tools', 'Tool guides'], ['keys', 'Which keys you need'], ['privacy', 'Privacy and keys'], ['limits', 'Limits'], ['faq', 'Questions'], ['self-host', 'Self-hosting']].map(([id, l]) => (
            <li key={id}><a className="block rounded-lg px-3 py-2 text-ink-2 hover:bg-inset hover:text-ink" href={`#${id}`}>{l}</a></li>
          ))}
        </ul>
      </nav>
      <div className="max-w-3xl space-y-12">
        <section id="start" className="scroll-mt-6">
          <h1 className="text-3xl font-semibold tracking-tight">Help</h1>
          <h2 className="mt-8 text-xl font-semibold">Getting started</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-[15px] leading-relaxed text-ink-2">
            <li><strong className="text-ink">Sign in</strong> with Google, LinkedIn, Facebook or an email code. New accounts are approved by hand, usually within a day.</li>
            <li><strong className="text-ink">Add one AI key</strong> in <Link className="text-signal underline" href="/keys">Your keys</Link>. Every service has step-by-step instructions, a link to the right page, and a cost note.</li>
            <li><strong className="text-ink">Click Save and test.</strong> You&apos;ll see whether the key works and what it can do.</li>
            <li><strong className="text-ink">Open a tool</strong> from the Tools page. A bar at the top of every tool links back here, to your keys and to the tool&apos;s guide.</li>
          </ol>
        </section>

        <section id="tools" className="scroll-mt-6">
          <h2 className="text-xl font-semibold">Tool guides</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {TOOLS.map((t) => (
              <Link key={t.slug} href={`/guide/${t.slug}`} className="card block p-4 hover:border-line-strong">
                <p className="font-semibold">{t.name}</p>
                <p className="mt-1 text-[14px] text-ink-2">{t.tagline}</p>
                <p className="mt-2 text-[13px] text-muted">{t.minutes}</p>
              </Link>
            ))}
          </div>
        </section>

        <section id="keys" className="scroll-mt-6">
          <h2 className="text-xl font-semibold">Which keys you need</h2>
          <div className="mt-4 overflow-x-auto rounded-xl border border-line bg-white">
            <table className="w-full min-w-[560px] text-left text-[14px]">
              <thead className="bg-inset text-[13px] text-ink-2"><tr><th className="p-3">Service</th>{TOOLS.map((t) => <th key={t.slug} className="p-3">{t.name.replace('AI Ad ', '').replace('Product ', '').replace('Ads ', '')}</th>)}</tr></thead>
              <tbody>
                {SERVICES.map((s) => (
                  <tr key={s.id} className="border-t border-line">
                    <td className="p-3"><Link className="font-medium hover:text-signal" href={`/keys#${s.id}`}>{s.name}</Link></td>
                    {TOOLS.map((t) => <td key={t.slug} className="p-3 text-center">{s.tools.includes(t.slug) ? <span aria-label="used">●</span> : <span className="text-line-strong" aria-label="not used">–</span>}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-[13px] text-muted">The Feed Optimizer works without any key; keys add AI copy and background removal. The Analytics Hub shows sample data until you connect an ad account.</p>
        </section>

        <section id="privacy" className="scroll-mt-6">
          <h2 className="text-xl font-semibold">Privacy and keys</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-ink-2">
            <li>Keys are encrypted with AES-256 before they are stored, and are never shown again after you save them, not even to you.</li>
            <li>A key is decrypted only to make a request you asked for, from your own account, to that provider.</li>
            <li>Your uploads and results are stored in a folder only your account can reach, and are deleted after {CONFIG.retentionDays} days.</li>
            <li>The Creative Analyzer sends your creative straight from your browser to the AI provider; it is not stored here.</li>
            <li>Ad account data in the Analytics Hub is read live and cached for 15 minutes, never stored.</li>
            <li>You can remove your keys or delete your account at any time from <Link className="text-signal underline" href="/account">Account</Link>.</li>
          </ul>
        </section>

        <section id="limits" className="scroll-mt-6">
          <h2 className="text-xl font-semibold">Limits on this test server</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-ink-2">
            <li>{CONFIG.quotaMb >= 1024 ? `${CONFIG.quotaMb / 1024} GB` : `${CONFIG.quotaMb} MB`} of storage per account.</li>
            <li>Files and projects are deleted {CONFIG.retentionDays} days after they are created.</li>
            <li>Feed Optimizer reads up to 300 products per store, and doesn&apos;t publish to Meta or Google.</li>
            <li>It&apos;s a small shared server: long videos may queue behind other people&apos;s jobs.</li>
          </ul>
        </section>

        <section id="faq" className="scroll-mt-6">
          <h2 className="text-xl font-semibold">Questions</h2>
          <div className="mt-3 divide-y divide-line rounded-xl border border-line bg-white">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group p-4">
                <summary className="cursor-pointer list-none font-medium">{q}</summary>
                <div className="mt-2 text-[15px] leading-relaxed text-ink-2">{a}</div>
              </details>
            ))}
          </div>
        </section>

        <section id="self-host" className="scroll-mt-6">
          <h2 className="text-xl font-semibold">Self-hosting</h2>
          <p className="mt-3 text-[15px] leading-relaxed text-ink-2">Every tool is MIT licensed and runs on any small server with Docker, without these limits, with publishing turned on, and with your keys in your own environment. Each repository has a README with a one-command setup.</p>
          <ul className="mt-3 space-y-1 text-[15px]">
            {TOOLS.map((t) => <li key={t.slug}><a className="text-signal underline" href={t.repo}>{t.repo.replace('https://', '')}</a></li>)}
          </ul>
          <p className="mt-4 text-[15px] text-ink-2">Stuck on something not covered here? Write to <a className="text-signal underline" href="mailto:hi@ansaridanish.com">hi@ansaridanish.com</a>.</p>
        </section>
      </div>
    </div>
  );
}

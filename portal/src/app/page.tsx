import Link from 'next/link';
import { redirect } from 'next/navigation';
import { CONFIG, toolUrl } from '@/lib/config';
import { currentUser } from '@/lib/session';
import { meSummary } from '@/lib/me';
import { TOOLS } from '@/lib/tools';
import { SERVICES } from '@/lib/catalog';
import { mb } from '@/lib/format';
import { Pill } from '@/components/ui';

export default async function Home() {
  const u = await currentUser();
  if (!u) return <Landing />;
  if (u.status !== 'approved' && !u.admin) redirect('/pending');
  const me = meSummary(u);
  const have = new Set(me.keys.map((k) => k.name));
  const hasAi = ['GEMINI_API_KEY', 'OPENAI_API_KEY', 'ANTHROPIC_API_KEY'].some((k) => have.has(k));
  const tested = me.keys.some((k) => k.test_ok === 1);
  const pct = Math.min(100, Math.round((me.usage.bytes / me.usage.quotaBytes) * 100));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Hi {u.name?.split(' ')[0] || 'there'}</h1>
        <p className="mt-2 max-w-2xl text-[16px] text-ink-2">Four free marketing tools that run on your own API keys. You pay the AI providers directly for what you generate; the tools are free.</p>
      </div>

      <section className="card p-5 sm:p-6" aria-labelledby="start">
        <h2 id="start" className="text-lg font-semibold">Get started in three steps</h2>
        <ol className="mt-4 grid gap-3 sm:grid-cols-3">
          <Step n={1} done={hasAi} title="Add an AI key" href="/keys#gemini" cta="Add a key">One Gemini key works in every AI tool. It takes two minutes at Google AI Studio.</Step>
          <Step n={2} done={tested} title="Test it" href="/keys" cta="Open Your keys">Click Test next to the key. You&apos;ll see straight away whether it works and what it can do.</Step>
          <Step n={3} done={false} title="Open a tool" href="#tools" cta="Pick a tool below">Each tool shows what it still needs. The Ads Analytics Hub works with sample data, no keys needed.</Step>
        </ol>
      </section>

      <section id="tools" aria-labelledby="tools-h" className="space-y-4">
        <h2 id="tools-h" className="text-xl font-semibold">Your tools</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {TOOLS.map((t) => {
            const r = me.tools.find((x) => x.slug === t.slug)!;
            return (
              <article key={t.slug} className="card flex flex-col p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h3 className="text-lg font-semibold">{t.name}</h3>
                  {r.ready ? <Pill tone="good">Ready</Pill> : <Pill tone="ok">Needs a key</Pill>}
                </div>
                <p className="mt-1 text-[15px] font-medium text-ink">{t.tagline}</p>
                <p className="mt-2 text-[14px] leading-relaxed text-ink-2">{t.summary}</p>
                {!r.ready && (
                  <ul className="mt-3 space-y-1 text-[14px] text-ok">
                    {r.missing.map((m) => <li key={m.label}>• {m.label}</li>)}
                  </ul>
                )}
                <p className="mt-3 text-[13px] text-muted">{t.optional}</p>
                <div className="mt-auto flex flex-wrap gap-2 pt-5">
                  <a className="btn btn-primary" href={toolUrl(t.slug)}>Open {t.name.replace('AI Ad ', '').replace('Product ', '')} →</a>
                  <Link className="btn btn-secondary" href={`/guide/${t.slug}`}>How to use it</Link>
                  {!r.ready && <Link className="btn btn-secondary" href={`/keys#${keyAnchor(r.missing[0]?.any[0])}`}>Add key</Link>}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="card p-5 sm:p-6">
          <h2 className="text-lg font-semibold">Your storage</h2>
          <p className="mt-2 text-[15px] text-ink-2">{mb(me.usage.bytes)} of {mb(me.usage.quotaBytes)} used</p>
          <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-inset" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Storage used">
            <div className={`h-full rounded-full ${pct > 90 ? 'bg-bad' : 'bg-ink'}`} style={{ width: `${Math.max(pct, 1)}%` }} />
          </div>
          <p className="mt-3 text-[14px] text-muted">Uploads and generated files are deleted {me.limits.retentionDays} days after they&apos;re created. Download anything you want to keep.</p>
        </div>
        <div className="card p-5 sm:p-6">
          <h2 className="text-lg font-semibold">About this test server</h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[14px] leading-relaxed text-ink-2">
            <li>Your keys are encrypted and only used for your own requests. <Link className="text-signal underline" href="/guide#privacy">How keys are kept</Link></li>
            <li>Publishing to Meta and Google Merchant Center is off here; download instead.</li>
            <li>{CONFIG.quotaMb >= 1024 ? `${CONFIG.quotaMb / 1024} GB` : `${CONFIG.quotaMb} MB`} of storage per account, files kept {me.limits.retentionDays} days.</li>
            <li>Want no limits? Every tool is open source and runs on your own server. <Link className="text-signal underline" href="/guide#self-host">Self-hosting</Link></li>
          </ul>
        </div>
      </section>
    </div>
  );
}

function keyAnchor(name?: string) {
  return SERVICES.find((s) => s.fields.some((f) => f.name === name))?.id || '';
}

function Step({ n, done, title, href, cta, children }: { n: number; done: boolean; title: string; href: string; cta: string; children: React.ReactNode }) {
  return (
    <li className={`rounded-xl border p-4 ${done ? 'border-good/30 bg-good/5' : 'border-line bg-white'}`}>
      <div className="flex items-center gap-2">
        <span className={`grid h-7 w-7 place-items-center rounded-full text-[13px] font-semibold ${done ? 'bg-good text-white' : 'bg-ink text-white'}`}>{done ? '✓' : n}</span>
        <span className="font-semibold">{title}</span>
      </div>
      <p className="mt-2 text-[14px] leading-relaxed text-ink-2">{children}</p>
      {!done && <a className="mt-2 inline-flex min-h-[40px] items-center text-[14px] font-semibold text-signal" href={href}>{cta} →</a>}
    </li>
  );
}

function Landing() {
  return (
    <div className="space-y-12">
      <section className="max-w-3xl">
        <p className="font-mono text-[13px] uppercase tracking-wide text-signal">Free · open source · your own keys</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">Marketing tools you can try in the browser</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-ink-2">Make video and static ads with AI, fix your product feed, see Meta and Google Ads next to real outcomes, and get an honest review of any creative. Sign in, add your own API key, and start. No subscription.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/signin" className="btn btn-primary">Sign in to start</Link>
          <Link href="/guide" className="btn btn-secondary">How it works</Link>
        </div>
      </section>
      <section className="grid gap-4 md:grid-cols-2" aria-label="Tools">
        {TOOLS.map((t) => (
          <article key={t.slug} className="card p-5 sm:p-6">
            <h2 className="text-lg font-semibold">{t.name}</h2>
            <p className="mt-1 text-[15px] font-medium">{t.tagline}</p>
            <p className="mt-2 text-[14px] leading-relaxed text-ink-2">{t.summary}</p>
            <p className="mt-3 text-[13px] text-muted">{t.optional}</p>
            <Link className="mt-3 inline-flex min-h-[40px] items-center text-[14px] font-semibold text-signal" href={`/guide/${t.slug}`}>Read the guide →</Link>
          </article>
        ))}
      </section>
      <section className="card p-6 sm:p-8">
        <h2 className="text-xl font-semibold">How it works</h2>
        <ol className="mt-4 grid gap-4 sm:grid-cols-3">
          {[
            ['Sign in', 'Use Google, LinkedIn, Facebook or an email code. New accounts are approved by hand, usually within a day.'],
            ['Add your keys', 'Paste an API key from Gemini, OpenAI, Claude or the other services. Each one has step-by-step instructions and a Test button.'],
            ['Use the tools', 'Everything runs on your keys, so you pay the providers directly and only for what you use. Download what you make.'],
          ].map(([h, b], i) => (
            <li key={h} className="rounded-xl bg-inset p-4">
              <p className="font-mono text-[13px] text-signal">Step {i + 1}</p>
              <p className="mt-1 font-semibold">{h}</p>
              <p className="mt-1 text-[14px] leading-relaxed text-ink-2">{b}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

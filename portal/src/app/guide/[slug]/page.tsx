import Link from 'next/link';
import { notFound } from 'next/navigation';
import { toolUrl } from '@/lib/config';
import { toolBySlug, TOOLS } from '@/lib/tools';
import { SERVICES } from '@/lib/catalog';
import { currentUser } from '@/lib/session';

export function generateStaticParams() { return TOOLS.map((t) => ({ slug: t.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const t = toolBySlug((await params).slug);
  return { title: t ? `${t.name} guide` : 'Guide' };
}

export default async function ToolGuide({ params }: { params: Promise<{ slug: string }> }) {
  const t = toolBySlug((await params).slug);
  if (!t) notFound();
  const u = await currentUser();
  const keys = SERVICES.filter((s) => s.tools.includes(t.slug));
  return (
    <article className="max-w-3xl space-y-10">
      <header>
        <Link href="/guide" className="text-[14px] text-ink-2 hover:text-ink">← Help</Link>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">{t.name}</h1>
        <p className="mt-2 text-[17px] text-ink-2">{t.summary}</p>
        <div className="mt-5 flex flex-wrap gap-2">
          {u ? <a className="btn btn-primary" href={toolUrl(t.slug)}>Open {t.name}</a> : <Link className="btn btn-primary" href="/signin">Sign in to try it</Link>}
          <a className="btn btn-secondary" href={t.repo}>Source on GitHub</a>
        </div>
      </header>

      <section className="card p-5 sm:p-6">
        <h2 className="text-lg font-semibold">What you need</h2>
        {t.needs.length ? (
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[15px] text-ink-2">{t.needs.map((n) => <li key={n.label}>{n.label}</li>)}</ul>
        ) : <p className="mt-2 text-[15px] text-ink-2">No key is required to start.</p>}
        <p className="mt-3 text-[14px] text-ink-2">{t.optional}</p>
        <p className="mt-3 text-[14px] text-muted"><strong>Time:</strong> {t.minutes}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {keys.map((s) => <Link key={s.id} href={`/keys#${s.id}`} className="rounded-lg bg-inset px-3 py-2 text-[14px] font-medium hover:bg-line">{s.name} →</Link>)}
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold">Step by step</h2>
        <ol className="mt-4 space-y-4">
          {t.steps.map((s, i) => (
            <li key={s.title} className="flex gap-4">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-ink text-[14px] font-semibold text-white">{i + 1}</span>
              <div><p className="font-semibold">{s.title}</p><p className="mt-1 text-[15px] leading-relaxed text-ink-2">{s.body}</p></div>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h2 className="text-xl font-semibold">Tips for better results</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-ink-2">{t.tips.map((x) => <li key={x}>{x}</li>)}</ul>
      </section>

      <section>
        <h2 className="text-xl font-semibold">If something goes wrong</h2>
        <div className="mt-3 divide-y divide-line rounded-xl border border-line bg-white">
          {t.problems.map((p) => (
            <details key={p.q} className="p-4"><summary className="cursor-pointer font-medium">{p.q}</summary><p className="mt-2 text-[15px] leading-relaxed text-ink-2">{p.a}</p></details>
          ))}
        </div>
      </section>

      <section className="rounded-xl bg-signal-soft p-5">
        <h2 className="font-semibold">On this test server</h2>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[14px] leading-relaxed">{t.hostedNotes.map((x) => <li key={x}>{x}</li>)}</ul>
      </section>
    </article>
  );
}

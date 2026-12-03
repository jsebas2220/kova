import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { INFO_PAGES } from "@/lib/content/pages";

export function generateStaticParams() {
  return INFO_PAGES.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(props: PageProps<"/info/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const page = INFO_PAGES.find((p) => p.slug === slug);
  if (!page) return {};
  return { title: page.title, description: page.description, alternates: { canonical: `/info/${slug}` } };
}

export default async function InfoPage(props: PageProps<"/info/[slug]">) {
  const { slug } = await props.params;
  const page = INFO_PAGES.find((p) => p.slug === slug);
  if (!page) notFound();

  const faqLd = page.faq && {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: page.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

  return (
    <div className="container-k grid gap-10 py-12 lg:grid-cols-[240px_1fr]">
      {faqLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />}
      <aside>
        <ul className="space-y-2 text-sm">
          {INFO_PAGES.map((p) => (
            <li key={p.slug}>
              <Link href={`/info/${p.slug}`} className={p.slug === slug ? "font-bold" : "text-neutral-600 hover:text-black"}>{p.title}</Link>
            </li>
          ))}
        </ul>
      </aside>
      <article className="max-w-3xl">
        <h1 className="font-display text-4xl font-extrabold uppercase sm:text-5xl">{page.title}</h1>
        <div className="mt-8 space-y-8 leading-relaxed text-neutral-700">
          {page.sections.map((s, i) => (
            <section key={i}>
              {s.h && <h2 className="mb-2 text-lg font-bold text-black">{s.h}</h2>}
              {s.p.map((t, k) => <p key={k} className="mb-3">{t}</p>)}
            </section>
          ))}
          {page.faq && (
            <div className="divide-y divide-neutral-200 border-y border-neutral-200">
              {page.faq.map((f) => (
                <details key={f.q} className="group py-4">
                  <summary className="cursor-pointer list-none font-semibold text-black">{f.q}</summary>
                  <p className="mt-2">{f.a}</p>
                </details>
              ))}
            </div>
          )}
        </div>
      </article>
    </div>
  );
}

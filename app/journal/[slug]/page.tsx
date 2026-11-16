import type { Metadata } from "next";
import Link from "next/link";
import { SheetPlate } from "@/components/brand/SheetPlate";
import { notFound } from "next/navigation";
import { ClosingCta } from "@/components/ClosingCta";
import { Photo } from "@/components/Photo";
import { Arrow } from "@/components/ui";
import { formatDate, postBySlug, posts } from "@/content/journal";
import { site } from "@/content/site";
import { breadcrumbLd, JsonLd, pageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/journal/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = postBySlug(slug);
  if (!p) return {};
  return pageMetadata({
    title: p.title,
    description: p.dek,
    path: `/journal/${p.slug}`,
    image: `/images/${p.image}.jpg`,
    type: "article",
  });
}

export default async function PostPage({ params }: PageProps<"/journal/[slug]">) {
  const { slug } = await params;
  const p = postBySlug(slug);
  if (!p) notFound();
  const others = posts.filter((x) => x.slug !== p.slug);

  return (
    <>
      <article className="pt-[calc(var(--header-h)+clamp(2.5rem,1.5rem+4vw,6rem))]">
        <header className="shell">
          <nav aria-label="Breadcrumb" className="label text-graphite">
            <ol className="flex gap-2">
              <li>
                <Link href="/journal" className="link-draw">
                  Journal
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>{p.category}</li>
            </ol>
          </nav>
          <h1 className="display mt-8 max-w-[18ch] text-h1">{p.title}</h1>
          <div className="grid-12 mt-10 items-end gap-y-6 border-t border-rule-strong pt-5">
            <p className="col-span-4 max-w-[52ch] text-lede text-graphite md:col-span-7">{p.dek}</p>
            <p className="label col-span-4 flex gap-4 text-graphite md:col-span-4 md:col-start-9 md:justify-end">
              <time dateTime={p.date}>{formatDate(p.date)}</time>
              <span>{p.minutes} min read</span>
            </p>
          </div>
        </header>

        <div className="shell mt-12 md:mt-16">
          <div className="plate aspect-[4/3] md:aspect-[21/9]">
            <Photo k={p.image} sizes="(min-width: 1680px) 1600px, 100vw" preload quality={80} />
          </div>
        </div>

        <div className="shell grid-12 py-[var(--section-y)]">
          <div className="prose-fog col-span-4 max-w-[66ch] text-[1.125rem] leading-[1.7] md:col-span-7 md:col-start-4">
            {p.body.map((block, i) => (
              <div key={i}>
                {block.heading ? <h2>{block.heading}</h2> : null}
                {block.paragraphs.map((para, j) => (
                  <p key={j} className={i === 0 && j === 0 ? "text-lede leading-[1.55]" : undefined}>
                    {para}
                  </p>
                ))}
                {block.figure ? (
                  <SheetPlate id={block.figure.sheet} note={block.figure.note} project className="not-prose my-10" />
                ) : null}
              </div>
            ))}
          </div>
        </div>
      </article>

      <aside aria-labelledby="more-title" className="border-t border-rule">
        <div className="shell py-[clamp(3rem,2rem+4vw,6rem)]">
          <h2 id="more-title" className="label text-graphite">
            More from the journal
          </h2>
          <ul className="mt-6">
            {others.map((o) => (
              <li key={o.slug} className="border-b border-rule first:border-t">
                <Link href={`/journal/${o.slug}`} className="group flex items-center justify-between gap-6 py-6">
                  <span className="heading text-h3">
                    <span className="link-draw">{o.title}</span>
                  </span>
                  <Arrow className="size-5 shrink-0" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </aside>

      <ClosingCta image="marin-headlands" />
      <JsonLd
        data={[
          breadcrumbLd([
            { name: "Journal", path: "/journal" },
            { name: p.title, path: `/journal/${p.slug}` },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "Article",
            headline: p.title,
            description: p.dek,
            datePublished: p.date,
            image: `${site.url}/images/${p.image}.jpg`,
            author: { "@type": "Organization", name: site.name, url: site.url },
            publisher: { "@id": `${site.url}/#studio` },
            mainEntityOfPage: `${site.url}/journal/${p.slug}`,
          },
        ]}
      />
    </>
  );
}

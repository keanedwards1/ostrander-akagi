import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ClosingCta } from "@/components/ClosingCta";
import { Photo } from "@/components/Photo";
import { Arrow, SectionHead } from "@/components/ui";
import { photo } from "@/content/photos";
import { projectBySlug, projects } from "@/content/projects";
import { site } from "@/content/site";
import { breadcrumbLd, JsonLd, pageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = projectBySlug(slug);
  if (!p) return {};
  return pageMetadata({
    title: `${p.name}, ${p.town}`,
    description: `${p.summary} A ${p.type.toLowerCase()} in ${p.town}, Marin County, by ${site.name}.`,
    path: `/work/${p.slug}`,
    image: `/images/${p.hero}.jpg`,
    type: "article",
  });
}

export default async function ProjectPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const p = projectBySlug(slug);
  if (!p) notFound();
  const idx = projects.indexOf(p);
  const next = projects[(idx + 1) % projects.length];

  const facts = [
    ["Location", `${p.town}, Marin County`],
    p.status ? ["Status", `${p.status}, completion ${p.year}`] : ["Completed", String(p.year)],
    ["Type", p.type],
    ["Area", p.area],
    ["Climate", p.climate],
    ["Coordinates", p.coordinates],
  ];

  return (
    <article>
      {/* Full-bleed plate */}
      <header className="on-dark relative isolate flex min-h-[min(100svh,1100px)] flex-col justify-end overflow-hidden bg-basalt text-vellum">
        <div className="absolute inset-0 -z-10">
          <Photo k={p.hero} sizes="100vw" preload quality={80} />
          <div className="absolute inset-x-0 top-0 h-48 bg-[linear-gradient(180deg,rgba(18,18,18,0.45),transparent)]" />
          <div className="absolute inset-x-0 bottom-0 h-2/3 bg-[linear-gradient(0deg,rgba(18,18,18,0.8),transparent)]" />
        </div>
        <div className="shell pb-10 md:pb-14">
          <p className="label text-vellum/85">
            Project {p.number} · {p.town}
          </p>
          <h1 className="display mt-4 text-display">{p.name}</h1>
        </div>
      </header>

      <section className="py-[var(--section-y)]">
        <div className="shell">
          <SectionHead sheet={`P-${p.number}`} title="Project sheet" meta={`${p.town} · ${p.year}`} />
          <div className="grid-12 mt-12 gap-y-14 md:mt-20">
            <div className="col-span-4 md:col-span-7">
              <p className="heading text-h2">{p.summary}</p>
              <div className="mt-10 max-w-[62ch] space-y-5 text-graphite">
                {p.story.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </div>
            <aside className="col-span-4 md:col-span-4 md:col-start-9" aria-label="Project facts">
              {/* Title block */}
              <dl className="border border-rule-strong bg-paper">
                {facts.map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[7.5rem_1fr] gap-3 border-b border-rule px-4 py-3 last:border-b-0">
                    <dt className="label pt-0.5 text-graphite">{k}</dt>
                    <dd className="text-small">{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 text-small text-graphite">{p.programme}.</p>
            </aside>
          </div>
        </div>
      </section>

      {p.gallery.length > 1 && (
      <section aria-label="Gallery" className="pb-[var(--section-y)]">
        <div className="shell grid gap-[var(--col-gap)] md:grid-cols-12">
          {p.gallery.slice(1).map((k, i) => (
            <figure
              key={k}
              className={i === 0 ? "md:col-span-12" : i === 1 ? "md:col-span-7" : "md:col-span-5 md:mt-24"}
            >
              <div className={`plate ${i === 0 ? "aspect-[4/3] md:aspect-[2/1]" : "aspect-[4/5]"}`}>
                <Photo k={k} sizes={i === 0 ? "100vw" : "(min-width: 768px) 58vw, 100vw"} />
              </div>
              <figcaption className="label mt-3 text-graphite">
                Plate {String(i + 2).padStart(2, "0")}: {photo(k).alt.split(/[.,]/)[0]}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
      )}

      <nav aria-label="Next project" className="border-t border-rule">
        <div className="shell">
          <Link href={`/work/${next.slug}`} className="plate-link group grid-12 items-center gap-y-6 py-12 md:py-16">
            <span className="label col-span-4 text-graphite md:col-span-2">Next project</span>
            <span className="heading col-span-4 text-h2 md:col-span-6">
              <span className="link-draw">{next.name}</span>
            </span>
            <span className="col-span-4 flex items-center justify-between gap-6 md:col-span-4">
              <span className="plate block aspect-[3/2] w-40 md:w-56">
                <Photo k={next.cover} sizes="224px" alt="" />
              </span>
              <Arrow className="size-6" />
            </span>
          </Link>
        </div>
      </nav>

      <ClosingCta image="marin-headlands" />
      <JsonLd
        data={[
          breadcrumbLd([
            { name: "Work", path: "/work" },
            { name: p.name, path: `/work/${p.slug}` },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "CreativeWork",
            name: p.name,
            description: p.summary,
            ...(p.status ? {} : { dateCreated: String(p.year) }),
            image: `${site.url}/images/${p.hero}.jpg`,
            creator: { "@id": `${site.url}/#studio` },
            locationCreated: { "@type": "Place", name: `${p.town}, California` },
          },
        ]}
      />
    </article>
  );
}

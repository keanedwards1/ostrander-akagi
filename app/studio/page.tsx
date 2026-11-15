import { ClosingCta } from "@/components/ClosingCta";
import { PageIntro } from "@/components/PageIntro";
import { Photo } from "@/components/Photo";
import { SectionHead } from "@/components/ui";
import { site } from "@/content/site";
import { breadcrumbLd, JsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Studio",
  description:
    "Ostrander Akagi is a small residential architecture studio in Sausalito, California. Meet the team and the principles behind our houses in Marin County.",
  path: "/studio",
  image: "/images/studio-interior.jpg",
});

/** Placeholder team for the invented studio. */
const people = [
  { name: "Maren Ostrander", role: "Founding principal, Architect" },
  { name: "Theo Akagi", role: "Founding principal, Architect" },
  { name: "Lucía Ferreira", role: "Associate, Project architect" },
  { name: "Dev Raman", role: "Project architect" },
  { name: "Ines Calder", role: "Interiors lead" },
  { name: "Sam Whitlock", role: "Designer" },
  { name: "June Park", role: "Designer" },
  { name: "Owen Leary", role: "Construction administration" },
  { name: "Rosa Mendel", role: "Studio manager" },
];

const values = [
  ["Feasibility first", "Surveys, soils and zoning review are complete before design starts, and sun and wind are recorded in two seasons."],
  ["Few materials, well made", "We use a short list of materials and detail each one carefully, so it ages well in Marin’s weather."],
  ["Small on purpose", "Nine people working on a handful of houses at a time. A principal leads every project."],
  ["Built to stay", "We choose durable assemblies and details that can be repaired, so a house can outlast its first owners."],
];

export default function StudioPage() {
  return (
    <>
      <PageIntro
        sheet="A-100"
        eyebrow="Studio"
        meta={`Sausalito · Est. ${site.founded}`}
        title="Nine people, a few houses at a time."
        lede="We are architects and designers in Sausalito, working across Marin and San Francisco. One of the two founders leads every project."
        image="studio-interior"
      />

      <section aria-labelledby="values-title" className="py-[var(--section-y)]">
        <div className="shell">
          <SectionHead sheet="A-110" title="Principles" />
          <h2 id="values-title" className="heading mt-12 max-w-[18ch] text-h2 md:mt-20">
            How we work.
          </h2>
          <ol className="mt-14 grid gap-x-[var(--col-gap)] gap-y-10 border-t border-rule-strong pt-8 md:grid-cols-4">
            {values.map(([t, d], i) => (
              <li key={t}>
                <p className="label text-graphite tabular">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="heading mt-3 text-h3">{t}</h3>
                <p className="mt-3 text-small text-graphite">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="people-title" className="pb-[var(--section-y)]">
        <div className="shell grid-12 gap-y-12">
          <div className="col-span-4 md:col-span-5">
            <SectionHead sheet="A-120" title="People" />
            <h2 id="people-title" className="heading mt-10 text-h2">
              The team.
            </h2>
            <div className="plate mt-10 aspect-[4/5]">
              <Photo k="light-slats" sizes="(min-width: 768px) 40vw, 100vw" />
            </div>
          </div>
          <ul className="col-span-4 self-end md:col-span-6 md:col-start-7">
            {people.map((p) => (
              <li key={p.name} className="grid grid-cols-[1fr_auto] items-baseline gap-4 border-b border-rule py-4 first:border-t">
                <span className="text-lede">{p.name}</span>
                <span className="label text-right text-graphite">{p.role}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="careers-title" className="border-t border-rule bg-paper py-[clamp(4rem,3rem+4vw,7rem)]">
        <div className="shell grid-12 gap-y-6">
          <h2 id="careers-title" className="heading col-span-4 text-h2 md:col-span-6">
            Careers
          </h2>
          <div className="col-span-4 md:col-span-5 md:col-start-8">
            <p className="text-graphite">
              We hire rarely and carefully. If you are a licensed architect or designer who draws by hand as readily as in
              software, send a short letter and a few pages of work.
            </p>
            <a href={`mailto:${site.email}?subject=Careers`} className="link-arrow mt-6">
              {site.email}
            </a>
          </div>
        </div>
      </section>

      <ClosingCta image="fog-ridge" />
      <JsonLd data={breadcrumbLd([{ name: "Studio", path: "/studio" }])} />
    </>
  );
}

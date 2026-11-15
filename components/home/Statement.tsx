import Link from "next/link";
import { SectionSketch } from "@/components/brand/SectionSketch";
import { Reveal } from "@/components/Reveal";
import { Arrow, SectionHead } from "@/components/ui";
import { site } from "@/content/site";

const facts = [
  { n: "62", label: "Houses completed" },
  { n: "17", label: "Years in Sausalito" },
  { n: "9", label: "Architects & designers" },
];

export function Statement() {
  return (
    <section aria-labelledby="studio-title" className="drafting-grid py-[var(--section-y)]">
      <div className="shell">
        <SectionHead sheet="A-100" title="The studio" meta={`Sausalito · Est. ${site.founded}`} />

        <div className="grid-12 mt-12 gap-y-16 md:mt-20">
          <div className="col-span-4 md:col-span-6 lg:col-span-5">
            <Reveal>
              <h2 id="studio-title" className="heading text-h2">
                Every site in Marin has its own weather. We design for it.
              </h2>
            </Reveal>
            <Reveal delay={120} className="mt-8 max-w-[56ch] space-y-5 text-graphite">
              <p>
                A ridge in full sun can sit a quarter mile from a valley in fog. Before we draw anything, we walk the land
                at different hours and in different seasons — tracking light, wind, water and the views that matter.
              </p>
              <p>
                What follows is a house that belongs to that one place: sited carefully, built from materials that weather
                well, and detailed to stay good for a hundred years.
              </p>
            </Reveal>

            <dl className="mt-12 grid grid-cols-3 border-t border-rule-strong">
              {facts.map((f, i) => (
                <div key={f.label} className={`flex flex-col-reverse justify-end pt-5 ${i > 0 ? "border-l border-rule pl-4" : "pr-4"}`}>
                  <dt className="label mt-2 text-graphite">{f.label}</dt>
                  <dd className="heading text-h2 tabular">{f.n}</dd>
                </div>
              ))}
            </dl>

            <Link href="/studio" className="link-arrow mt-10 text-body">
              About the studio
              <Arrow />
            </Link>
          </div>

          <figure className="col-span-4 self-start md:sticky md:top-[calc(var(--header-h)+2rem)] md:col-span-6 md:col-start-7 lg:col-span-7 lg:col-start-6">
            <div className="border border-rule-strong bg-paper p-4 sm:p-6 md:p-8">
              <SectionSketch
                className="text-ink"
                title="Hand-drawn section of a two-level house stepping down a Marin hillside, with fog, a redwood, a coast live oak and the winter sun angle reaching the upper glass."
              />
            </div>
            <figcaption className="mt-3 flex flex-wrap justify-between gap-x-6 gap-y-1">
              <span className="label text-graphite">Section A–A · Hillside house, Mill Valley</span>
              <span className="label text-graphite">Drawn by hand · NTS</span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}

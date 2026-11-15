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

        <div className="grid-12 mt-12 gap-y-10 md:mt-20">
          <div className="col-span-4 md:col-span-6 lg:col-span-5">
            <Reveal>
              <h2 id="studio-title" className="heading text-h2">
                Slope, soils and exposure set the design.
              </h2>
            </Reveal>
          </div>
          <div className="col-span-4 md:col-span-6 md:col-start-7 lg:col-span-6 lg:col-start-7">
            <Reveal delay={120} className="max-w-[56ch] space-y-5 text-graphite">
              <p>
                Two lots a quarter mile apart in Marin can differ in wind load, fire hazard zone and flood elevation. Before
                schematic design begins, we commission a topographic survey and a geotechnical report, map setbacks and
                height limits, and record sun and wind conditions across the property.
              </p>
              <p>
                The house is then placed, structured and detailed around those findings, with assemblies specified for a
                hundred-year service life.
              </p>
            </Reveal>

            <dl className="mt-10 grid grid-cols-3 border-t border-rule-strong">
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
        </div>

        {/* The drawing gets the full sheet so its notes read at a legible size */}
        <figure className="mt-16 md:mt-24">
          <div
            role="region"
            aria-label="Section A-A drawing (scrolls sideways on small screens)"
            tabIndex={0}
            className="relative -mx-[var(--gutter)] overflow-x-auto border-y border-rule-strong bg-paper sm:mx-0 sm:border"
          >
            <div className="min-w-[680px] p-4 sm:p-8 lg:p-12">
              <SectionSketch
                className="text-ink"
                title="Section A-A through a two-level hillside house in Mill Valley: the upper living level sits on the uphill slope, the bedroom level steps down behind a board-formed concrete retaining wall, and a deep roof overhang shades the 76° summer sun while letting the 28° winter sun reach deep into the living room."
              />
            </div>
          </div>
          <figcaption className="mt-3 flex flex-wrap justify-between gap-x-6 gap-y-1">
            <span className="label text-graphite">Sheet A-301 · Drafted by hand</span>
            <span className="label text-graphite">The overhang shades the summer sun and admits the winter sun</span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

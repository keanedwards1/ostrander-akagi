import Link from "next/link";
import { SheetPlate } from "@/components/brand/SheetPlate";
import type { SheetId } from "@/components/brand/SheetDrawing";
import { ClosingCta } from "@/components/ClosingCta";
import { PageIntro } from "@/components/PageIntro";
import { Arrow, SectionHead } from "@/components/ui";
import { sheet } from "@/content/drawings";
import { breadcrumbLd, JsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Approach",
  description:
    "How Ostrander Akagi Architects works: feasibility, design, permits including coastal review, construction administration and fees for custom homes in Marin County.",
  path: "/approach",
  image: "/images/framing.jpg",
});

const phases: [string, string, string, SheetId | null][] = [
  [
    "Survey and feasibility",
    "Weeks 1-3",
    "Topographic and boundary survey, geotechnical report, zoning and coastal constraints, solar and wind studies, and a pre-application meeting with planning staff.",
    "A-001",
  ],
  [
    "Schematic design",
    "Weeks 4-10",
    "Three distinct directions in sketches and models, tested against your budget, narrowed to one.",
    "A-901",
  ],
  [
    "Design development",
    "Months 3-5",
    "Plans, sections and materials resolved with structural, civil and landscape consultants.",
    "A-301",
  ],
  [
    "Permits",
    "Months 5-9",
    "Design review, coastal development permits where needed, and the building permit set.",
    "A-201",
  ],
  ["Construction documents", "Months 6-10", "Detailed drawings and specifications for bidding and building.", "A-501"],
  [
    "Construction administration",
    "Months 10-24",
    "Contractor bidding and selection, weekly field visits, RFIs, submittal and shop drawing review, pay applications and closeout.",
    null,
  ],
];

const services = [
  "New houses",
  "Renovations and additions",
  "Accessory dwelling units",
  "Interiors and joinery",
  "Landscape coordination",
  "Fire-resilient retrofits",
  "Feasibility studies before purchase",
];

const faqs = [
  [
    "How do your fees work?",
    "Most projects are billed as a percentage of construction cost, agreed in writing before design begins. Early feasibility studies are billed at a fixed fee.",
  ],
  [
    "How long does a new house take?",
    "Typically two to three years from the initial survey to certificate of occupancy. Permitting is the most variable phase, especially in the Coastal Zone.",
  ],
  [
    "Do you work outside Marin?",
    "Yes, in San Francisco and occasionally Sonoma. Most of our work is within an hour of the studio, which keeps weekly field visits practical.",
  ],
  [
    "Can you help before we buy a property?",
    "Yes. A short feasibility study can tell you what is likely to be buildable, and roughly what it might cost, before you commit.",
  ],
];

export default function ApproachPage() {
  return (
    <>
      <PageIntro
        sheet="A-400"
        eyebrow="Approach"
        meta="Six phases · one team"
        title="Six phases, one team from start to finish."
        lede="We take a small number of projects at a time. The principal and project architect at your first meeting stay with the project through construction."
        image="framing"
      />

      <section aria-labelledby="phases-title" className="py-[var(--section-y)]">
        <div className="shell">
          <SectionHead sheet="A-410" title="Phases" meta="Typical timeline" />
          <h2 id="phases-title" className="sr-only">
            Project phases
          </h2>
          <ol className="mt-10">
            {phases.map(([t, time, d, id], i) => (
              <li key={t} className="grid-12 items-baseline gap-y-2 border-b border-rule py-6 first:border-t-0">
                <span className="label col-span-1 text-graphite tabular">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="heading col-span-3 text-h3 md:col-span-4">{t}</h3>
                <span className="label col-span-4 text-graphite md:col-span-2">{time}</span>
                <div className="col-span-4 md:col-span-5">
                  <p className="text-graphite">{d}</p>
                  {id && (
                    <Link href={`/drawings#${id}`} className="link-arrow mt-3 text-small">
                      <span>
                        <span className="label mr-2 text-graphite tabular">{id}</span>
                        {sheet(id).name}
                      </span>
                      <Arrow className="size-3" />
                    </Link>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="deliverables-title" className="pb-[var(--section-y)]">
        <div className="shell">
          <SectionHead sheet="A-415" title="Deliverables" meta="Hillside House, Mill Valley" />
          <div className="grid-12 mt-10 items-end gap-y-6 md:mt-16">
            <h2 id="deliverables-title" className="heading col-span-4 text-h2 md:col-span-7">
              The drawings you receive.
            </h2>
            <p className="col-span-4 max-w-[44ch] text-graphite md:col-span-4 md:col-start-9">
              Each phase ends in a set of drawings: the site plan from the survey, plans and elevations for the permit,
              and construction details for the contractor. These sheets are from one house.
            </p>
          </div>
          <div className="mt-12 grid gap-x-[var(--gutter)] gap-y-12 md:mt-16 md:grid-cols-3">
            {(["A-001", "A-102", "A-501"] as const).map((id) => (
              <SheetPlate key={id} id={id} pad="p-3 sm:p-4" frame="aspect-[4/3]" />
            ))}
          </div>
          <Link href="/drawings" className="link-arrow mt-12 text-small">
            See all seven sheets
            <Arrow />
          </Link>
        </div>
      </section>

      <section aria-labelledby="services-title" className="border-y border-rule bg-paper py-[var(--section-y)]">
        <div className="shell grid-12 gap-y-10">
          <div className="col-span-4 md:col-span-5">
            <SectionHead sheet="A-420" title="Services" />
            <h2 id="services-title" className="heading mt-10 text-h2">
              What we do.
            </h2>
          </div>
          <ul className="col-span-4 self-end md:col-span-6 md:col-start-7">
            {services.map((s) => (
              <li key={s} className="border-b border-rule py-3.5 text-lede first:border-t">
                {s}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="faq-title" className="py-[var(--section-y)]">
        <div className="shell grid-12 gap-y-10">
          <div className="col-span-4 md:col-span-4">
            <SectionHead sheet="A-430" title="Questions" />
            <h2 id="faq-title" className="heading mt-10 text-h2">
              Common questions.
            </h2>
          </div>
          <div className="col-span-4 md:col-span-7 md:col-start-6">
            {faqs.map(([q, a]) => (
              <details key={q} className="group border-b border-rule first:border-t">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-6 py-4 text-lede [&::-webkit-details-marker]:hidden">
                  {q}
                  <span aria-hidden="true" className="label text-graphite transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="max-w-[60ch] pb-6 text-graphite">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <ClosingCta image="marin-headlands" />
      <JsonLd
        data={[
          breadcrumbLd([{ name: "Approach", path: "/approach" }]),
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqs.map(([q, a]) => ({
              "@type": "Question",
              name: q,
              acceptedAnswer: { "@type": "Answer", text: a },
            })),
          },
        ]}
      />
    </>
  );
}

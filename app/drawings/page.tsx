import Link from "next/link";
import { SheetDrawing, type SheetId } from "@/components/brand/SheetDrawing";
import { ClosingCta } from "@/components/ClosingCta";
import { PageIntro } from "@/components/PageIntro";
import { SectionHead } from "@/components/ui";
import { breadcrumbLd, JsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Drawing set: Hillside House",
  description:
    "A complete small drawing set for a hillside house in Mill Valley: site plan, floor plans, exterior elevations, building section, construction details and a perspective sketch.",
  path: "/drawings",
});

const SET: { id: SheetId; name: string; scale: string; description: string }[] = [
  {
    id: "A-001",
    name: "Site plan",
    scale: "1″ = 20′-0″",
    description:
      "Site plan: the 110 by 110 foot lot with property lines, setbacks, 2-foot existing contours, existing oaks and redwoods, the paver driveway, and the house roof plan with finished floor elevations.",
  },
  {
    id: "A-101",
    name: "Level 1 plan",
    scale: "1/8″ = 1′-0″",
    description:
      "Level 1 plan: bedroom, bath, closet and a mechanical room behind the board-formed concrete retaining wall, with the stair up and the glazed south wall.",
  },
  {
    id: "A-102",
    name: "Level 2 plan",
    scale: "1/8″ = 1′-0″",
    description:
      "Level 2 plan: entry, powder room, open living and kitchen, the stair down with a glass guard, sliding doors to the south terrace, and the roof overhang above.",
  },
  {
    id: "A-201",
    name: "Exterior elevations",
    scale: "1/8″ = 1′-0″",
    description:
      "South and west exterior elevations: glazing, glass guard, cedar rainscreen, board-formed concrete, finished and existing grade, and level datums.",
  },
  {
    id: "A-301",
    name: "Building section",
    scale: "1/8″ = 1′-0″",
    description:
      "Building section looking east, cut through the stair: slabs, retaining wall, footings, roof assembly, levels and dimensions, with callouts to details on A-501.",
  },
  {
    id: "A-501",
    name: "Details",
    scale: "1″ and 1/2″ = 1′-0″",
    description:
      "Construction details: the roof eave at grid A, and the retaining wall at its footing with reinforcing, waterproofing and perforated drain.",
  },
  {
    id: "A-901",
    name: "Perspective",
    scale: "Not to scale",
    description: "Hand-drawn two-point perspective from the southwest, with construction lines to the vanishing points.",
  },
];

export default function DrawingsPage() {
  return (
    <>
      <PageIntro
        sheet="G-000"
        eyebrow="Drawing set"
        meta="7 sheets"
        title="Hillside House, Mill Valley."
        lede="One house, drawn the way a permit set is: site plan, floor plans, elevations, section, details and a perspective sketch. Every sheet comes from the same model, so the plans, elevations and section agree."
      >
        <nav aria-label="Sheet index" className="mt-14 md:mt-20">
          <ol className="grid border-t border-rule-strong sm:grid-cols-2 lg:grid-cols-4">
            {SET.map((s) => (
              <li key={s.id} className="border-b border-rule">
                <a href={`#${s.id}`} className="group flex items-baseline gap-4 py-3 pr-4">
                  <span className="label w-12 shrink-0 text-graphite tabular">{s.id}</span>
                  <span className="link-draw">{s.name}</span>
                </a>
              </li>
            ))}
          </ol>
          <p className="label mt-4 text-graphite">Concept drawings for this website. Not for construction.</p>
        </nav>
      </PageIntro>

      <div className="py-[clamp(3rem,2rem+4vw,6rem)]">
        {SET.map((s) => (
          <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="shell scroll-mt-28 pb-[clamp(4rem,3rem+4vw,8rem)]">
            <SectionHead sheet={s.id} title={s.name} meta={s.scale} />
            <h2 id={`${s.id}-title`} className="sr-only">
              {s.id} {s.name}
            </h2>
            <div
              role="region"
              aria-label={`${s.name} (scrolls sideways on small screens)`}
              tabIndex={0}
              className="relative -mx-[var(--gutter)] mt-6 overflow-x-auto border-y border-rule-strong bg-paper sm:mx-0 sm:border"
            >
              <div className="min-w-[720px] p-4 sm:p-6 lg:p-10">
                <SheetDrawing id={s.id} className="text-ink" title={s.description} />
              </div>
            </div>
          </section>
        ))}
        <div className="shell">
          <Link href="#A-001" className="link-arrow text-small">
            Back to the sheet index
            <span aria-hidden="true">↑</span>
          </Link>
        </div>
      </div>

      <ClosingCta image="fog-ridge" />
      <JsonLd data={breadcrumbLd([{ name: "Drawing set", path: "/drawings" }])} />
    </>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { SheetDrawing, type SheetId } from "@/components/brand/SheetDrawing";
import { Photo } from "@/components/Photo";
import { Arrow, SectionHead } from "@/components/ui";
import { sheet } from "@/content/drawings";
import type { PhotoKey } from "@/content/photos";

/** Each phase shows either a sheet it produces or a photograph of the work. */
type Step = {
  title: string;
  time: string;
  body: string;
  image: PhotoKey | SheetId;
  sheet?: SheetId;
};

const isSheet = (k: string): k is SheetId => /^A-\d{3}$/.test(k);
const sheetFor = (s: Step) => s.sheet ?? (isSheet(s.image) ? s.image : undefined);

const steps: Step[] = [
  {
    title: "Survey and feasibility",
    time: "Weeks 1-3",
    body: "Topographic and boundary survey, geotechnical report, zoning and setback review, and a pre-application meeting with the planning department.",
    image: "mist-hills",
    sheet: "A-001",
  },
  {
    title: "Schematic design",
    time: "Weeks 4-10",
    body: "Plans, sections and massing studies, drawn by hand and modelled, with an early cost estimate. We develop three options and you select one.",
    image: "A-901",
  },
  {
    title: "Design development and permits",
    time: "Months 3-9",
    body: "Structural and civil engineering, Title 24 energy compliance and the permit set, including coastal and design review where required. We prepare and track every submission.",
    image: "roof-detail",
    sheet: "A-201",
  },
  {
    title: "Construction administration",
    time: "Months 10-24",
    body: "We run the contractor bid with you, then make weekly field visits and answer RFIs, review submittals and shop drawings, and check each pay application.",
    image: "A-501",
  },
  {
    title: "Closeout and warranty",
    time: "Months 24-36",
    body: "Punch list, final inspection and certificate of occupancy, then an eleven-month warranty inspection and an operations and maintenance manual for the house.",
    image: "garden-living",
  },
];

/** A sheet on paper with its number and name in the corner, as on a pin-up wall. */
function SheetFace({ id, draw, pad }: { id: SheetId; draw: boolean; pad: string }) {
  const s = sheet(id);
  return (
    <div className={`flex h-full flex-col justify-center bg-paper ${pad}`}>
      {draw && <SheetDrawing id={id} className="w-full text-ink" title={s.description} />}
      <p className="label absolute bottom-3 left-4 text-graphite tabular" aria-hidden="true">
        {s.id} · {s.name}
      </p>
    </div>
  );
}

function Plate({ step, active, visit }: { step: Step; active: boolean; visit: number }) {
  return (
    <div
      aria-hidden={!active}
      className={`absolute inset-0 transition-opacity duration-700 ease-[var(--ease-drafting)] ${active ? "opacity-100" : "opacity-0"}`}
    >
      {isSheet(step.image) ? (
        // keyed by visit: each time its phase becomes active the sheet mounts blank and draws again
        <SheetFace key={visit} id={step.image} draw={visit > 0} pad="p-5 lg:p-8" />
      ) : (
        <Photo k={step.image} sizes="(min-width: 768px) 46vw, 100vw" />
      )}
    </div>
  );
}

function SheetLink({ id }: { id: SheetId }) {
  const s = sheet(id);
  return (
    <Link href={`/drawings#${id}`} className="link-arrow mt-6 text-small">
      <span>
        <span className="label mr-2 text-graphite tabular">{id}</span>
        {s.name}, Hillside House
      </span>
      <Arrow className="size-3.5" />
    </Link>
  );
}

/**
 * Five phases. On larger screens a sticky plate on the left changes as each
 * phase scrolls past; on phones every phase carries its own image. The early
 * Two phases (never adjacent) show a sheet they produce from the Hillside House
 * set; every phase that produces a sheet links to it.
 */
export function Process() {
  const [active, setActive] = useState(0);
  // how many times each phase has become active; a change remounts that phase's sheet
  const [visits, setVisits] = useState<number[]>(() => steps.map((_, i) => (i === 0 ? 1 : 0)));
  const [last, setLast] = useState(0);
  if (active !== last) {
    setLast(active);
    setVisits(visits.map((n, i) => (i === active ? n + 1 : n)));
  }
  const refs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section aria-labelledby="process-title" className="py-[var(--section-y)]">
      <div className="shell">
        <SectionHead sheet="A-400" title="Approach" meta="Five phases · one team throughout" />
        <div className="grid-12 mt-12 items-end gap-y-6 md:mt-20">
          <h2 id="process-title" className="heading col-span-4 text-h2 md:col-span-7">
            From feasibility to certificate of occupancy.
          </h2>
          <p className="col-span-4 max-w-[44ch] text-graphite md:col-span-4 md:col-start-9">
            The same principal and project architect stay on the project from the first survey to the end of the
            warranty period.
          </p>
        </div>

        <div className="grid-12 mt-14 md:mt-24">
          {/* Sticky plate (tablet and up) */}
          <div className="hidden md:col-span-6 md:block">
            <div className="sticky top-[calc(var(--header-h)+2rem)]">
              <div className="plate relative aspect-[4/5] max-h-[calc(100svh-var(--header-h)-6rem)] w-full">
                {steps.map((s, i) => (
                  <Plate key={s.title} step={s} active={i === active} visit={visits[i]} />
                ))}
              </div>
              <p className="label mt-3 flex justify-between text-graphite tabular" aria-hidden="true">
                <span>Phase {String(active + 1).padStart(2, "0")} / 05</span>
                <span>{steps[active].title}</span>
              </p>
            </div>
          </div>

          <ol className="col-span-4 md:col-span-5 md:col-start-8">
            {steps.map((s, i) => (
              <li
                key={s.title}
                ref={(el) => {
                  refs.current[i] = el;
                }}
                data-index={i}
                aria-current={i === active ? "step" : undefined}
                className="relative border-t border-rule-strong pb-14 pt-5 md:flex md:min-h-svh md:flex-col md:justify-center md:pb-0 md:pt-0"
              >
                <div className="plate relative mb-6 aspect-[4/3] md:hidden">
                  {isSheet(s.image) ? (
                    <SheetFace id={s.image} draw pad="p-3 pb-8" />
                  ) : (
                    <Photo k={s.image} sizes="100vw" />
                  )}
                </div>
                <span
                  aria-hidden="true"
                  className={`absolute -top-px left-0 hidden h-[3px] bg-bay transition-[width] duration-700 ease-[var(--ease-drafting)] md:block ${i === active ? "w-24" : "w-0"}`}
                />
                <div className="md:py-10">
                  <p
                    className={`label flex gap-4 tabular transition-colors ${i === active ? "md:text-bay" : ""} text-graphite`}
                  >
                    <span>{String(i + 1).padStart(2, "0")}</span>
                    <span>{s.time}</span>
                  </p>
                  <h3 className="heading mt-4 text-h2">{s.title}</h3>
                  <p className="mt-5 max-w-[42ch] text-lede text-graphite">{s.body}</p>
                  {sheetFor(s) && <SheetLink id={sheetFor(s)!} />}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

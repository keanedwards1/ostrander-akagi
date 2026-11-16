"use client";

import Link from "next/link";
import { useState } from "react";
import { SheetDrawing } from "@/components/brand/SheetDrawing";
import { Photo } from "@/components/Photo";
import { sheet } from "@/content/drawings";
import type { Project } from "@/content/projects";

const FILTERS = ["All", "New house", "Renovation"] as const;
type Filter = (typeof FILTERS)[number];

/** Filterable project index. Buttons use aria-pressed; the count is announced politely. */
export function WorkIndex({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState<Filter>("All");
  const shown = projects.filter((p) => filter === "All" || p.type === filter);

  return (
    <section aria-label="Projects" className="py-[clamp(3rem,2rem+4vw,6rem)]">
      <div className="shell">
        <div className="flex flex-wrap items-center justify-between gap-4 border-y border-rule py-3">
          <div role="group" aria-label="Filter projects by type" className="flex flex-wrap gap-2">
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
                className="label min-h-11 border border-control px-4 transition-colors hover:border-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-vellum"
              >
                {f === "All" ? "All" : `${f}s`}
              </button>
            ))}
          </div>
          <p className="label text-graphite tabular" aria-live="polite">
            Showing {shown.length} of {projects.length}
          </p>
        </div>

        <ul className="mt-12 grid gap-x-[var(--col-gap)] gap-y-16 md:grid-cols-2">
          {shown.map((p, i) => (
            <li key={p.slug} className={i % 2 === 1 ? "md:mt-32" : ""}>
              <Link href={`/work/${p.slug}`} className="plate-link group block">
                <div className="crop-marks">
                  <div className="plate aspect-[4/5]">
                    <Photo k={p.cover} sizes="(min-width: 768px) 50vw, 100vw" alt="" />
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-x-3 border-t border-rule pt-3">
                  <span className="label text-graphite tabular" aria-hidden="true">
                    {p.number}
                  </span>
                  <h2 className="heading text-h3">
                    <span className="link-draw">{p.name}</span>
                  </h2>
                  <span className="label text-graphite tabular">
                    {p.town} · {p.year}
                  </span>
                  <p className="col-start-2 col-end-4 mt-1.5 text-small text-graphite">
                    {p.type} · {p.area} · {p.climate}
                  </p>
                </div>
              </Link>
            </li>
          ))}
          {filter !== "Renovation" && (
            <li className={shown.length % 2 === 1 ? "md:mt-32" : ""}>
              <Link href="/drawings" className="plate-link group block">
                <div className="crop-marks">
                  <div className="plate relative flex aspect-[4/5] flex-col justify-center border border-rule-strong bg-paper p-5 md:p-8">
                    <SheetDrawing id="A-102" className="w-full text-ink" title={sheet("A-102").description} />
                    <p className="label absolute bottom-4 left-5 text-graphite tabular md:left-8" aria-hidden="true">
                      A-001 to A-901 · 7 sheets
                    </p>
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-x-3 border-t border-rule pt-3">
                  <span className="label text-graphite tabular" aria-hidden="true">
                    Set
                  </span>
                  <h2 className="heading text-h3">
                    <span className="link-draw">Hillside House drawing set</span>
                  </h2>
                  <span className="label text-graphite tabular">Mill Valley</span>
                  <p className="col-start-2 col-end-4 mt-1.5 text-small text-graphite">
                    Site plan, floor plans, elevations, section, details and perspective
                  </p>
                </div>
              </Link>
            </li>
          )}
        </ul>
      </div>
    </section>
  );
}

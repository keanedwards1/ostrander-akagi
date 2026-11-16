"use client";

import Link from "next/link";
import { useState } from "react";
import { SheetDrawing } from "@/components/brand/SheetDrawing";
import { Photo } from "@/components/Photo";
import { Arrow } from "@/components/ui";
import { sheet } from "@/content/drawings";
import { PROJECT_TYPES, type Project, type ProjectType } from "@/content/projects";

type Filter = "All" | ProjectType;
type View = "plates" | "index";

const PLURAL: Record<ProjectType, string> = {
  "New house": "New houses",
  Renovation: "Renovations",
  Addition: "Additions",
  ADU: "ADUs",
  Interiors: "Interiors",
};

/**
 * Filterable project index, shown either as photographic plates or as a
 * tabular index. Buttons use aria-pressed; the count is announced politely.
 */
export function WorkIndex({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState<Filter>("All");
  const [view, setView] = useState<View>("plates");
  const shown = projects.filter((p) => filter === "All" || p.type === filter);
  const filters: Filter[] = ["All", ...PROJECT_TYPES.filter((t) => projects.some((p) => p.type === t))];
  const count = (f: Filter) => (f === "All" ? projects.length : projects.filter((p) => p.type === f).length);
  const showSet = filter === "All" || filter === "New house";

  return (
    <section aria-label="Projects" className="py-[clamp(3rem,2rem+4vw,6rem)]">
      <div className="shell">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-y border-rule py-3">
          <div role="group" aria-label="Filter projects by type" className="flex flex-wrap gap-2">
            {filters.map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
                className="label inline-flex min-h-11 items-center gap-2 border border-control px-4 transition-colors hover:border-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-vellum"
              >
                {f === "All" ? "All" : PLURAL[f]}
                <span className="tabular opacity-60">{count(f)}</span>
              </button>
            ))}
          </div>
          <div className="flex items-center gap-5">
            <p className="label text-graphite tabular" aria-live="polite">
              Showing {shown.length} of {projects.length}
            </p>
            <div role="group" aria-label="View" className="flex">
              {(["plates", "index"] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={view === v}
                  onClick={() => setView(v)}
                  className="label min-h-11 border border-control px-3 transition-colors first:border-r-0 hover:border-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-vellum"
                >
                  {v === "plates" ? "Plates" : "Index"}
                </button>
              ))}
            </div>
          </div>
        </div>

        {view === "plates" ? (
          <ul className="mt-12 grid gap-x-[var(--col-gap)] gap-y-14 md:grid-cols-2 lg:grid-cols-3 md:max-lg:[&>li:nth-child(2n)]:mt-24 lg:[&>li:nth-child(3n+2)]:mt-24">
            {shown.map((p) => (
              <li key={p.slug}>
                <Link href={`/work/${p.slug}`} className="plate-link group block">
                  <div className="crop-marks">
                    <div className="plate relative aspect-[4/5]">
                      <Photo k={p.cover} sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw" alt="" />
                      {p.status && (
                        <span className="label absolute left-3 top-3 bg-paper px-2 py-1 text-ink">{p.status}</span>
                      )}
                    </div>
                  </div>
                  <CardCaption number={p.number} title={p.name} meta={`${p.town} · ${p.year}`} line={`${p.type} · ${p.area}`} />
                </Link>
              </li>
            ))}
            {showSet && (
              <li>
                <Link href="/drawings" className="plate-link group block">
                  <div className="crop-marks">
                    <div className="plate relative flex aspect-[4/5] flex-col justify-center border border-rule-strong bg-paper p-4 md:p-6">
                      <SheetDrawing id="A-102" className="w-full text-ink" title={sheet("A-102").description} />
                      <p className="label absolute bottom-3 left-4 text-graphite tabular md:left-6" aria-hidden="true">
                        A-001 to A-901 · 7 sheets
                      </p>
                    </div>
                  </div>
                  <CardCaption
                    number="Set"
                    title="Hillside House drawing set"
                    meta="Mill Valley"
                    line="Site plan, plans, elevations, section, details"
                  />
                </Link>
              </li>
            )}
          </ul>
        ) : (
          <IndexTable projects={shown} />
        )}
      </div>
    </section>
  );
}

function CardCaption({ number, title, meta, line }: { number: string; title: string; meta: string; line: string }) {
  return (
    <div className="mt-4 grid grid-cols-[2.5rem_1fr] items-baseline gap-x-3 border-t border-rule pt-3">
      <span className="label text-graphite tabular" aria-hidden="true">
        {number}
      </span>
      <h2 className="heading text-h3">
        <span className="link-draw">{title}</span>
      </h2>
      <p className="label col-start-2 mt-2 text-graphite tabular">{meta}</p>
      <p className="col-start-2 mt-1 text-small text-graphite">{line}</p>
    </div>
  );
}

/** The full list as a schedule, newest first. Each row's name links to the project. */
function IndexTable({ projects }: { projects: Project[] }) {
  const rows = [...projects].sort((a, b) => b.year - a.year || a.name.localeCompare(b.name));
  return (
    <div className="mt-12 overflow-x-auto">
      <table className="w-full min-w-[640px] border-collapse text-left">
        <caption className="sr-only">Project index, newest first</caption>
        <thead>
          <tr className="label border-b border-rule-strong text-graphite">
            <th scope="col" className="w-14 py-3 pr-4 font-normal">No.</th>
            <th scope="col" className="py-3 pr-4 font-normal">Project</th>
            <th scope="col" className="py-3 pr-4 font-normal">Town</th>
            <th scope="col" className="py-3 pr-4 font-normal">Type</th>
            <th scope="col" className="py-3 pr-4 text-right font-normal">Area</th>
            <th scope="col" className="w-24 py-3 text-right font-normal">Year</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((p) => (
            <tr key={p.slug} className="group relative border-b border-rule transition-colors hover:bg-paper">
              <td className="label py-4 pr-4 text-graphite tabular">{p.number}</td>
              <th scope="row" className="py-4 pr-4 font-normal">
                <Link href={`/work/${p.slug}`} className="flex items-center gap-4 after:absolute after:inset-0">
                  <span className="plate relative hidden aspect-[4/3] w-16 shrink-0 sm:block">
                    <Photo k={p.cover} sizes="64px" alt="" />
                  </span>
                  <span className="link-draw text-lede">{p.name}</span>
                  <Arrow className="size-3.5 opacity-0 transition-opacity group-hover:opacity-100" />
                </Link>
              </th>
              <td className="py-4 pr-4 text-small">{p.town}</td>
              <td className="py-4 pr-4 text-small text-graphite">{p.type}</td>
              <td className="py-4 pr-4 text-right text-small text-graphite tabular">{p.area}</td>
              <td className="label py-4 text-right text-graphite tabular">{p.status ? `${p.year}*` : p.year}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {rows.some((p) => p.status) && (
        <p className="label mt-4 text-graphite">* In construction, expected completion</p>
      )}
    </div>
  );
}

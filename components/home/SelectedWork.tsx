import Link from "next/link";
import { Photo } from "@/components/Photo";
import { Reveal } from "@/components/Reveal";
import { Arrow, SectionHead } from "@/components/ui";
import { featuredProjects, projects, type Project } from "@/content/projects";

/**
 * Editorial index: plates of different sizes set off the grid like a
 * presentation board. Placement is hand-tuned per slot, not per project.
 */
const slots = [
  { cls: "md:col-span-7", aspect: "aspect-[4/5] md:aspect-[4/3]", sizes: "(min-width: 768px) 58vw, 100vw" },
  { cls: "md:col-span-4 md:col-start-9 md:mt-[18vw]", aspect: "aspect-[4/5]", sizes: "(min-width: 768px) 33vw, 100vw" },
  { cls: "md:col-span-6 md:col-start-2 md:mt-16", aspect: "aspect-[3/2]", sizes: "(min-width: 768px) 50vw, 100vw" },
  { cls: "md:col-span-4 md:col-start-9 md:mt-48", aspect: "aspect-[3/4]", sizes: "(min-width: 768px) 33vw, 100vw" },
  { cls: "md:col-span-5 md:col-start-4 md:mt-8", aspect: "aspect-[4/5]", sizes: "(min-width: 768px) 42vw, 100vw" },
];

function Card({ p, slot, i }: { p: Project; slot: (typeof slots)[number]; i: number }) {
  return (
    <Reveal as="article" className={`col-span-4 ${slot.cls} ${i % 2 ? "ml-[12%] md:ml-0" : ""}`}>
      <Link href={`/work/${p.slug}`} className="plate-link group block">
        <div className="crop-marks">
          <div className={`plate ${slot.aspect}`}>
            <Photo k={p.cover} sizes={slot.sizes} alt="" />
          </div>
        </div>
        <div className="mt-4 grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-x-3 border-t border-rule pt-3">
          <span className="label text-graphite tabular" aria-hidden="true">
            {p.number}
          </span>
          <h3 className="heading text-h3 leading-tight">
            <span className="link-draw">{p.name}</span>
          </h3>
          <span className="label text-graphite tabular">
            {p.town} · {p.year}
          </span>
          <p className="col-start-2 col-end-4 mt-1.5 max-w-[48ch] text-small text-graphite">{p.summary}</p>
        </div>
      </Link>
    </Reveal>
  );
}

export function SelectedWork() {
  return (
    <section id="work" aria-labelledby="work-title" className="pb-[var(--section-y)]">
      <div className="shell">
        <SectionHead sheet="A-200" title="Selected work" meta={`${String(featuredProjects.length).padStart(2, "0")} of ${projects.length} projects`} />
        <div className="grid-12 mt-12 items-end gap-y-6 md:mt-20">
          <h2 id="work-title" className="heading col-span-4 text-h2 md:col-span-7">
            Five houses, from the coast to the bay.
          </h2>
          <p className="col-span-4 max-w-[44ch] text-graphite md:col-span-4 md:col-start-9">
            New houses and renovations in Nicasio, Mill Valley, Sausalito, Belvedere and Lagunitas, from 1,100 to 4,100
            square feet.
          </p>
        </div>

        <div className="grid-12 mt-14 gap-y-16 md:mt-24 md:gap-y-10">
          {featuredProjects.map((p, i) => (
            <Card key={p.slug} p={p} slot={slots[i % slots.length]} i={i} />
          ))}
        </div>

        <div className="mt-20 flex justify-end border-t border-rule pt-5">
          <Link href="/work" className="link-arrow">
            All {projects.length} projects
            <Arrow />
          </Link>
        </div>
      </div>
    </section>
  );
}

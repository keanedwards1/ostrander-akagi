import { Photo } from "@/components/Photo";
import { Reveal } from "@/components/Reveal";
import { SectionHead } from "@/components/ui";
import type { PhotoKey } from "@/content/photos";

const materials: { code: string; name: string; spec: string; image: PhotoKey }[] = [
  {
    code: "M-01",
    name: "Western red cedar",
    spec: "Fins and battens, left unfinished to silver in the fog.",
    image: "mat-cedar",
  },
  {
    code: "M-02",
    name: "Limewashed fir",
    spec: "Interior battens under a breathable mineral wash.",
    image: "mat-limewash",
  },
  {
    code: "M-03",
    name: "Board-formed concrete",
    spec: "Retaining walls and stairs cast against rough-sawn boards.",
    image: "concrete-stair",
  },
  {
    code: "M-04",
    name: "Dry-laid stone",
    spec: "Garden and terrace walls laid without mortar.",
    image: "mat-stone",
  },
  {
    code: "M-05",
    name: "Weathering steel",
    spec: "Fascias and planters that rust to a stable, fire-safe skin.",
    image: "mat-steel",
  },
  {
    code: "M-06",
    name: "Daylight",
    spec: "Measured on every site and drawn into every room.",
    image: "light-slats",
  },
];

/** A sample board, as pinned up in the studio. */
export function Materials() {
  return (
    <section aria-labelledby="materials-title" className="pb-[var(--section-y)]">
      <div className="shell">
        <SectionHead sheet="A-500" title="Material schedule" meta="Specified on most projects" />
        <div className="grid-12 mt-12 items-end gap-y-6 md:mt-20">
          <h2 id="materials-title" className="heading col-span-4 text-h2 md:col-span-7">
            Materials that get better in the weather.
          </h2>
          <p className="col-span-4 max-w-[44ch] text-graphite md:col-span-4 md:col-start-9">
            A short list, used again and again. Each one is chosen to age well in salt air, fog and summer heat, and to
            need very little from you.
          </p>
        </div>

        <ul className="mt-14 grid grid-cols-2 gap-[var(--col-gap)] border border-rule-strong bg-paper p-[var(--col-gap)] md:mt-20 md:grid-cols-3 lg:grid-cols-6">
          {materials.map((m, i) => (
            <Reveal as="li" key={m.code} delay={i * 70} className="flex flex-col">
              <div className="plate aspect-square">
                <Photo k={m.image} sizes="(min-width: 1024px) 16vw, (min-width: 768px) 32vw, 48vw" alt="" />
              </div>
              <div className="mt-3 flex-1 border-t border-rule pt-2.5">
                <p className="label text-graphite tabular">{m.code}</p>
                <h3 className="mt-1.5 text-body font-medium leading-snug tracking-[-0.01em]">{m.name}</h3>
                <p className="mt-1.5 text-small leading-snug text-graphite">{m.spec}</p>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

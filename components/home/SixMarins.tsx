import { Photo } from "@/components/Photo";
import { SectionHead } from "@/components/ui";
import type { PhotoKey } from "@/content/photos";

const climates: { name: string; towns: string; tags: string[]; response: string; image: PhotoKey; place: string }[] = [
  {
    name: "Coast",
    towns: "Stinson Beach · Bolinas · Muir Beach",
    tags: ["Fog", "Wind", "Salt air"],
    response: "Low profiles, sheltered courts, stainless fixings, and glass set back from the weather.",
    image: "marin-coast",
    place: "Stinson Beach",
  },
  {
    name: "Ridge",
    towns: "Mt. Tamalpais · Panoramic Hwy · Bolinas Ridge",
    tags: ["Exposure", "Wildfire", "Views"],
    response: "Ember-resistant vents, Class A roofs, and defensible space drawn into the landscape plan.",
    image: "marin-ridge",
    place: "Above Bolinas Lagoon",
  },
  {
    name: "Redwood canyon",
    towns: "Mill Valley · Lagunitas · Forest Knolls",
    tags: ["Shade", "Damp", "Cool"],
    response: "Clerestories to pull light down, raised floors, and timber that can live with the wet.",
    image: "marin-redwood",
    place: "Muir Woods",
  },
  {
    name: "Oak savanna",
    towns: "Ross · San Anselmo · Lucas Valley",
    tags: ["Heat", "Dry grass", "Old oaks"],
    response: "Deep overhangs, cross-ventilation, and plans that work around protected trees.",
    image: "marin-oak",
    place: "Bolinas Ridge",
  },
  {
    name: "Bay edge",
    towns: "Sausalito · Tiburon · Belvedere · Corte Madera",
    tags: ["Mild", "Bright", "Rising water"],
    response: "Floors set above future flood levels, piers instead of slabs, and gardens that can take a king tide.",
    image: "marin-marsh",
    place: "Richardson Bay",
  },
  {
    name: "Pasture",
    towns: "Nicasio · Tomales · Point Reyes Station",
    tags: ["Big sky", "Wind", "Ag zoning"],
    response: "Buildings kept low to the land and gathered like a ranch, rather than one big house.",
    image: "marin-pasture",
    place: "Nicasio Reservoir",
  },
];

/**
 * "Six Marins": the county's microclimates, each with the design response it
 * asks for. Scrolls sideways on phones, sits as a 3 × 2 board on larger screens.
 */
export function SixMarins() {
  return (
    <section aria-labelledby="marins-title" className="border-t border-rule bg-paper py-[var(--section-y)]">
      <div className="shell">
        <SectionHead sheet="A-300" title="Site analysis" meta="Six microclimates, one county" />
        <div className="grid-12 mt-12 items-end gap-y-6 md:mt-20">
          <h2 id="marins-title" className="heading col-span-4 text-h2 md:col-span-6">
            Six Marins.
          </h2>
          <p className="col-span-4 max-w-[48ch] text-graphite md:col-span-5 md:col-start-8">
            Marin is small on a map and enormous on the ground. In twenty minutes you can cross six climates, and each one
            asks something different of a house.
          </p>
        </div>
      </div>

      <div
        role="region"
        aria-label="Six Marin microclimates"
        tabIndex={0}
        className="no-scrollbar relative mt-12 flex snap-x snap-mandatory gap-[var(--col-gap)] overflow-x-auto scroll-px-[var(--gutter)] px-[var(--gutter)] pb-2 md:mx-auto md:mt-16 md:grid md:max-w-[var(--max)] md:snap-none md:grid-cols-2 lg:grid-cols-3 md:gap-x-[var(--col-gap)] md:gap-y-14 md:overflow-visible"
      >
        <ol className="contents">
          {climates.map((c, i) => (
            <li key={c.name} className="w-[82vw] max-w-[420px] shrink-0 snap-start md:w-auto md:max-w-none">
              <figure>
                <div className="plate aspect-[4/5] md:aspect-[5/4]">
                  <Photo k={c.image} sizes="(min-width: 1024px) 32vw, (min-width: 768px) 48vw, 82vw" />
                  <span className="label absolute left-3 top-3 bg-vellum/90 px-2 py-1 text-ink tabular">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
                <figcaption className="sr-only">Photographed at {c.place}.</figcaption>
              </figure>
              <div className="mt-4 border-t border-rule pt-3">
                <h3 className="heading text-h3">{c.name}</h3>
                <p className="label mt-2 text-graphite">{c.towns}</p>
                <p className="mt-3 max-w-[42ch] text-small">{c.response}</p>
                <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Conditions">
                  {c.tags.map((t) => (
                    <li key={t} className="label border border-rule-strong px-2 py-0.5 text-graphite">
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

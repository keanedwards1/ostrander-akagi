import Link from "next/link";
import { Photo } from "@/components/Photo";
import { Arrow } from "@/components/ui";
import { site } from "@/content/site";
import { projects } from "@/content/projects";

const services = [
  {
    label: "New houses",
    text: "Hillside, coastal and canyon lots",
    href: "/work",
  },
  {
    label: "Renovations & additions",
    text: "Remodels, additions and ADUs",
    href: "/approach",
  },
  {
    label: "Permits & coastal review",
    text: "Design review through building permit",
    href: "/approach",
  },
  {
    label: "Drawing set",
    text: "Every sheet for one house, A-001 to A-901",
    href: "/drawings",
  },
];

/**
 * Full-bleed plate. The H1 says plainly what the practice does; the strip
 * along the foot is a title block listing its services, each a link.
 */
export function Hero() {
  const p = projects[0];
  return (
    <section aria-labelledby="hero-title" className="on-dark relative isolate overflow-hidden bg-basalt text-vellum">
      <div className="absolute inset-x-0 top-0 -z-10 h-[min(72%,640px)] md:inset-0 md:h-auto">
        <Photo
          k={p.hero}
          sizes="100vw"
          preload
          quality={80}
          alt="Pasture House: two weathered cedar volumes set low in tall grass under a soft grey sky."
        />
        <div className="absolute inset-x-0 top-0 h-48 bg-[linear-gradient(180deg,rgba(18,18,18,0.42),rgba(18,18,18,0))]" />
        <div className="absolute inset-x-0 bottom-0 h-[70%] bg-[linear-gradient(0deg,#161715_0%,rgba(22,23,21,0.6)_45%,rgba(22,23,21,0)_100%)] md:h-[82%] md:bg-[linear-gradient(0deg,rgba(18,18,18,0.86)_0%,rgba(18,18,18,0.55)_40%,rgba(18,18,18,0)_100%)]" />
      </div>

      {/* Plate caption for the photograph */}
      <Link
        href={`/work/${p.slug}`}
        className="label absolute right-[var(--gutter)] top-[calc(var(--header-h)+1rem)] hidden text-vellum/80 md:block"
      >
        <span className="link-draw">
          Plate 01 · {p.name}, {p.town}
        </span>
      </Link>

      <div className="shell flex min-h-[max(680px,100svh)] flex-col justify-end pt-[calc(var(--header-h)+min(38svh,22rem))] pb-2 md:max-h-[1180px] md:pb-4 md:pt-[calc(var(--header-h)+3rem)] md:min-h-[min(100svh,1180px)]">
        <div className="grid-12 items-end gap-y-8 pb-10 md:pb-12">
          <h1 id="hero-title" className="col-span-4 md:col-span-12 lg:col-span-8">
            <span className="label block text-vellum/85">{site.name} · Sausalito, California</span>
            <span className="display mt-5 block max-w-[17ch] text-h1">
              Architecture for new houses and renovations in Marin.
            </span>
          </h1>
          <div className="col-span-4 md:col-span-7 lg:col-span-4 lg:col-start-9 lg:pb-2">
            <p className="max-w-[40ch] text-body text-vellum/90">
              Full architectural services, from the site survey and first sketches through permits, construction
              documents and construction administration.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4">
              <Link href={site.cta.href} className="btn btn-vellum">
                {site.cta.label}
                <Arrow />
              </Link>
              <Link href="#work" className="link-arrow text-small text-vellum/90">
                See the work
                <Arrow direction="down" className="size-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Title block: what the practice does */}
        <nav aria-label="Services" className="border-t border-white/25">
          <ul className="grid grid-cols-2 md:grid-cols-4">
            {services.map((s, i) => (
              <li
                key={s.label}
                className={[
                  "border-white/25",
                  i % 2 ? "border-l" : "",
                  i === 2 ? "md:border-l" : "",
                  i > 1 ? "border-t md:border-t-0" : "",
                ].join(" ")}
              >
                <Link
                  href={s.href}
                  className={`group block h-full py-4 pr-3 ${i % 2 || i === 2 ? "pl-4" : ""} ${i === 2 ? "max-md:pl-0" : ""}`}
                >
                  <span className="label flex items-center justify-between gap-2 text-vellum/70">
                    <span className="tabular">{String(i + 1).padStart(2, "0")}</span>
                    <Arrow className="size-3 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" />
                  </span>
                  <span className="mt-1.5 block text-small font-medium text-vellum">
                    <span className="link-draw">{s.label}</span>
                  </span>
                  <span className="mt-0.5 block text-[0.8125rem] leading-snug text-vellum/75">{s.text}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}

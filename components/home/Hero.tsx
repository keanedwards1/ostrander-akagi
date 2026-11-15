import Link from "next/link";
import { Photo } from "@/components/Photo";
import { Arrow } from "@/components/ui";
import { site } from "@/content/site";
import { projects } from "@/content/projects";

/**
 * Full-bleed plate with a drawing-sheet title block along its foot.
 * The H1 carries the search phrase; the display line carries the voice.
 */
export function Hero() {
  const p = projects[0];
  return (
    <section aria-labelledby="hero-title" className="on-dark relative isolate overflow-hidden bg-basalt text-vellum">
      <div className="absolute inset-x-0 top-0 -z-10 h-[74%] md:inset-0 md:h-auto">
        <Photo
          k={p.hero}
          sizes="100vw"
          preload
          quality={80}
          alt="Pasture House: two weathered cedar volumes set low in tall grass under a soft grey sky."
        />
        {/* Shade only where type sits: under the header and along the foot */}
        <div className="absolute inset-x-0 top-0 h-48 bg-[linear-gradient(180deg,rgba(18,18,18,0.42),rgba(18,18,18,0))]" />
        <div className="absolute inset-x-0 bottom-0 h-[60%] bg-[linear-gradient(0deg,#161715_0%,rgba(22,23,21,0.6)_45%,rgba(22,23,21,0)_100%)] md:h-[78%] md:bg-[linear-gradient(0deg,rgba(18,18,18,0.82)_0%,rgba(18,18,18,0.5)_38%,rgba(18,18,18,0)_100%)]" />
      </div>

      <div className="shell flex min-h-[max(640px,100svh)] flex-col justify-end pt-[calc(var(--header-h)+3rem)] md:max-h-[1180px] md:min-h-[min(100svh,1180px)]">
        <div className="grid-12 items-end gap-y-8 pb-10 md:pb-14">
          <h1 id="hero-title" className="col-span-4 md:col-span-12 lg:col-span-9">
            <span className="label block text-vellum/85">Ostrander Akagi · Architects in Marin County</span>
            <span className="display mt-5 block text-display">
              Houses for fog,
              <br className="hidden sm:block" /> oak and bay light.
            </span>
          </h1>
          <div className="col-span-4 md:col-span-7 lg:col-span-3 lg:pb-3">
            <p className="max-w-[34ch] text-body text-vellum/90">
              An architecture practice in Sausalito providing full services for new houses and major renovations across
              Marin and San Francisco, from feasibility through construction administration.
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

        {/* Title block: like the corner of a drawing sheet */}
        <dl className="grid grid-cols-2 border-t border-white/25 text-vellum/90 md:grid-cols-12">
          <div className="py-4 pr-4 md:col-span-4">
            <dt className="label text-vellum/70">Plate 01</dt>
            <dd className="mt-1 text-small">
              <Link href={`/work/${p.slug}`} className="link-draw">
                {p.name}, {p.town}
              </Link>
            </dd>
          </div>
          <div className="border-l border-white/25 py-4 pl-4 md:col-span-3">
            <dt className="label text-vellum/70">Climate</dt>
            <dd className="mt-1 text-small">{p.climate}, West Marin</dd>
          </div>
          <div className="hidden border-l border-white/25 py-4 pl-4 md:col-span-3 md:block">
            <dt className="label text-vellum/70">Coordinates</dt>
            <dd className="label mt-1.5 tabular normal-case tracking-[0.02em] text-vellum/90">{p.coordinates}</dd>
          </div>
          <div className="hidden border-l border-white/25 py-4 pl-4 md:col-span-2 md:block">
            <dt className="label text-vellum/70">Sheet</dt>
            <dd className="label mt-1.5 tabular text-vellum/90">A-001</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}

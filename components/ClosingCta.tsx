import Link from "next/link";
import { Photo } from "@/components/Photo";
import { Arrow } from "@/components/ui";
import { site } from "@/content/site";
import type { PhotoKey } from "@/content/photos";

/** The site's single call to action, closing every page over a full-bleed photograph. */
export function ClosingCta({
  image = "marin-headlands",
  heading = "Tell us about your project.",
  body = "Send a short brief and we’ll schedule an introductory call and a property visit, usually within two weeks.",
}: {
  image?: PhotoKey;
  heading?: string;
  body?: string;
}) {
  return (
    <section aria-labelledby="closing-cta" className="on-dark relative isolate overflow-hidden bg-basalt text-vellum">
      <div className="absolute inset-0 -z-10">
        <Photo k={image} sizes="100vw" alt="" quality={70} />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(18,18,18,0.15)_0%,rgba(18,18,18,0.35)_45%,rgba(18,18,18,0.78)_100%)]" />
      </div>
      <div className="shell flex min-h-[min(92svh,860px)] flex-col justify-end pb-[clamp(3rem,2rem+4vw,6rem)] pt-40">
        <div className="grid-12 items-end gap-y-8">
          <div className="col-span-4 md:col-span-8">
            <p className="label text-vellum/85">{site.cta.label}</p>
            <h2 id="closing-cta" className="display mt-5 text-h1">
              {heading}
            </h2>
          </div>
          <div className="col-span-4 md:col-span-4">
            <p className="max-w-[38ch] text-lede text-vellum/90">{body}</p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
              <Link href={site.cta.href} className="btn btn-vellum">
                {site.cta.label}
                <Arrow />
              </Link>
              <a href={site.phone.href} className="link-draw text-small text-vellum/90">
                or call {site.phone.display}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

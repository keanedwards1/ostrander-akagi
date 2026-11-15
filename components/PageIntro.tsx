import type { ReactNode } from "react";
import { Photo } from "@/components/Photo";
import { SectionHead } from "@/components/ui";
import type { PhotoKey } from "@/content/photos";

/** Opening block for inner pages: sheet strip, H1, lede and an optional wide plate. */
export function PageIntro({
  sheet,
  eyebrow,
  title,
  lede,
  meta,
  image,
  children,
}: {
  sheet: string;
  eyebrow: string;
  title: ReactNode;
  lede?: ReactNode;
  meta?: ReactNode;
  image?: PhotoKey;
  children?: ReactNode;
}) {
  return (
    <section className="pt-[calc(var(--header-h)+clamp(2.5rem,1.5rem+4vw,6rem))]">
      <div className="shell">
        <SectionHead sheet={sheet} title={eyebrow} meta={meta} />
        <div className="grid-12 mt-10 items-end gap-y-6 md:mt-16">
          <h1 className="display col-span-4 text-h1 md:col-span-8">{title}</h1>
          {lede ? (
            <p className="col-span-4 max-w-[44ch] text-lede text-graphite md:col-span-4 md:pb-2">{lede}</p>
          ) : null}
        </div>
        {children}
      </div>
      {image ? (
        <div className="shell mt-12 md:mt-20">
          <div className="plate aspect-[4/3] md:aspect-[21/9]">
            <Photo k={image} sizes="(min-width: 1680px) 1600px, 100vw" preload quality={80} />
          </div>
        </div>
      ) : null}
    </section>
  );
}

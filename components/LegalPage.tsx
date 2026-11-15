import type { ReactNode } from "react";
import { SectionHead } from "@/components/ui";

export function LegalPage({
  sheet,
  eyebrow,
  title,
  updated,
  children,
}: {
  sheet: string;
  eyebrow: string;
  title: string;
  updated?: string;
  children: ReactNode;
}) {
  return (
    <section className="pt-[calc(var(--header-h)+clamp(2.5rem,1.5rem+4vw,6rem))] pb-[var(--section-y)]">
      <div className="shell">
        <SectionHead sheet={sheet} title={eyebrow} meta={updated ? `Updated ${updated}` : undefined} />
        <div className="grid-12 mt-10 md:mt-16">
          <h1 className="display col-span-4 text-h1 md:col-span-8">{title}</h1>
          <div className="prose-fog col-span-4 mt-12 max-w-[66ch] md:col-span-7 md:col-start-4">{children}</div>
        </div>
      </div>
    </section>
  );
}

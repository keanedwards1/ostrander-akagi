"use client";

import { useEffect, useRef, useState } from "react";
import { SectionSketch } from "@/components/brand/SectionSketch";
import { Photo } from "@/components/Photo";
import { SectionHead } from "@/components/ui";
import type { PhotoKey } from "@/content/photos";

type Step = { title: string; time: string; body: string; image: PhotoKey | "sketch" };

const steps: Step[] = [
  {
    title: "Walk the site",
    time: "Weeks 1-3",
    body: "We walk the land at different hours and in different weather, map sun, wind and views, and meet the planning department before we draw a line.",
    image: "mist-hills",
  },
  {
    title: "Sketch",
    time: "Weeks 4-10",
    body: "Hand sketches and rough models, tested against the budget early. You see three distinct directions, and we choose one together.",
    image: "sketch",
  },
  {
    title: "Drawings & permits",
    time: "Months 3-9",
    body: "Design development, engineering and the permit set, including coastal and design review where they apply. We handle every submission.",
    image: "roof-detail",
  },
  {
    title: "Build",
    time: "Months 10-24",
    body: "We stay on through construction with weekly site visits, and we review every shop drawing. You choose the builder with our help.",
    image: "framing",
  },
  {
    title: "Live in it",
    time: "Year one, and after",
    body: "We walk through the house a year after you move in, and leave a maintenance guide written for it: which finishes to oil and which to leave alone.",
    image: "garden-living",
  },
];

function Plate({ step, active }: { step: Step; active: boolean }) {
  return (
    <div
      aria-hidden={!active}
      className={`absolute inset-0 transition-opacity duration-700 ease-[var(--ease-drafting)] ${active ? "opacity-100" : "opacity-0"}`}
    >
      {step.image === "sketch" ? (
        <div className="flex h-full items-center bg-paper p-6 lg:p-10">
          <SectionSketch className="w-full text-ink" title="Hand-drafted building section through a hillside house." />
        </div>
      ) : (
        <Photo k={step.image} sizes="(min-width: 768px) 46vw, 100vw" />
      )}
    </div>
  );
}

/**
 * Five phases. On larger screens a sticky plate on the left changes as each
 * phase scrolls past; on phones every phase carries its own image.
 */
export function Process() {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section aria-labelledby="process-title" className="py-[var(--section-y)]">
      <div className="shell">
        <SectionHead sheet="A-400" title="Approach" meta="Five phases · one team throughout" />
        <div className="grid-12 mt-12 items-end gap-y-6 md:mt-20">
          <h2 id="process-title" className="heading col-span-4 text-h2 md:col-span-7">
            From a first walk to the last key.
          </h2>
          <p className="col-span-4 max-w-[44ch] text-graphite md:col-span-4 md:col-start-9">
            The same small team stays with your house from the first site visit to the year after you move in.
          </p>
        </div>

        <div className="grid-12 mt-14 md:mt-24">
          {/* Sticky plate (tablet and up) */}
          <div className="hidden md:col-span-6 md:block">
            <div className="sticky top-[calc(var(--header-h)+2rem)]">
              <div className="plate relative aspect-[4/5] max-h-[calc(100svh-var(--header-h)-6rem)] w-full">
                {steps.map((s, i) => (
                  <Plate key={s.title} step={s} active={i === active} />
                ))}
              </div>
              <p className="label mt-3 flex justify-between text-graphite tabular" aria-hidden="true">
                <span>Phase {String(active + 1).padStart(2, "0")} / 05</span>
                <span>{steps[active].title}</span>
              </p>
            </div>
          </div>

          <ol className="col-span-4 md:col-span-5 md:col-start-8">
            {steps.map((s, i) => (
              <li
                key={s.title}
                ref={(el) => {
                  refs.current[i] = el;
                }}
                data-index={i}
                aria-current={i === active ? "step" : undefined}
                className="relative border-t border-rule-strong pb-14 pt-5 md:flex md:min-h-[58svh] md:flex-col md:justify-center md:pb-0 md:pt-0"
              >
                <div className="plate relative mb-6 aspect-[4/3] md:hidden">
                  {s.image === "sketch" ? (
                    <div className="flex h-full items-center bg-paper p-4">
                      <SectionSketch className="w-full text-ink" title="Hand-drafted building section through a hillside house." />
                    </div>
                  ) : (
                    <Photo k={s.image} sizes="100vw" />
                  )}
                </div>
                <span
                  aria-hidden="true"
                  className={`absolute -top-px left-0 hidden h-[3px] bg-bay transition-[width] duration-700 ease-[var(--ease-drafting)] md:block ${i === active ? "w-24" : "w-0"}`}
                />
                <div className="md:py-10">
                  <p className={`label flex gap-4 tabular transition-colors ${i === active ? "md:text-bay" : ""} text-graphite`}>
                    <span>{String(i + 1).padStart(2, "0")}</span>
                    <span>{s.time}</span>
                  </p>
                  <h3 className="heading mt-4 text-h2">{s.title}</h3>
                  <p className="mt-5 max-w-[42ch] text-lede text-graphite">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

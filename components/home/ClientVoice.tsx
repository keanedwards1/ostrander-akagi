import { Photo } from "@/components/Photo";
import { Reveal } from "@/components/Reveal";
import { SectionHead } from "@/components/ui";

/** One voice, given room. (Placeholder testimonial for the invented studio.) */
export function ClientVoice() {
  return (
    <section aria-labelledby="voice-title" className="on-dark bg-basalt py-[var(--section-y)] text-fog">
      <div className="shell">
        <SectionHead sheet="A-600" title="In their words" meta="Gable House · Mill Valley" tone="dark" />
        <h2 id="voice-title" className="sr-only">
          What clients say
        </h2>
        <div className="grid-12 mt-12 items-center gap-y-12 md:mt-20">
          <div className="col-span-4 md:col-span-5">
            <div className="plate aspect-[4/5] bg-black/30">
              <Photo k="fog-ridge" sizes="(min-width: 768px) 40vw, 100vw" />
            </div>
          </div>
          <figure className="col-span-4 md:col-span-6 md:col-start-7">
            <Reveal>
              <blockquote>
                <p className="display text-h2 leading-[1.08] tracking-[-0.035em]">
                  “They spent a morning on our hillside in the fog before they showed us a single drawing. Four years in,
                  the house still surprises us — the winter light most of all.”
                </p>
              </blockquote>
            </Reveal>
            <figcaption className="mt-10 flex items-center gap-4 border-t border-white/20 pt-4">
              <span className="label text-fog">The owners</span>
              <span className="label text-fog-muted">Gable House, Mill Valley, 2024</span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}

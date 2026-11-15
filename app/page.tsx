import { SheetDrawing } from "@/components/brand/SheetDrawing";
import { ClosingCta } from "@/components/ClosingCta";
import { ClientVoice } from "@/components/home/ClientVoice";
import { Hero } from "@/components/home/Hero";
import { JournalTeaser } from "@/components/home/JournalTeaser";
import { Materials } from "@/components/home/Materials";
import { Process } from "@/components/home/Process";
import { SelectedWork } from "@/components/home/SelectedWork";
import { SixMarins } from "@/components/home/SixMarins";
import { Statement } from "@/components/home/Statement";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ path: "/", image: "/images/pasture-house.jpg" });

export default function Home() {
  return (
    <>
      <Hero />
      <Statement />
      <SelectedWork />
      <SixMarins />
      <Process
        sketch={
          <SheetDrawing
            id="A-901"
            className="w-full text-ink"
            title="Hand-drawn two-point perspective of the Hillside House from the southwest, with construction lines to the vanishing points."
          />
        }
      />
      <Materials />
      <ClientVoice />
      <JournalTeaser />
      <ClosingCta />
    </>
  );
}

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
      <Process />
      <Materials />
      <ClientVoice />
      <JournalTeaser />
      <ClosingCta />
    </>
  );
}

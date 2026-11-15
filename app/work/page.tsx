import { ClosingCta } from "@/components/ClosingCta";
import { PageIntro } from "@/components/PageIntro";
import { WorkIndex } from "@/components/WorkIndex";
import { projects } from "@/content/projects";
import { breadcrumbLd, JsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Work",
  description:
    "Selected houses and renovations by Ostrander Akagi Architects across Marin County — Nicasio, Mill Valley, Sausalito, Belvedere and Lagunitas.",
  path: "/work",
  image: "/images/gable-house.jpg",
});

export default function WorkPage() {
  return (
    <>
      <PageIntro
        sheet="A-200"
        eyebrow="Work"
        meta={`${String(projects.length).padStart(2, "0")} projects`}
        title="Houses shaped by the ground they stand on."
        lede="New houses, renovations and interiors from the West Marin coast to the bay shore."
      />
      <WorkIndex projects={projects} />
      <ClosingCta image="mist-hills" />
      <JsonLd data={breadcrumbLd([{ name: "Work", path: "/work" }])} />
    </>
  );
}

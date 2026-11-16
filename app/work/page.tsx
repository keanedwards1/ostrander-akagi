import { ClosingCta } from "@/components/ClosingCta";
import { PageIntro } from "@/components/PageIntro";
import { WorkIndex } from "@/components/WorkIndex";
import { projects } from "@/content/projects";
import { breadcrumbLd, JsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Work",
  description:
    "Twenty-five houses, renovations, additions and ADUs by Ostrander Akagi Architects across Marin County, from Tomales and Point Reyes Station to Sausalito and Belvedere.",
  path: "/work",
  image: "/images/gable-house.jpg",
});

export default function WorkPage() {
  const built = projects.filter((p) => !p.status);
  const sqft = projects.reduce((n, p) => n + Number(p.area.replace(/[^0-9]/g, "")), 0);
  const first = Math.min(...built.map((p) => p.year));
  const record = [
    [String(built.length), "Completed projects"],
    [`${Math.round(sqft / 1000)},000`, "Square feet designed"],
    [String(projects.filter((p) => p.type === "New house").length), "New houses"],
    [String(first), "First completed project"],
  ];
  return (
    <>
      <PageIntro
        sheet="A-200"
        eyebrow="Work"
        meta={`${String(projects.length).padStart(2, "0")} projects`}
        title="Houses shaped by the ground they stand on."
        lede="New houses, renovations, additions and ADUs, from the West Marin coast to the bay shore. Five are written up as full case studies; the rest are listed here with the facts."
      >
        <dl className="mt-14 grid grid-cols-2 border-t border-rule-strong md:mt-20 md:grid-cols-4">
          {record.map(([n, label], i) => (
            <div key={label} className={`py-5 pr-4 ${i % 2 ? "border-l border-rule pl-4" : ""} ${i === 2 ? "md:border-l md:pl-4" : ""} ${i > 1 ? "border-t border-rule md:border-t-0" : ""}`}>
              <dt className="label text-graphite">{label}</dt>
              <dd className="heading mt-2 text-h2 tabular">{n}</dd>
            </div>
          ))}
        </dl>
      </PageIntro>
      <WorkIndex projects={projects} />
      <ClosingCta image="mist-hills" />
      <JsonLd data={breadcrumbLd([{ name: "Work", path: "/work" }])} />
    </>
  );
}

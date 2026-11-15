import { Photo } from "@/components/Photo";
import { SectionHead } from "@/components/ui";
import { site } from "@/content/site";
import { breadcrumbLd, JsonLd, pageMetadata } from "@/lib/seo";
import { BriefForm } from "./BriefForm";

export const metadata = pageMetadata({
  title: "Begin a project",
  description:
    "Start a project with Ostrander Akagi Architects. Send a brief about your property in Marin County or San Francisco and we’ll schedule an initial visit, usually within two weeks.",
  path: "/contact",
  image: "/images/marin-headlands.jpg",
});

const next = [
  ["Review", "A principal reviews every inquiry and replies within two working days."],
  ["Introductory call", "Twenty minutes on the property, the budget and the schedule."],
  ["Property visit", "We visit within two weeks and send a written summary of constraints and next steps."],
];

export default function ContactPage() {
  return (
    <>
      <section className="pt-[calc(var(--header-h)+clamp(2.5rem,1.5rem+4vw,6rem))] pb-[var(--section-y)]">
        <div className="shell">
          <SectionHead sheet="A-900" title="Begin a project" meta="Project brief" />
          <div className="grid-12 mt-10 gap-y-14 md:mt-16">
            <div className="col-span-4 md:col-span-5">
              <h1 className="display text-h1">Tell us about your project.</h1>
              <p className="mt-8 max-w-[42ch] text-lede text-graphite">
                A few details are enough to start. We reply within two working days to schedule an introductory call and a property visit.
              </p>

              <ol className="mt-12 border-t border-rule-strong">
                {next.map(([t, d], i) => (
                  <li key={t} className="grid grid-cols-[2.5rem_1fr] gap-x-3 border-b border-rule py-4">
                    <span className="label pt-1 text-graphite tabular">{String(i + 1).padStart(2, "0")}</span>
                    <div>
                      <h2 className="font-medium">{t}</h2>
                      <p className="mt-1 text-small text-graphite">{d}</p>
                    </div>
                  </li>
                ))}
              </ol>

              <dl className="mt-10 grid grid-cols-2 gap-6 text-small">
                <div>
                  <dt className="label text-graphite">Call</dt>
                  <dd className="mt-1.5">
                    <a href={site.phone.href} className="link-draw tabular">
                      {site.phone.display}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="label text-graphite">Visit</dt>
                  <dd className="mt-1.5">
                    {site.address.street}
                    <br />
                    {site.address.locality}, {site.address.region}
                  </dd>
                </div>
              </dl>

              <div className="plate mt-12 hidden aspect-[4/3] md:block">
                <Photo k="marin-coast" sizes="40vw" />
              </div>
            </div>

            <div className="col-span-4 md:col-span-7 md:col-start-6 lg:col-span-6 lg:col-start-7">
              <BriefForm />
            </div>
          </div>
        </div>
      </section>
      <JsonLd data={breadcrumbLd([{ name: "Begin a project", path: "/contact" }])} />
    </>
  );
}

import { ClosingCta } from "@/components/ClosingCta";
import { JournalCard } from "@/components/home/JournalTeaser";
import { PageIntro } from "@/components/PageIntro";
import { posts } from "@/content/journal";
import { breadcrumbLd, JsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Journal",
  description:
    "Notes from Ostrander Akagi Architects on building in Marin County: coastal permits, wildfire-resilient design, materials and more.",
  path: "/journal",
  image: "/images/shore-houses.jpg",
});

export default function JournalPage() {
  return (
    <>
      <PageIntro
        sheet="A-700"
        eyebrow="Journal"
        meta={`${posts.length} articles`}
        title="Notes from the studio."
        lede="Practical notes for people planning to build or renovate in Marin, starting with coastal permits, wildfire and concrete."
      />
      <section aria-label="Articles" className="py-[clamp(3rem,2rem+4vw,6rem)]">
        <ul className="shell grid gap-x-[var(--col-gap)] gap-y-16 border-t border-rule pt-12 md:grid-cols-3">
          {posts.map((p) => (
            <li key={p.slug}>
              <JournalCard post={p} headingLevel="h2" />
            </li>
          ))}
        </ul>
      </section>
      <ClosingCta image="fog-forest" />
      <JsonLd data={breadcrumbLd([{ name: "Journal", path: "/journal" }])} />
    </>
  );
}

import { LegalPage } from "@/components/LegalPage";
import { Photo } from "@/components/Photo";
import { licenseUrl, photos } from "@/content/photos";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Photo credits",
  description: "Credits and licences for the photographs used on this website.",
  path: "/credits",
});

export default function CreditsPage() {
  return (
    <LegalPage sheet="G-003" eyebrow="Credits" title="Photo credits">
      <p>
        Photographs come from Unsplash (Unsplash License), Pexels (Pexels License) and Wikimedia Commons (Creative Commons licences as noted). All
        images are resized and colour-graded for this website; adapted Creative Commons BY-SA images are shared under the
        same licence. The buildings shown illustrate this concept website and are not the work of Ostrander Akagi Architects.
      </p>
      <ul className="not-prose mt-10 border-t border-rule-strong">
        {photos.map((p) => (
          <li key={p.key} className="grid grid-cols-[4.5rem_1fr] gap-4 border-b border-rule py-4">
            <div className="plate aspect-square">
              <Photo k={p.key} sizes="72px" alt="" />
            </div>
            <div className="text-small">
              <p className="font-medium">{p.sourceTitle}</p>
              <p className="mt-1 text-graphite">
                {p.author} ·{" "}
                <a href={licenseUrl(p.license)} rel="license noopener noreferrer">
                  {p.license}
                </a>{" "}
                ·{" "}
                <a href={p.sourcePage} rel="noopener noreferrer">
                  Source
                </a>
              </p>
            </div>
          </li>
        ))}
      </ul>
    </LegalPage>
  );
}

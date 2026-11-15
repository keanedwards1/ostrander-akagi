import { LegalPage } from "@/components/LegalPage";
import { site } from "@/content/site";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Accessibility",
  description: `${site.name}’s commitment to an accessible website, and how to tell us about a barrier.`,
  path: "/accessibility",
});

export default function AccessibilityPage() {
  return (
    <LegalPage sheet="G-002" eyebrow="Accessibility" title="Accessibility statement" updated="November 2026">
      <p>
        We want everyone to be able to use this website. It is designed and tested to meet the Web Content Accessibility
        Guidelines (WCAG) 2.2 at level AA.
      </p>
      <h2>What we’ve done</h2>
      <p>
        Text and controls meet AA contrast. Every page works with a keyboard alone, with a visible focus indicator and a
        skip link. Images have text descriptions. Motion is reduced when your device asks for it, and pages reflow at
        320px wide without losing content.
      </p>
      <h2>How we test</h2>
      <p>
        Every page is checked automatically with axe, and the menu, forms and filters have keyboard tests. We also review
        each page at phone, tablet and desktop sizes.
      </p>
      <h2>Tell us about a problem</h2>
      <p>
        If something doesn’t work for you, email <a href={`mailto:${site.email}`}>{site.email}</a> or call{" "}
        <a href={site.phone.href}>{site.phone.display}</a>. We aim to reply within two working days and will provide the
        information in another format if you need it.
      </p>
    </LegalPage>
  );
}

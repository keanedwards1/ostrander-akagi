import { LegalPage } from "@/components/LegalPage";
import { site } from "@/content/site";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Privacy",
  description: `How ${site.name} handles the personal information you share with us.`,
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <LegalPage sheet="G-001" eyebrow="Privacy" title="Privacy notice" updated="November 2026">
      <p>
        <strong>Placeholder text.</strong> This notice must be reviewed by counsel before launch, particularly for the
        California Consumer Privacy Act (CCPA/CPRA).
      </p>
      <h2>What we collect</h2>
      <p>
        When you send a project brief we receive the details you enter: your name, email, phone number if given, the
        property location and your message. We use them only to reply to you and to discuss a possible project.
      </p>
      <h2>What we don’t do</h2>
      <p>
        We don’t sell or share your information for advertising. This site sets no advertising or tracking cookies.
      </p>
      <h2>How long we keep it</h2>
      <p>
        Enquiries that don’t become projects are deleted within 24 months. You can ask us to delete yours sooner at any
        time.
      </p>
      <h2>Contact</h2>
      <p>
        Questions or requests: <a href={`mailto:${site.email}`}>{site.email}</a>.
      </p>
    </LegalPage>
  );
}

import Link from "next/link";
import { Logo, Wordmark } from "@/components/brand/Logo";
import { legalNav, nav, site } from "@/content/site";

async function CopyrightYear() {
  "use cache";
  return <>{new Date().getFullYear()}</>;
}

export function Footer() {
  return (
    <footer data-site-footer data-inert-when-menu className="on-dark bg-basalt text-fog">
      <div className="shell pt-[clamp(4rem,3rem+4vw,7rem)]">
        {/* Title-block grid, the way a drawing set closes */}
        <div className="grid-12 gap-y-12 border-t border-white/20 pt-6">
          <div className="col-span-4 md:col-span-4">
            <Logo className="h-11 w-auto text-fog" />
            <p className="mt-6 max-w-[34ch] text-small text-fog-muted">
              A residential architecture studio in Sausalito, designing houses across Marin County and San Francisco since{" "}
              {site.founded}.
            </p>
          </div>

          <div className="col-span-4 min-[440px]:col-span-2 md:col-span-2 md:col-start-6">
            <h2 className="label text-fog-muted">Index</h2>
            <ul className="mt-4 space-y-2.5">
              {[...nav, { label: "Drawings", href: "/drawings" }, { label: "Contact", href: "/contact" }].map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="link-draw">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="col-span-4 min-[440px]:col-span-2 md:col-span-2">
            <h2 className="label text-fog-muted">Studio</h2>
            <address className="mt-4 not-italic leading-relaxed">
              {site.address.street}
              <br />
              {site.address.locality}, {site.address.region} {site.address.postalCode}
              <br />
              <span className="text-fog-muted">{site.hours}</span>
            </address>
            <ul className="mt-4 space-y-2.5">
              <li>
                <a href={site.phone.href} className="link-draw tabular">
                  {site.phone.display}
                </a>
              </li>
              <li>
                <a href={`mailto:${site.email}`} className="link-draw [overflow-wrap:anywhere]">
                  {site.email.replace("@", "@\u200B")}
                </a>
              </li>
            </ul>
          </div>

          <div className="col-span-4 md:col-span-3">
            <h2 className="label text-fog-muted">Where we work</h2>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-1.5 text-small text-fog/90">
              {site.towns.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        </div>

      </div>

      {/* Signature: the hand-lettered wordmark, edge to edge */}
      <div className="shell mt-16 md:mt-24" aria-hidden="true">
        <Wordmark className="block h-auto w-full text-fog/90" />
      </div>

      <div className="shell mt-8 pb-[max(2rem,env(safe-area-inset-bottom))]">
        <div className="flex flex-col gap-4 border-t border-white/20 pt-5 text-[0.8125rem] text-fog-muted md:flex-row md:items-center md:justify-between">
          <p className="tabular">
            © <CopyrightYear /> {site.legalName} · {site.license}
          </p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {legalNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="link-draw">
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <a href={site.instagram} className="link-draw" rel="noopener noreferrer" target="_blank">
                Instagram<span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}

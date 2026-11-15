import type { Metadata } from "next";
import { site } from "@/content/site";

type PageMeta = {
  title?: string;
  description?: string;
  path: string;
  image?: string;
  type?: "website" | "article";
};

/** Consistent per-page metadata: canonical, Open Graph and Twitter in one place. */
export function pageMetadata({ title, description = site.description, path, image, type = "website" }: PageMeta): Metadata {
  const url = path === "/" ? "/" : path;
  return {
    // Omit the key entirely when unset, or it would erase the layout's default title.
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: url },
    openGraph: {
      type,
      url,
      siteName: site.name,
      title: title ? `${title} | ${site.name}` : site.name,
      description,
      locale: "en_US",
      ...(image ? { images: [{ url: image, width: 2400, height: 1600 }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: title ? `${title} | ${site.name}` : site.name,
      description,
      ...(image ? { images: [image] } : {}),
    },
  };
}

const abs = (path: string) => `${site.url}${path}`;

export const organizationLd = () => ({
  "@context": "https://schema.org",
  "@type": ["ProfessionalService", "LocalBusiness"],
  "@id": abs("/#studio"),
  name: site.name,
  legalName: site.legalName,
  description: site.description,
  url: site.url,
  logo: abs("/brand/icon-512.png"),
  image: abs("/images/pasture-house.jpg"),
  telephone: site.phone.href.replace("tel:", ""),
  email: site.email,
  foundingDate: String(site.founded),
  priceRange: "$$$$",
  address: {
    "@type": "PostalAddress",
    streetAddress: site.address.street,
    addressLocality: site.address.locality,
    addressRegion: site.address.region,
    postalCode: site.address.postalCode,
    addressCountry: site.address.country,
  },
  geo: { "@type": "GeoCoordinates", latitude: site.geo.lat, longitude: site.geo.lng },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens: "09:00",
      closes: "18:00",
    },
  ],
  areaServed: [
    { "@type": "AdministrativeArea", name: "Marin County, California" },
    ...site.towns.map((t) => ({ "@type": "City", name: `${t}, California` })),
  ],
  knowsAbout: [
    "Residential architecture",
    "Hillside houses",
    "Coastal development permits",
    "Wildfire-resilient design",
    "Renovation",
  ],
  sameAs: [site.instagram],
});

export const websiteLd = () => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": abs("/#website"),
  url: site.url,
  name: site.name,
  publisher: { "@id": abs("/#studio") },
  inLanguage: "en-US",
});

export const breadcrumbLd = (items: { name: string; path: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [{ name: "Home", path: "/" }, ...items].map((it, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: it.name,
    item: abs(it.path),
  })),
});

/** Renders JSON-LD safely (escapes `<` so content can never close the script tag). */
export function JsonLd({ data }: { data: object | object[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

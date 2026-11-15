/**
 * Studio-wide facts. Ostrander Akagi is an invented practice: every name, number and
 * address here is a placeholder to be replaced before launch.
 *  - Phone uses the reserved 555-01xx range.
 *  - The domain uses the reserved `.example` TLD until a real one is chosen.
 */
export const site = {
  name: "Ostrander Akagi Architects",
  shortName: "Ostrander Akagi",
  legalName: "Ostrander Akagi Architects, Inc.",
  tagline: "Architects for Marin County and San Francisco",
  description:
    "Ostrander Akagi is a residential architecture studio in Sausalito designing houses across Marin County and San Francisco — shaped by fog, oak, and bay light, and built to last a century.",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://ostranderakagi.example").replace(/\/$/, ""),
  founded: 2009,
  phone: { display: "(415) 555-0142", href: "tel:+14155550142" },
  email: "studio@ostranderakagi.example",
  address: {
    street: "Caledonia Street",
    locality: "Sausalito",
    region: "CA",
    postalCode: "94965",
    country: "US",
  },
  geo: { lat: 37.8591, lng: -122.4853 },
  hours: "Mon–Fri, 9am–6pm",
  license: "CA Architect Lic. C-XXXXX",
  instagram: "https://www.instagram.com/",
  towns: [
    "Sausalito",
    "Mill Valley",
    "Tiburon",
    "Belvedere",
    "Ross",
    "Kentfield",
    "San Anselmo",
    "Larkspur",
    "Stinson Beach",
    "Bolinas",
    "Inverness",
    "Nicasio",
    "San Francisco",
  ],
  cta: { label: "Begin a project", href: "/contact" },
} as const;

export const nav = [
  { label: "Work", href: "/work" },
  { label: "Studio", href: "/studio" },
  { label: "Approach", href: "/approach" },
  { label: "Journal", href: "/journal" },
] as const;

export const legalNav = [
  { label: "Privacy", href: "/privacy" },
  { label: "Accessibility", href: "/accessibility" },
  { label: "Photo credits", href: "/credits" },
] as const;

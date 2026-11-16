import type { SheetId } from "@/components/brand/sheet-index";
import type { PhotoKey } from "./photos";

/**
 * Journal articles. These are written for search intent (what Marin homeowners
 * actually look up before hiring an architect). They are general guidance,
 * not legal or code advice, and say so on the page.
 */
export type Post = {
  slug: string;
  title: string;
  dek: string;
  category: "Planning" | "Resilience" | "Materials";
  date: string; // ISO
  minutes: number;
  image: PhotoKey;
  /** figure: a sheet from the Hillside House set, shown after the block */
  body: {
    heading?: string;
    paragraphs: string[];
    figure?: { sheet: SheetId; note: string };
  }[];
};

export const posts: Post[] = [
  {
    slug: "building-in-marins-coastal-zone",
    title: "Building in Marin’s Coastal Zone: what to expect",
    dek: "If your lot is near the ocean or the bay, a second layer of review may apply. This is how it usually goes, and how to plan time and budget for it.",
    category: "Planning",
    date: "2026-10-08",
    minutes: 7,
    image: "shore-houses",
    body: [
      {
        paragraphs: [
          "Much of West Marin and parts of the bay shore fall inside California’s Coastal Zone. In those areas, a project usually needs a coastal development permit in addition to the normal building permit, and it is reviewed against the local coastal programme as well as the zoning code.",
          "For homeowners, the main effect is on the schedule. Coastal review adds public notice, sometimes a hearing and in some cases an appeal, so planning a coastal project usually takes longer than planning the same house inland.",
        ],
      },
      {
        heading: "Commission the surveys first",
        paragraphs: [
          "Commission surveys and reports before design begins: wetland and creek setbacks, a geotechnical report on slope stability, public view corridors, and a sea-level rise assessment for the life of the house. These questions shape what can be built and where, and answering them before design begins avoids redesign later.",
          "We also meet planning staff early, with sketches rather than finished drawings. A short conversation at that stage often clarifies which issues will matter most for a particular parcel.",
        ],
        figure: {
          sheet: "A-001",
          note: "The site plan is where the survey results go: property lines and setbacks, two-foot contours, and the oaks and redwoods to be protected.",
        },
      },
      {
        heading: "Planning for coastal review",
        paragraphs: [
          "Build coastal review into the schedule from the first conversation, budget for the additional reports it may require, and choose a design team that has been through the process in your jurisdiction.",
          "This article is general guidance. Requirements vary by parcel and change over time; always confirm the rules for your lot with the County of Marin or your city’s planning department.",
        ],
      },
    ],
  },
  {
    slug: "designing-for-wildfire-in-marin",
    title: "Designing a fire-resilient house in the wildland-urban interface",
    dek: "Most of Marin sits near wildland. A fire-resistant house comes from many small decisions, from the vents to the planting next to the walls.",
    category: "Resilience",
    date: "2026-09-02",
    minutes: 6,
    image: "fog-forest",
    body: [
      {
        paragraphs: [
          "California’s building code has specific requirements for houses in designated fire hazard areas, and much of Marin falls within them. Those rules set a baseline. Good design goes further, because most houses lost to wildfire are ignited by embers rather than by the flame front itself.",
        ],
      },
      {
        heading: "Where embers get in",
        paragraphs: [
          "Vents, gutters, decks, eaves and the junction between roof and wall are where embers lodge. We specify ember-resistant vents, enclose eaves, keep gutters simple and accessible, and detail decks so debris cannot collect beneath them.",
          "The first five feet around the house matter most. We design that zone as hardscape and low, well-watered planting, and draw it on the landscape plan.",
        ],
      },
      {
        heading: "Materials that age well and burn poorly",
        paragraphs: [
          "We use Class A roofs, cement-based or treated cladding where exposure is highest, tempered glass, and steel or concrete at the base of the walls. Timber is still part of the house, in places where it is protected.",
          "This article is general guidance, not a code review. Requirements depend on your parcel’s hazard designation; confirm them with your local fire authority.",
        ],
      },
    ],
  },
  {
    slug: "board-formed-concrete",
    title: "Board-formed concrete, from formwork to finish",
    dek: "Board-formed concrete carries the grain of the timber it was cast against. This is why we use it and what it takes to get right.",
    category: "Materials",
    date: "2026-07-21",
    minutes: 5,
    image: "white-stair",
    body: [
      {
        paragraphs: [
          "Board-formed concrete is cast against rough-sawn boards instead of smooth panels, so the finished wall carries the grain, knots and joints of the wood. On a hillside it is often the simplest way to hold back the ground, and it ages without paint.",
        ],
      },
      {
        heading: "The work happens before the pour",
        paragraphs: [
          "Everything visible is decided in the formwork: board width, how the joints line up with openings, where the tie holes fall. We draw the formwork as carefully as the wall itself and review a full-size mock-up panel before the first pour.",
          "Mix, vibration and weather all affect the surface. A good concrete contractor will tell you which of these they can control and which they cannot. We plan for that variation.",
        ],
        figure: {
          sheet: "A-501",
          note: "Detail 3 shows a 12-inch board-formed retaining wall at its footing, with the reinforcing, waterproofing and perforated drain behind it.",
        },
      },
    ],
  },
];

export const postBySlug = (slug: string) => posts.find((p) => p.slug === slug);

export const formatDate = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

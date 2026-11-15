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
  body: { heading?: string; paragraphs: string[] }[];
};

export const posts: Post[] = [
  {
    slug: "building-in-marins-coastal-zone",
    title: "Building in Marin’s Coastal Zone: what to expect",
    dek: "If your lot is near the ocean or the bay, a second layer of review may apply. Here is how it usually unfolds, and how to plan time and budget around it.",
    category: "Planning",
    date: "2026-10-08",
    minutes: 7,
    image: "shore-houses",
    body: [
      {
        paragraphs: [
          "Much of West Marin and parts of the bay shore fall inside California’s Coastal Zone. In those areas, a project usually needs a coastal development permit in addition to the normal building permit, and it is reviewed against the local coastal programme as well as the zoning code.",
          "For homeowners, the practical effect is time. Coastal review adds steps — public notice, sometimes a hearing, and in some cases the possibility of appeal — so the planning phase of a coastal project is typically longer than an equivalent inland one.",
        ],
      },
      {
        heading: "Start with the site, not the drawings",
        paragraphs: [
          "The most useful early work is a careful site study: wetlands and creeks, slope stability, public views, and how the lot will be affected by sea-level rise over the life of the house. These questions shape what can be built and where, and answering them before design begins avoids redesign later.",
          "We also meet planning staff early, with sketches rather than finished drawings. A short conversation at that stage often clarifies which issues will matter most for a particular parcel.",
        ],
      },
      {
        heading: "Plan for it",
        paragraphs: [
          "Build coastal review into the schedule from the first conversation, budget for the additional reports it may require, and choose a design team that has been through the process in your jurisdiction.",
          "This article is general guidance. Requirements vary by parcel and change over time; always confirm the rules for your lot with the County of Marin or your city’s planning department.",
        ],
      },
    ],
  },
  {
    slug: "designing-for-wildfire-in-marin",
    title: "Designing a fire-resilient house in the wildland–urban interface",
    dek: "Most of Marin sits near wildland. Fire-resistant design is less about one material than about many small decisions made together.",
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
          "The first five feet around the house matter most. We design that zone as hardscape and low, well-watered planting, and draw it into the landscape plan rather than leaving it to chance.",
        ],
      },
      {
        heading: "Materials that age well and burn poorly",
        paragraphs: [
          "Class A roofs, cement-based or treated cladding where exposure is highest, tempered glazing, and steel or concrete at the base of the walls. Timber still has a place — it is simply placed where it is protected.",
          "This article is general guidance, not a code review. Requirements depend on your parcel’s hazard designation; confirm them with your local fire authority.",
        ],
      },
    ],
  },
  {
    slug: "board-formed-concrete",
    title: "Board-formed concrete, from formwork to finish",
    dek: "Concrete that carries the grain of the timber it was cast against. Why we use it, and what it takes to get right.",
    category: "Materials",
    date: "2026-07-21",
    minutes: 5,
    image: "white-stair",
    body: [
      {
        paragraphs: [
          "Board-formed concrete is cast against rough-sawn boards instead of smooth panels, so the finished wall carries the grain, knots and joints of the wood. On a hillside it is often the most honest way to hold back the ground, and it ages without needing paint.",
        ],
      },
      {
        heading: "The work happens before the pour",
        paragraphs: [
          "Everything visible is decided in the formwork: board width, how the joints line up with openings, where the tie holes fall. We draw the formwork as carefully as the wall itself and review a full-size mock-up on site before the first pour.",
          "Mix, vibration and weather all affect the surface. A good concrete contractor will tell you which of these they can control and which they cannot. We plan for that variation rather than fight it.",
        ],
      },
    ],
  },
];

export const postBySlug = (slug: string) => posts.find((p) => p.slug === slug);

export const formatDate = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

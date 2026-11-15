import type { PhotoKey } from "./photos";

/**
 * Invented projects for the invented Ostrander Akagi studio. Copy is placeholder,
 * written to show the voice and structure of real case studies.
 */
export type Project = {
  slug: string;
  number: string;
  name: string;
  town: string;
  year: number;
  type: "New house" | "Renovation" | "Interiors";
  programme: string;
  area: string;
  climate: string;
  coordinates: string;
  hero: PhotoKey;
  /** Crop used in the homepage index. */
  cover: PhotoKey;
  gallery: PhotoKey[];
  summary: string;
  story: string[];
  team: string;
  builder: string;
};

export const projects: Project[] = [
  {
    slug: "pasture-house",
    number: "01",
    name: "Pasture House",
    town: "Nicasio",
    year: 2025,
    type: "New house",
    programme: "Three-bedroom house and studio on a working ranch",
    area: "2,900 sq ft",
    climate: "Pasture",
    coordinates: "38.06° N, 122.70° W",
    hero: "pasture-house",
    cover: "pasture-house",
    gallery: ["pasture-house", "marin-pasture", "mat-cedar", "roof-detail"],
    summary:
      "Two low cedar volumes set into tall grass, angled to frame the reservoir and turn their backs on the afternoon wind.",
    story: [
      "The site is an open shoulder of grazing land above Nicasio Reservoir, where fog arrives most summer evenings and the wind rarely stops. The owners asked for a house that would feel sheltered without hiding from the landscape they had bought it for.",
      "We split the programme into two volumes — living and sleeping — and set them at a slight angle to each other. The gap between them makes a sheltered court on the lee side, and each room gets a long view in one direction rather than glass on every side.",
      "Cladding is unfinished western red cedar that will weather to the silver of the old ranch buildings below. Roofs are standing-seam steel, Class A, and the landscape returns to native bunchgrass within a few metres of the walls.",
    ],
    team: "Ostrander Akagi Architects with structural engineering by a Marin-based consultant",
    builder: "General contractor to be confirmed",
  },
  {
    slug: "gable-house",
    number: "02",
    name: "Gable House",
    town: "Mill Valley",
    year: 2024,
    type: "New house",
    programme: "Family house on a wooded lot",
    area: "3,400 sq ft",
    climate: "Redwood canyon",
    coordinates: "37.90° N, 122.54° W",
    hero: "gable-house",
    cover: "gable-house",
    gallery: ["gable-house", "garden-living", "light-slats", "mat-limewash"],
    summary:
      "A simple cedar gable that opens fully to a south-facing deck — the brightest corner of a dim, beautiful canyon lot.",
    story: [
      "Canyon lots in Mill Valley trade sunlight for shelter. We spent a winter tracking where light actually landed on this one and found a single bright clearing, about forty feet across.",
      "The house is placed at its edge. A tall gable volume holds the living space; its south wall is almost entirely sliding glass, opening to a deck that catches sun from late morning onward.",
      "Inside, limewashed fir battens soften the light and absorb sound. A clerestory along the ridge pulls daylight down into the back of the plan, where the trees would otherwise keep it dark.",
    ],
    team: "Ostrander Akagi Architects",
    builder: "General contractor to be confirmed",
  },
  {
    slug: "garden-house",
    number: "03",
    name: "Garden House",
    town: "Sausalito",
    year: 2024,
    type: "Renovation",
    programme: "Hillside renovation and garden wing",
    area: "2,600 sq ft",
    climate: "Bay edge",
    coordinates: "37.86° N, 122.49° W",
    hero: "garden-kitchen",
    cover: "garden-kitchen",
    gallery: ["garden-kitchen", "garden-living", "white-stair", "studio-interior"],
    summary:
      "A 1960s hillside house reworked around its garden: one long room under a concrete ceiling, ending in a single sheet of glass.",
    story: [
      "The original house had good bones and no connection to its own garden. Every room faced the street and the bay beyond, and the garden behind it was reached by a narrow side path.",
      "We turned the plan inside out. A new garden wing replaces a failing addition, its exposed concrete ceiling running the full length of the room to a frameless window at the far end.",
      "The kitchen became the hinge between old and new, with a picture window cut deliberately low so you see the garden while you work.",
    ],
    team: "Ostrander Akagi Architects",
    builder: "General contractor to be confirmed",
  },
  {
    slug: "ribbon-house",
    number: "04",
    name: "Ribbon House",
    town: "Belvedere",
    year: 2023,
    type: "New house",
    programme: "Waterfront house behind a curved cedar screen",
    area: "4,100 sq ft",
    climate: "Bay edge",
    coordinates: "37.87° N, 122.46° W",
    hero: "ribbon-house",
    cover: "ribbon-house",
    gallery: ["ribbon-house", "mat-cedar", "concrete-stair", "mat-steel"],
    summary:
      "A single curved wall of vertical cedar wraps the street side, giving privacy on a tight lot and opening entirely to the water.",
    story: [
      "Belvedere lots are small and close together, and this one sits on a busy lane. The clients wanted a house that gave nothing away to the street and everything to the bay.",
      "A curved screen of vertical cedar fins runs the length of the lot. It hides the entry and the stair, softens the turn of the lane, and casts moving shadows into the hall through the day.",
      "Behind it the house is glass and board-formed concrete, raised above projected high-water levels on a concrete plinth that doubles as the garden wall.",
    ],
    team: "Ostrander Akagi Architects",
    builder: "General contractor to be confirmed",
  },
  {
    slug: "redwood-cabin",
    number: "05",
    name: "Redwood Cabin",
    town: "Lagunitas",
    year: 2022,
    type: "Renovation",
    programme: "Restoration of a 1940s cabin and new deck",
    area: "1,100 sq ft",
    climate: "Redwood canyon",
    coordinates: "38.01° N, 122.70° W",
    hero: "redwood-cabin",
    cover: "redwood-cabin",
    gallery: ["redwood-cabin", "marin-redwood", "framing", "fog-forest"],
    summary:
      "A careful restoration of a board-and-batten cabin, with a stepped redwood deck that follows the slope down to the creek.",
    story: [
      "The cabin was built in the 1940s as a summer place and never quite became a house. The owners wanted to live in it year-round without losing what made it special.",
      "We kept the frame, rebuilt the foundation, and added insulation, a heat pump and new windows within the original openings. Fire-hardening — ember-resistant vents, a Class A roof, and a cleared five-foot zone — was built into the work, not bolted on.",
      "The new deck steps down the hillside in short flights, each landing a place to sit, so the slope becomes part of the house rather than an obstacle to it.",
    ],
    team: "Ostrander Akagi Architects",
    builder: "General contractor to be confirmed",
  },
];

export const projectBySlug = (slug: string) => projects.find((p) => p.slug === slug);

/**
 * Single source of truth for every photograph on the site.
 *
 * - `scripts/fetch-images.ts` downloads each entry, grades it, and writes
 *   `public/images/<key>.jpg`.
 * - The `/credits` page renders this list.
 * - `tests/photos.spec.ts` fails if any entry is missing alt text or credit.
 *
 * Unsplash photos use the Unsplash License (free for commercial use, no
 * attribution required — we credit anyway). Wikimedia Commons photos keep
 * their original CC licence; our graded versions are adaptations shared
 * under the same terms.
 *
 * NOTE: the buildings shown are real buildings by other designers, used to
 * illustrate the invented Ostrander Akagi studio. Replace before representing a
 * real practice.
 */

export type License = "Unsplash License" | "CC0" | "CC BY-SA 2.0" | "CC BY-SA 3.0" | "CC BY-SA 4.0";

export type Photo = {
  key: string;
  alt: string;
  author: string;
  license: License;
  /** Page a human can visit to verify the licence. */
  sourcePage: string;
  /** Machine download URL. Unsplash entries use the official download endpoint. */
  download: string;
  /** Real-world subject/location as stated by the source, for the credits page. */
  sourceTitle: string;
  /** CSS object-position used when the image is cropped. */
  focus?: string;
  width?: number;
  height?: number;
};

const unsplash = (id: string, cdnPath: string) => ({
  sourcePage: `https://unsplash.com/photos/${id}`,
  // Stable CDN file resolved once from the official download endpoint.
  download: `https://images.unsplash.com/${cdnPath}?fm=jpg&q=90&w=3000`,
  license: "Unsplash License" as const,
});

const LICENSE_URLS: Record<License, string> = {
  "Unsplash License": "https://unsplash.com/license",
  CC0: "https://creativecommons.org/publicdomain/zero/1.0/",
  "CC BY-SA 2.0": "https://creativecommons.org/licenses/by-sa/2.0/",
  "CC BY-SA 3.0": "https://creativecommons.org/licenses/by-sa/3.0/",
  "CC BY-SA 4.0": "https://creativecommons.org/licenses/by-sa/4.0/",
};
export const licenseUrl = (l: License) => LICENSE_URLS[l];

export const photos = [
  // ── Projects ────────────────────────────────────────────────────────────
  {
    key: "pasture-house",
    alt: "A low timber house with two weathered cedar volumes sits in tall wild grass beneath a pale overcast sky.",
    author: "Karsten Winegeart",
    sourceTitle: "A house sitting on top of a lush green hillside (Akureyri, Iceland)",
    focus: "50% 64%",
    ...unsplash("xUyOWyCjJ_I", "photo-1725571712202-73d2a270d4c5"),
  },
  {
    key: "gable-house",
    alt: "A cedar-clad gable house with tall sliding glass doors opening onto a wide timber deck and lawn.",
    author: "Jon Flobrant",
    sourceTitle: "A wooden house with a deck and patio (Kalmar, Sweden)",
    focus: "50% 55%",
    ...unsplash("En5VD9IWJ24", "photo-1704307163247-cde12ba3ff28"),
  },
  {
    key: "ribbon-house",
    alt: "A tall curved wall of vertical cedar boards catches late sun against a deep blue sky.",
    author: "Jason Leung",
    sourceTitle: "Modern wooden building exterior with curved facade",
    focus: "60% 40%",
    ...unsplash("rn7TtBdzkBk", "photo-1758239652037-c6a3a0367dad"),
  },
  {
    key: "redwood-cabin",
    alt: "A board-and-batten cabin with a stepped redwood deck stands on a slope among tall conifers in mist.",
    author: "Sander Traa",
    sourceTitle: "Cabin among pines in fog",
    focus: "55% 70%",
    ...unsplash("fjRy9faj5_k", "photo-1650969206164-38b2ed269a05"),
  },
  {
    key: "garden-living",
    alt: "A long living room under a raw concrete ceiling ends in a full-height window onto a garden and hills.",
    author: "Caroline Badran",
    sourceTitle: "Modern living room with large windows and scenic view",
    focus: "50% 60%",
    ...unsplash("12WFO8yWrsw", "photo-1758565811176-ccd94357a844"),
  },
  {
    key: "garden-kitchen",
    alt: "A pale kitchen with a stone island and a wide picture window framing a palm and flowering trees.",
    author: "Cat Han",
    sourceTitle: "Modern kitchen with island and large window",
    focus: "45% 50%",
    ...unsplash("VgyN_CWXQVM", "photo-1617228069096-4638a7ffc906"),
  },
  {
    key: "studio-interior",
    alt: "A calm interior lined floor to ceiling with thin vertical timber slats, with low seating along the wall.",
    author: "Szobota Zsuzsi",
    sourceTitle: "Modern interior with wooden slatted walls and seating areas",
    ...unsplash("Vh-PU2TLZHE", "photo-1777613359399-d13a513aa571"),
  },
  // ── Details & process ───────────────────────────────────────────────────
  {
    key: "light-slats",
    alt: "A pale stair climbs beneath a louvred canopy, cut by a sharp diagonal of shadow.",
    author: "Chuang XY",
    sourceTitle: "Diagonals and light through slatted roof",
    ...unsplash("jPSwYWedgUs", "photo-1767606115172-61379dddf60e"),
  },
  {
    key: "roof-detail",
    alt: "Black-and-white study of two shingled roof planes meeting at a sharp eave.",
    author: "Elimende Inagella",
    sourceTitle: "Grayscale photo of wooden house",
    ...unsplash("TWvOFTXoEf0", "photo-1607880687013-8d7919391de8"),
  },
  {
    key: "white-stair",
    alt: "White concrete stairs zigzag in sharp sunlight and shadow.",
    author: "Azka Rayhansyah",
    sourceTitle: "Zigzag staircase in white concrete",
    ...unsplash("ZTPPRm3PpGo", "photo-1545193541-043172845306"),
  },
  {
    key: "concrete-stair",
    alt: "Black-and-white view down a quiet concrete stairwell with a slim steel handrail.",
    author: "Jakub Żerdzicki",
    sourceTitle: "Concrete stairwell",
    ...unsplash("KfAjfK-io_c", "photo-1738563494987-4b8ce3dee7d0"),
  },
  {
    key: "framing",
    alt: "Fresh timber wall and roof framing of a house under construction, lit by low sun.",
    author: "Troy Mortier",
    sourceTitle: "A house being built with wooden framing (Clyde North, Australia)",
    ...unsplash("dUYELbt-H-E", "photo-1676803210608-39cdef6a505c"),
  },
  // ── Materials ───────────────────────────────────────────────────────────
  {
    key: "mat-cedar",
    alt: "A deep grid of timber fins shades the glazing of a facade.",
    author: "Merio09",
    sourceTitle: "Timber screen facade",
    ...unsplash("qPIzox2ssUg", "photo-1724005339761-ac4c0e28b0e8"),
  },
  {
    key: "mat-limewash",
    alt: "Limewashed timber battens fixed to a pegged rail, the grain showing through the white.",
    author: "Claudio Schwarz",
    sourceTitle: "Whitewashed timber slats",
    ...unsplash("kTnT4FbcTvg", "photo-1578575779996-a1cc9df47a1d"),
  },
  {
    key: "mat-stone",
    alt: "Dry-laid dark stone wall with lichen on irregular blocks.",
    author: "Ryo Yoshitake",
    sourceTitle: "Black rock stacked to each other",
    ...unsplash("DroZOzOcYJg", "photo-1508344391098-d8e70224b163"),
  },
  {
    key: "mat-steel",
    alt: "Weathering steel surface with layered rust in orange and umber bands.",
    author: "K8",
    sourceTitle: "A close up of a rusted metal surface",
    ...unsplash("EWLBteE2o5o", "photo-1557120602-d886100310f7"),
  },
  // ── Landscape ───────────────────────────────────────────────────────────
  {
    key: "fog-forest",
    alt: "Low cloud drifts across a steep slope of dense conifers.",
    author: "Mariko Margetson",
    sourceTitle: "Fog over forested hills",
    focus: "50% 70%",
    ...unsplash("GYYI0EcMJaU", "photo-1604467512585-37fe19d1cdc8"),
  },
  {
    key: "shore-houses",
    alt: "Houses among trees line a grey beach under heavy clouds.",
    author: "Howard Walsh",
    sourceTitle: "Coastal village in calm mist",
    ...unsplash("m3376urYSSw", "photo-1774537686523-e653d80b8d48"),
  },
  {
    key: "fog-ridge",
    alt: "A bank of fog pours over a grassy ridge lined with dark trees in low golden light.",
    author: "Joshua Sortino",
    sourceTitle: "Sunset beyond the fog (Unsplash, via Wikimedia Commons)",
    license: "CC0",
    sourcePage: "https://commons.wikimedia.org/wiki/File:Sunset_beyond_the_fog_(Unsplash).jpg",
    download: "https://upload.wikimedia.org/wikipedia/commons/a/a0/Sunset_beyond_the_fog_%28Unsplash%29.jpg",
    focus: "60% 50%",
  },
  {
    key: "mist-hills",
    alt: "Layers of low cloud drift over dark, wooded hills in soft morning light.",
    author: "Joshua Sortino",
    sourceTitle: "Into the Mist (Unsplash, via Wikimedia Commons)",
    license: "CC0",
    sourcePage: "https://commons.wikimedia.org/wiki/File:Into_the_Mist_(Unsplash).jpg",
    download: "https://upload.wikimedia.org/wikipedia/commons/1/16/Into_the_Mist_%28Unsplash%29.jpg",
  },
  // ── Marin (real places) ─────────────────────────────────────────────────
  {
    key: "marin-coast",
    alt: "Stinson Beach and the Bolinas sand spit seen from the hills above, under a soft grey sky.",
    author: "Buzzlovestravel",
    sourceTitle: "Stinson Beach, California",
    license: "CC BY-SA 4.0",
    sourcePage: "https://commons.wikimedia.org/wiki/File:StinsonBeach7.jpg",
    download: "https://upload.wikimedia.org/wikipedia/commons/8/8f/StinsonBeach7.jpg",
    focus: "70% 50%",
  },
  {
    key: "marin-ridge",
    alt: "Fog lifts off Bolinas Lagoon below a ridge of Douglas fir, seen from the slopes above Stinson Beach.",
    author: "Buzzlovestravel",
    sourceTitle: "Stinson Beach and Bolinas Lagoon from the ridge",
    license: "CC BY-SA 4.0",
    sourcePage: "https://commons.wikimedia.org/wiki/File:StinsonBeach2.jpg",
    download: "https://upload.wikimedia.org/wikipedia/commons/5/57/StinsonBeach2.jpg",
  },
  {
    key: "marin-redwood",
    alt: "Old-growth redwood trunks rise from a green understory in Muir Woods.",
    author: "Gzzz",
    sourceTitle: "Muir Woods, July 2022",
    license: "CC BY-SA 4.0",
    sourcePage: "https://commons.wikimedia.org/wiki/File:Muir_woods_July_2022.jpg",
    download: "https://upload.wikimedia.org/wikipedia/commons/0/06/Muir_woods_July_2022.jpg",
  },
  {
    key: "marin-oak",
    alt: "Dark oaks and bay laurels on a dry golden hillside on Bolinas Ridge at dusk.",
    author: "Trance addict (Wikimedia Commons)",
    sourceTitle: "Bolinas Ridge, east of Stinson Beach, California",
    license: "CC BY-SA 3.0",
    sourcePage: "https://commons.wikimedia.org/wiki/File:Bolinas_Ridge,_east_of_Stinson_Beach,_California.JPG",
    download: "https://upload.wikimedia.org/wikipedia/commons/c/ce/Bolinas_Ridge%2C_east_of_Stinson_Beach%2C_California.JPG",
  },
  {
    key: "marin-marsh",
    alt: "Tidal marsh and mudflats of Richardson Bay with low cloud resting on the Tiburon hills.",
    author: "Frank Schulenburg",
    sourceTitle: "Richardson Bay marsh as seen from Blackie's Pasture",
    license: "CC BY-SA 3.0",
    sourcePage: "https://commons.wikimedia.org/wiki/File:Richardson_Bay_marsh_as_seen_from_Blackie%27s_Pasture.jpg",
    download: "https://upload.wikimedia.org/wikipedia/commons/9/91/Richardson_Bay_marsh_as_seen_from_Blackie%27s_Pasture.jpg",
  },
  {
    key: "marin-pasture",
    alt: "Nicasio Reservoir winds between grazed hills under a low ceiling of fog.",
    author: "Mx. Granger",
    sourceTitle: "Nicasio Reservoir 3",
    license: "CC0",
    sourcePage: "https://commons.wikimedia.org/wiki/File:Nicasio_Reservoir_3.jpg",
    download: "https://upload.wikimedia.org/wikipedia/commons/e/e5/Nicasio_Reservoir_3.jpg",
  },
  {
    key: "marin-headlands",
    alt: "Coastal scrub in the Marin Headlands fading into dense grey fog.",
    author: "Tony Webster",
    sourceTitle: "Foggy Marin Headlands, California",
    license: "CC BY-SA 2.0",
    sourcePage: "https://commons.wikimedia.org/wiki/File:Foggy_Marin_Headlands_California_Bay_Area_(28319994443).jpg",
    download: "https://upload.wikimedia.org/wikipedia/commons/7/7c/Foggy_Marin_Headlands_California_Bay_Area_%2828319994443%29.jpg",
    focus: "50% 70%",
  },
] as const satisfies readonly Photo[];

export type PhotoKey = (typeof photos)[number]["key"];

export const photo = (key: PhotoKey): Photo => {
  const p = photos.find((x) => x.key === key);
  if (!p) throw new Error(`Unknown photo ${key}`);
  return p;
};

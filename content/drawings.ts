import type { SheetId } from "@/components/brand/sheet-index";

export type Sheet = {
  id: SheetId;
  name: string;
  scale: string;
  description: string;
};

/** The Hillside House set: one entry per sheet, used wherever a sheet is shown. */
export const drawingSet: Sheet[] = [
  {
    id: "A-001",
    name: "Site plan",
    scale: "1″ = 20′-0″",
    description:
      "Site plan: the 110 by 110 foot lot with property lines, setbacks, 2-foot existing contours, existing oaks and redwoods, the paver driveway, and the house roof plan with finished floor elevations.",
  },
  {
    id: "A-101",
    name: "Level 1 plan",
    scale: "1/8″ = 1′-0″",
    description:
      "Level 1 plan: bedroom, bath, closet and a mechanical room behind the board-formed concrete retaining wall, with the stair up and the glazed south wall.",
  },
  {
    id: "A-102",
    name: "Level 2 plan",
    scale: "1/8″ = 1′-0″",
    description:
      "Level 2 plan: entry, powder room, open living and kitchen, the stair down with a glass guard, sliding doors to the south terrace, and the roof overhang above.",
  },
  {
    id: "A-201",
    name: "Exterior elevations",
    scale: "1/8″ = 1′-0″",
    description:
      "South and west exterior elevations: glazing, glass guard, cedar rainscreen, board-formed concrete, finished and existing grade, and level datums.",
  },
  {
    id: "A-301",
    name: "Building section",
    scale: "1/8″ = 1′-0″",
    description:
      "Building section looking east, cut through the stair: slabs, retaining wall, footings, roof assembly, levels and dimensions, with callouts to details on A-501.",
  },
  {
    id: "A-501",
    name: "Details",
    scale: "1″ and 1/2″ = 1′-0″",
    description:
      "Construction details: the roof eave at grid A, and the retaining wall at its footing with reinforcing, waterproofing and perforated drain.",
  },
  {
    id: "A-901",
    name: "Perspective",
    scale: "Not to scale",
    description:
      "Hand-drawn two-point perspective from the southwest, with construction lines to the vanishing points.",
  },
];

export const sheet = (id: SheetId) => drawingSet.find((s) => s.id === id)!;

/**
 * DMart Vijay Nagar – ground floor layout.
 *
 * Every number below is an SVG coordinate (the map is drawn in a 1672 x 941 viewBox, the same
 * proportions as the reference floor-plan image). `store-map.tsx` draws these shapes and
 * `navigation.ts` uses the same shapes as obstacles / walkways, so editing a coordinate here
 * moves the drawing AND the walking route together.
 */

export interface Point {
  x: number;
  y: number;
}
export interface Rect extends Point {
  width: number;
  height: number;
}
/** A labelled block on the floor (bulk food, other items, washroom ...). */
export interface Fixture extends Rect {
  id: string;
  /** Text lines drawn inside the block (one entry per line). */
  lines: string[];
}

export interface StoreInfo {
  id: string;
  name: string;
  address: string;
  hours: string;
  entrance: Point;
  exit: Point;
  width: number;
  height: number;
}

export interface Shelf extends Rect {
  id: string;
  aisle: number;
  shelf: number;
}

export interface StoreLayout {
  store: StoreInfo;
  aisles: Aisle[];
  shelves: Shelf[];
  middleWalkway: number;
  frontWalkway: number;
}

/* ------------------------------------------------------------------ frame */
export const frame: Rect = { x: 20, y: 18, width: 1632, height: 904 };
export const floor: Rect = { x: 52, y: 93, width: 1570, height: 765 };

/* ------------------------------------------------------------ entries/exits */
export interface Door extends Rect {
  id: string;
  label: string;
}
export const entries: Door[] = [
  { id: "entry-main", label: "ENTRY", x: 56, y: 770, width: 136, height: 63 },
  { id: "entry-side", label: "ENTRY", x: 1438, y: 101, width: 172, height: 61 },
];
export const exits: Door[] = [413, 691, 975, 1259].map((x, i) => ({
  id: `exit-${i + 1}`,
  label: `EXIT ${i + 1}`,
  x,
  y: 807,
  width: 73,
  height: 38,
}));

const center = (r: Rect): Point => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 });

export const store = {
  id: "demo-store",
  name: "DMart Vijay Nagar",
  address: "Vijay Nagar, Indore",
  hours: "9:00 AM – 10:00 PM",
  /** Shoppers start at the top edge of the main (bottom-left) entry door. */
  entrance: { x: center(entries[0] as Door).x, y: (entries[0] as Door).y + 8 },
  exit: center(exits[0] as Door),
  width: 1672,
  height: 941,
};

export type StoreDirectoryEntry = Pick<StoreInfo, "id" | "name" | "address" | "hours">;

export const storeDirectory: StoreDirectoryEntry[] = [
  store,
  { id: "demo-palasia", name: "DMart Palasia", address: "Palasia, Indore", hours: store.hours },
  { id: "demo-rau", name: "DMart Rau", address: "Rau, Indore", hours: store.hours },
  { id: "demo-nipania", name: "DMart Nipania", address: "Nipania, Indore", hours: store.hours },
  {
    id: "demo-bhawarkua",
    name: "DMart Bhawarkua",
    address: "Bhawarkua, Indore",
    hours: store.hours,
  },
];

/* ------------------------------------------------------------ product aisles */
const sections = [
  "Fresh Produce",
  "Snacks & Noodles",
  "Dairy & Refrigerated",
  "Beverages",
  "Grocery & Staples",
  "Bakery",
  "Frozen Foods",
  "Personal Care",
  "Home Care",
  "Household",
  "Rice & Pulses",
  "Spices & Condiments",
  "Oils & Ghee",
  "Dry Fruits & Nuts",
  "Tea & Coffee",
  "Biscuits & Cookies",
  "Chocolates & Sweets",
  "Breakfast & Cereals",
  "Sauces & Spreads",
  "Baby Care",
  "Health & Wellness",
  "Kitchenware",
  "Storage & Plasticware",
  "Cleaning Supplies",
  "Stationery",
  "Pet Care",
  "Home Décor",
  "Seasonal & Gifts",
];

export interface Aisle extends Rect {
  id: number;
  name: string;
  /** vertical aisles are walked along their right side, horizontal ones along their bottom. */
  orientation?: "vertical" | "horizontal";
}

const SHELVES_PER_AISLE = 4;
/** left edge of the seven vertical aisles in each of the two left-hand rows */
const VERTICAL_X = [141, 228, 314, 401, 487, 574, 660];
/** x of the two columns of horizontal aisles, and y of their first row / the row pitch */
const COLUMN_X = [902, 1215];
const ROW_Y = (row: number) => 168 + row * 82;

const geometry: Omit<Aisle, "name">[] = [
  // Aisles 01–07: lower vertical row
  ...VERTICAL_X.map((x, i) => ({
    id: i + 1,
    x,
    y: 558,
    width: 55,
    height: 152,
    orientation: "vertical" as const,
  })),
  // Aisles 08–14: upper vertical row
  ...VERTICAL_X.map((x, i) => ({
    id: i + 8,
    x,
    y: 386,
    width: 55,
    height: 144,
    orientation: "vertical" as const,
  })),
  // Aisles 15–21 (left column) and 22–28 (right column): horizontal aisles
  ...COLUMN_X.flatMap((x, col) =>
    Array.from({ length: 7 }, (_, row) => ({
      id: 15 + col * 7 + row,
      x,
      y: ROW_Y(row),
      width: 184,
      height: 44,
      orientation: "horizontal" as const,
    })),
  ),
];

export const aisles: Aisle[] = geometry.map((g) => ({
  ...g,
  name: sections[g.id - 1] ?? "Grocery",
}));

export interface Shelf extends Rect {
  id: string;
  aisle: number;
  shelf: number;
}
/** Each aisle is split into 4 equal shelf bays (top→bottom, or left→right for horizontal aisles). */
export const shelves: Shelf[] = aisles.flatMap((a) =>
  Array.from({ length: SHELVES_PER_AISLE }, (_, i) => {
    const vertical = a.orientation === "vertical";
    const size = (vertical ? a.height : a.width) / SHELVES_PER_AISLE;
    return {
      id: `${a.id}-${i + 1}`,
      aisle: a.id,
      shelf: i + 1,
      x: vertical ? a.x : a.x + i * size,
      y: vertical ? a.y + i * size : a.y,
      width: vertical ? a.width : size,
      height: vertical ? size : a.height,
    };
  }),
);

export const initialLayout: StoreLayout = {
  store,
  aisles,
  shelves,
  middleWalkway: 544,
  frontWalkway: 734,
};

/** Where a shopper stands to pick from a shelf (in the walkway next to it). */
export function getLocation(aisle: number, shelf: number, shelfRows: Shelf[] = shelves): Point {
  const slot = shelfRows.find((s) => s.aisle === aisle && s.shelf === shelf);
  const owner = aisles.find((a) => a.id === aisle);
  if (!slot || !owner) throw new Error("Unknown aisle or shelf");
  const vertical = owner.orientation ? owner.orientation === "vertical" : slot.width >= slot.height;
  return vertical
    ? { x: slot.x + slot.width + 16, y: slot.y + slot.height / 2 }
    : { x: slot.x + slot.width / 2, y: slot.y + slot.height + 19 };
}

/* ------------------------------------------------------------- other blocks */
const grid = <T>(
  cols: number[],
  rows: number[],
  make: (c: number, r: number, x: number, y: number) => T,
) => rows.flatMap((y, r) => cols.map((x, c) => make(c, r, x, y)));

const BULK_LABELS = [2, 4, 6, 1, 3, 5];
export const bulkSections: Fixture[] = grid([147, 336, 525], [160, 261], (c, r, x, y) => {
  const n = BULK_LABELS[r * 3 + c] as number;
  return { id: `bulk-${n}`, lines: ["BULK", `FOOD ${n}`], x, y, width: 173, height: 83 };
});

export const toys: Fixture = {
  id: "toys",
  lines: ["TOYS", "SECTION"],
  x: 741,
  y: 160,
  width: 128,
  height: 205,
};

export const otherItems: Fixture[] = [
  { n: 1, x: 785, y: 417, height: 120 },
  { n: 2, x: 786, y: 581, height: 129 },
  { n: 3, x: 1106, y: 581, height: 125 },
  { n: 4, x: 1106, y: 417, height: 121 },
  { n: 5, x: 1106, y: 222, height: 130 },
].map(({ n, ...r }) => ({
  id: `other-${n}`,
  lines: ["OTHER", "ITEMS", String(n)],
  width: 90,
  ...r,
}));

export interface Amenity extends Fixture {
  kind: "washroom" | "changing";
}
export const amenities: Amenity[] = [
  {
    id: "washroom",
    kind: "washroom",
    lines: ["WASHROOM"],
    x: 1424,
    y: 227,
    width: 139,
    height: 255,
  },
  {
    id: "changing-1",
    kind: "changing",
    lines: ["CHANGING", "ROOM"],
    x: 1424,
    y: 494,
    width: 139,
    height: 105,
  },
  {
    id: "changing-2",
    kind: "changing",
    lines: ["CHANGING", "ROOM"],
    x: 1424,
    y: 611,
    width: 139,
    height: 106,
  },
];

export interface Counter extends Rect {
  id: string;
  label: string;
  registers: number;
}
export const counters: Counter[] = [212, 495, 773, 1057].map((x, i) => ({
  id: `counter-${i + 1}`,
  label: `COUNTER ${i * 4 + 1} - ${i * 4 + 4}`,
  registers: 4,
  x,
  y: 759,
  width: 192,
  height: 91,
}));

export interface SideAisle extends Rect {
  id: string;
  label: string;
  orientation: "vertical" | "horizontal";
}
/** Wall-side shelving strips – decoration only (not part of the 28 numbered aisles). */
export const sideAisles: SideAisle[] = [
  {
    id: "side-1",
    label: "SIDE AISLE 01",
    orientation: "horizontal",
    x: 124,
    y: 101,
    width: 1296,
    height: 41,
  },
  {
    id: "side-2",
    label: "SIDE AISLE 02",
    orientation: "vertical",
    x: 60,
    y: 101,
    width: 46,
    height: 650,
  },
  {
    id: "side-3",
    label: "SIDE AISLE 03",
    orientation: "vertical",
    x: 1575,
    y: 181,
    width: 42,
    height: 596,
  },
  {
    id: "side-4",
    label: "SIDE AISLE 04",
    orientation: "horizontal",
    x: 1343,
    y: 807,
    width: 268,
    height: 42,
  },
];

/* ---------------------------------------------------------------- walkways */
/**
 * Centre-lines of the corridors shoppers walk along. `navigation.ts` builds its route graph from
 * these lines (and drops any stretch that would run through a fixture).
 */
export const walkways = {
  vertical: [
    124, // left of aisle 08 / 01, down to the entry
    ...VERTICAL_X.map((x) => x + 55 + 16), // gaps between the vertical aisles (shelf pick-up lane)
    750, // between aisles 07/14 and Other Items 1-2
    888, // between Other Items 1-2 and the first column of horizontal aisles
    1096, // between the left column and Other Items 3-5
    1206, // between Other Items 3-5 and the right column
    1411, // between the right column and the washroom block
  ],
  horizontal: [
    151, // under the top side aisle
    375, // between the bulk-food rows and aisles 08–14
    544, // between aisles 08–14 and 01–07
    734, // above the checkout counters
    ...Array.from({ length: 7 }, (_, row) => ROW_Y(row) + 44 + 19), // below every horizontal aisle row
  ],
};

/** Everything a shopper cannot walk through. */
export const obstacles: Rect[] = [
  ...aisles,
  ...bulkSections,
  toys,
  ...otherItems,
  ...amenities,
  ...counters,
  ...sideAisles,
];

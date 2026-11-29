export interface StoreInfo {
  id: string;
  name: string;
  address: string;
  hours: string;
  entrance: { x: number; y: number };
  exit: { x: number; y: number };
  width: number;
  height: number;
}

export interface Aisle {
  id: number;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Shelf {
  id: string;
  aisle: number;
  shelf: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface StoreLayout {
  store: StoreInfo;
  aisles: Aisle[];
  shelves: Shelf[];
  middleWalkway: number;
  frontWalkway: number;
}

export const store: StoreInfo = {
  id: "demo-store",
  name: "DMart Vijay Nagar",
  address: "Vijay Nagar, Indore",
  hours: "9:00 AM – 10:00 PM",
  entrance: { x: 95, y: 555 },
  exit: { x: 700, y: 555 },
  width: 900,
  height: 610,
};

export const demoStores: StoreInfo[] = [
  store,
  { ...store, id: "demo-palasia", name: "DMart Palasia", address: "Palasia, Indore" },
  { ...store, id: "demo-rau", name: "DMart Rau", address: "Rau, Indore" },
  { ...store, id: "demo-nipania", name: "DMart Nipania", address: "Nipania, Indore" },
  { ...store, id: "demo-bhawarkua", name: "DMart Bhawarkua", address: "Bhawarkua, Indore" },
];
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
];
export const aisles = Array.from({ length: 12 }, (_, i) => ({
  id: i + 1,
  name: sections[i] ?? "Grocery",
  x: 60 + (i % 6) * 118,
  y: i < 6 ? 100 : 310,
  width: 68,
  height: 140,
}));
export const shelves: Shelf[] = aisles.flatMap((a) =>
  Array.from({ length: 4 }, (_, i) => ({
    id: `${a.id}-${i + 1}`,
    aisle: a.id,
    shelf: i + 1,
    x: a.x,
    y: a.y + i * 35,
    width: 68,
    height: 35,
  })),
);

export const initialLayout: StoreLayout = {
  store,
  aisles,
  shelves,
  middleWalkway: 275,
  frontWalkway: 485,
};

export function getLocation(aisle: number, shelf: number, shelfRows: Shelf[] = shelves) {
  const slot = shelfRows.find((s) => s.aisle === aisle && s.shelf === shelf);
  if (!slot) throw new Error("Unknown aisle or shelf");
  return { x: slot.x + slot.width + 15, y: slot.y + slot.height / 2 };
}

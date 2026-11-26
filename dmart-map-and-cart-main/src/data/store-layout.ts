export const store = {
  name: "DMart Demo Store",
  address: "Vijay Nagar, Indore",
  hours: "9:00 AM – 10:00 PM",
  entrance: { x: 95, y: 555 },
  exit: { x: 700, y: 555 },
  width: 800,
  height: 610,
};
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
export const shelves = aisles.flatMap((a) =>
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
export function getLocation(aisle: number, shelf: number) {
  const slot = shelves.find((s) => s.aisle === aisle && s.shelf === shelf);
  if (!slot) throw new Error("Unknown aisle or shelf");
  return { x: slot.x + slot.width + 15, y: slot.y + slot.height / 2 };
}

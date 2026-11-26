import { getLocation, store } from "./store-layout";
export interface LocatedProduct {
  id: string;
  aisle: number;
  shelf: number;
}
export const navigationPoints = { entrance: store.entrance, lowerWalkway: 485, middleWalkway: 275 };
export function routePoints(products: LocatedProduct[]) {
  const points = [store.entrance, { x: store.entrance.x, y: 485 }, { x: 143, y: 485 }];
  const ordered = [...products].sort((a, b) => a.aisle - b.aisle || a.shelf - b.shelf);
  for (const p of ordered) {
    const location = getLocation(p.aisle, p.shelf);
    const walkway = p.aisle <= 6 ? 275 : 485;
    const last = points.at(-1);
    if (last) points.push({ x: last.x, y: walkway });
    points.push({ x: location.x, y: walkway }, location);
    if (p !== ordered.at(-1)) points.push({ x: location.x, y: walkway });
  }
  return points;
}

import { getLocation, initialLayout, type StoreLayout } from "./store-layout";
export interface LocatedProduct {
  id: string;
  aisle: number;
  shelf: number;
}
export const navigationPoints = {
  entrance: initialLayout.store.entrance,
  lowerWalkway: initialLayout.frontWalkway,
  middleWalkway: initialLayout.middleWalkway,
};

function getWalkway(aisle: number, layout: StoreLayout) {
  return aisle <= 6 ? layout.middleWalkway : layout.frontWalkway;
}

export function orderRouteProducts(
  products: LocatedProduct[],
  layout: StoreLayout = initialLayout,
) {
  const remaining = [...products];
  const ordered: LocatedProduct[] = [];
  let current = {
    x: layout.store.entrance.x + 48,
    y: layout.frontWalkway,
  };

  while (remaining.length) {
    let closestIndex = 0;
    let closestDistance = Number.POSITIVE_INFINITY;

    remaining.forEach((product, index) => {
      const location = getLocation(product.aisle, product.shelf, layout.shelves);
      const walkway = getWalkway(product.aisle, layout);
      const distance =
        Math.abs(current.x - location.x) +
        Math.abs(current.y - walkway) +
        Math.abs(location.y - walkway);
      if (distance < closestDistance) {
        closestIndex = index;
        closestDistance = distance;
      }
    });

    const next = remaining.splice(closestIndex, 1)[0];
    if (!next) break;
    ordered.push(next);
    current = getLocation(next.aisle, next.shelf, layout.shelves);
  }

  return ordered;
}

export function routePoints(products: LocatedProduct[], layout: StoreLayout = initialLayout) {
  const points = [
    layout.store.entrance,
    { x: layout.store.entrance.x, y: layout.frontWalkway },
    { x: layout.store.entrance.x + 48, y: layout.frontWalkway },
  ];
  const ordered = orderRouteProducts(products, layout);
  for (const [index, p] of ordered.entries()) {
    const location = getLocation(p.aisle, p.shelf, layout.shelves);
    const walkway = getWalkway(p.aisle, layout);
    const last = points.at(-1);
    if (last) points.push({ x: last.x, y: walkway });
    points.push({ x: location.x, y: walkway }, location);
    if (index < ordered.length - 1) points.push({ x: location.x, y: walkway });
  }
  return points;
}

export function getDistanceFromEntrance(
  target: { x: number; y: number },
  layout: StoreLayout = initialLayout,
) {
  const entrance = layout.store.entrance;
  const start = { x: entrance.x + 48, y: layout.frontWalkway };
  const targetWalkway =
    target.y < layout.middleWalkway ? layout.middleWalkway : layout.frontWalkway;
  const points = [
    entrance,
    { x: entrance.x, y: layout.frontWalkway },
    start,
    ...(targetWalkway === layout.middleWalkway
      ? [
          { x: start.x, y: layout.middleWalkway },
          { x: target.x, y: layout.middleWalkway },
        ]
      : [{ x: target.x, y: layout.frontWalkway }]),
    target,
  ];
  const mapUnits = points.slice(1).reduce((distance, point, index) => {
    const previous = points[index];
    return previous
      ? distance + Math.abs(point.x - previous.x) + Math.abs(point.y - previous.y)
      : distance;
  }, 0);
  return Math.round(mapUnits / 10);
}

export function getRouteMetrics(products: LocatedProduct[], layout: StoreLayout = initialLayout) {
  if (!products.length) {
    return { distanceMeters: 0, durationMinutes: 0 };
  }

  const points = routePoints(products, layout);
  const mapUnits = points.slice(1).reduce((distance, point, index) => {
    const previous = points[index];
    return previous
      ? distance + Math.abs(point.x - previous.x) + Math.abs(point.y - previous.y)
      : distance;
  }, 0);
  const distanceMeters = Math.round(mapUnits / 10);
  return {
    distanceMeters,
    durationMinutes: distanceMeters ? Math.max(1, Math.ceil(distanceMeters / 72)) : 0,
  };
}

import {
  getLocation,
  initialLayout,
  obstacles,
  shelves,
  store,
  walkways,
  type StoreLayout,
} from "./store-layout";
import type { Point } from "./store-layout";

export type { Point };

export interface LocatedProduct {
  id: string;
  aisle: number;
  shelf: number;
}

export const navigationPoints = {
  entrance: store.entrance,
  exit: store.exit,
  verticalWalkways: walkways.vertical,
  horizontalWalkways: walkways.horizontal,
  lowerWalkway: 734,
  middleWalkway: 544,
};

/* ------------------------------------------------------------------ tuning */
/** Keep the route this far away from every shelf / counter / wall block. */
const CLEARANCE = 3;
/** Extra cost for turning a corner – makes routes use long straight walkways. */
const TURN_PENALTY = 24;
/** Lanes that are not main walkways (e.g. a single shelf pick-up lane) cost a little more. */
const MINOR_LANE_FACTOR = 1.35;

/* ------------------------------------------------------------- walkway graph
 * Nodes sit where a vertical walkway crosses a horizontal one, plus every shelf pick-up point and
 * the entrance. Two neighbouring nodes are joined only if the straight segment between them stays
 * clear of every obstacle, so any path through the graph is guaranteed to stay on open floor.
 */
interface Graph {
  xs: number[];
  ys: number[];
  nx: number;
  open: boolean[]; // node can be stood on
  right: boolean[]; // edge node -> node+1
  down: boolean[]; // edge node -> node+nx
  xIndex: Map<number, number>;
  yIndex: Map<number, number>;
  majorX: Set<number>;
  majorY: Set<number>;
}

const blocked = obstacles.map((o) => ({
  x1: o.x - CLEARANCE,
  y1: o.y - CLEARANCE,
  x2: o.x + o.width + CLEARANCE,
  y2: o.y + o.height + CLEARANCE,
}));
const pointBlocked = (x: number, y: number) =>
  blocked.some((b) => x > b.x1 && x < b.x2 && y > b.y1 && y < b.y2);
const horizontalBlocked = (y: number, xa: number, xb: number) =>
  blocked.some((b) => y > b.y1 && y < b.y2 && Math.max(xa, xb) > b.x1 && Math.min(xa, xb) < b.x2);
const verticalBlocked = (x: number, ya: number, yb: number) =>
  blocked.some((b) => x > b.x1 && x < b.x2 && Math.max(ya, yb) > b.y1 && Math.min(ya, yb) < b.y2);

const sortedUnique = (values: number[]) => [...new Set(values)].sort((a, b) => a - b);

let graph: Graph | undefined;
function getGraph(): Graph {
  if (graph) return graph;
  const picks = shelves.map((s) => getLocation(s.aisle, s.shelf));
  const xs = sortedUnique([...walkways.vertical, store.entrance.x, ...picks.map((p) => p.x)]);
  const ys = sortedUnique([...walkways.horizontal, store.entrance.y, ...picks.map((p) => p.y)]);
  const nx = xs.length;
  const open = ys.flatMap((y) => xs.map((x) => !pointBlocked(x, y)));
  const right = new Array<boolean>(nx * ys.length).fill(false);
  const down = new Array<boolean>(nx * ys.length).fill(false);
  ys.forEach((y, r) =>
    xs.forEach((x, c) => {
      const n = r * nx + c;
      if (!open[n]) return;
      if (c + 1 < nx && open[n + 1] && !horizontalBlocked(y, x, xs[c + 1] as number))
        right[n] = true;
      if (r + 1 < ys.length && open[n + nx] && !verticalBlocked(x, y, ys[r + 1] as number))
        down[n] = true;
    }),
  );
  graph = {
    xs,
    ys,
    nx,
    open,
    right,
    down,
    xIndex: new Map(xs.map((x, i) => [x, i])),
    yIndex: new Map(ys.map((y, i) => [y, i])),
    majorX: new Set(walkways.vertical),
    majorY: new Set(walkways.horizontal),
  };
  return graph;
}

function nodeAt(g: Graph, p: Point): number {
  const c = g.xIndex.get(p.x);
  const r = g.yIndex.get(p.y);
  if (c === undefined || r === undefined) throw new Error("Point is not on the walkway graph");
  return r * g.nx + c;
}
const nodePoint = (g: Graph, n: number): Point => ({
  x: g.xs[n % g.nx] as number,
  y: g.ys[Math.floor(n / g.nx)] as number,
});

/* --------------------------------------------------------------- shortest path */
// directions: 0 right, 1 left, 2 down, 3 up, 4 = "no direction yet" (start)
const DIRS = 5;

class MinHeap {
  private cost: number[] = [];
  private item: number[] = [];
  get size() {
    return this.cost.length;
  }
  push(cost: number, item: number) {
    let i = this.cost.length;
    this.cost.push(cost);
    this.item.push(item);
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if ((this.cost[parent] as number) <= cost) break;
      this.swap(i, parent);
      i = parent;
    }
  }
  pop(): [number, number] {
    const top: [number, number] = [this.cost[0] as number, this.item[0] as number];
    const lastCost = this.cost.pop() as number;
    const lastItem = this.item.pop() as number;
    if (this.cost.length) {
      this.cost[0] = lastCost;
      this.item[0] = lastItem;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        const r = l + 1;
        let m = i;
        if (l < this.cost.length && (this.cost[l] as number) < (this.cost[m] as number)) m = l;
        if (r < this.cost.length && (this.cost[r] as number) < (this.cost[m] as number)) m = r;
        if (m === i) break;
        this.swap(i, m);
        i = m;
      }
    }
    return top;
  }
  private swap(a: number, b: number) {
    [this.cost[a], this.cost[b]] = [this.cost[b] as number, this.cost[a] as number];
    [this.item[a], this.item[b]] = [this.item[b] as number, this.item[a] as number];
  }
}

interface Search {
  distanceTo(node: number): number;
  pathTo(node: number): Point[];
}
const searches = new Map<number, Search>();

function search(g: Graph, start: number): Search {
  const cached = searches.get(start);
  if (cached) return cached;
  const total = g.open.length * DIRS;
  const dist = new Float64Array(total).fill(Infinity);
  const prev = new Int32Array(total).fill(-1);
  const heap = new MinHeap();
  dist[start * DIRS + 4] = 0;
  heap.push(0, start * DIRS + 4);

  while (heap.size) {
    const [cost, state] = heap.pop();
    if (cost > (dist[state] as number)) continue;
    const node = Math.floor(state / DIRS);
    const dir = state % DIRS;
    const c = node % g.nx;
    const r = Math.floor(node / g.nx);
    const moves: [number, number][] = []; // [direction, next node]
    if (g.right[node]) moves.push([0, node + 1]);
    if (c > 0 && g.right[node - 1]) moves.push([1, node - 1]);
    if (g.down[node]) moves.push([2, node + g.nx]);
    if (r > 0 && g.down[node - g.nx]) moves.push([3, node - g.nx]);
    for (const [nd, next] of moves) {
      const a = nodePoint(g, node);
      const b = nodePoint(g, next);
      const length = Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
      const major = nd < 2 ? g.majorY.has(a.y) : g.majorX.has(a.x);
      const step =
        length * (major ? 1 : MINOR_LANE_FACTOR) + (dir !== 4 && dir !== nd ? TURN_PENALTY : 0);
      const nextState = next * DIRS + nd;
      if (cost + step < (dist[nextState] as number)) {
        dist[nextState] = cost + step;
        prev[nextState] = state;
        heap.push(cost + step, nextState);
      }
    }
  }

  const bestState = (node: number) => {
    let best = -1;
    for (let d = 0; d < DIRS; d++) {
      const s = node * DIRS + d;
      if (best < 0 || (dist[s] as number) < (dist[best] as number)) best = s;
    }
    return best;
  };
  const result: Search = {
    distanceTo: (node) => dist[bestState(node)] as number,
    pathTo: (node) => {
      const path: Point[] = [];
      for (let s = bestState(node); s >= 0; s = prev[s] as number)
        path.push(nodePoint(g, Math.floor(s / DIRS)));
      return path.reverse();
    },
  };
  searches.set(start, result);
  return result;
}

/* ------------------------------------------------------------------- routes */
const key = (p: Point) => `${p.x},${p.y}`;

/** Drop points that sit in the middle of a straight run (stops are always kept). */
function simplify(points: Point[], keep: Set<string>): Point[] {
  const out: Point[] = [];
  for (const p of points) {
    const last = out.at(-1);
    if (last && last.x === p.x && last.y === p.y) continue;
    while (out.length >= 2) {
      const a = out[out.length - 2] as Point;
      const b = out[out.length - 1] as Point;
      const straight = (b.x - a.x) * (p.y - b.y) === (b.y - a.y) * (p.x - b.x);
      if (!straight || keep.has(key(b))) break;
      out.pop();
    }
    out.push(p);
  }
  return out;
}

export function orderRouteProducts(
  products: LocatedProduct[],
  _layout: StoreLayout = initialLayout,
): LocatedProduct[] {
  const graphData = getGraph();
  const remaining = [...products];
  const ordered: LocatedProduct[] = [];
  let current = nodeAt(graphData, store.entrance);

  while (remaining.length) {
    const from = search(graphData, current);
    let nearest = 0;
    let nearestCost = Infinity;
    remaining.forEach((product, index) => {
      const location = getLocation(product.aisle, product.shelf);
      const cost = from.distanceTo(nodeAt(graphData, location));
      if (cost < nearestCost) {
        nearest = index;
        nearestCost = cost;
      }
    });

    const next = remaining.splice(nearest, 1)[0];
    if (!next) break;
    ordered.push(next);
    current = nodeAt(graphData, getLocation(next.aisle, next.shelf));
  }

  return ordered;
}

/**
 * Walking route: entrance → every selected shelf, always going to the closest unvisited shelf next
 * (measured along the walkways, not as the crow flies). Every segment is horizontal or vertical
 * and runs along a walkway, never through a shelf.
 */
export function routePoints(
  products: LocatedProduct[],
  _layout: StoreLayout = initialLayout,
): Point[] {
  const g = getGraph();
  const stops = new Map<string, Point>();
  for (const p of products) {
    const location = getLocation(p.aisle, p.shelf);
    stops.set(key(location), location);
  }

  const points: Point[] = [{ ...store.entrance }];
  let current = nodeAt(g, store.entrance);
  for (const product of orderRouteProducts(products)) {
    const stop = getLocation(product.aisle, product.shelf);
    const target = nodeAt(g, stop);
    const from = search(g, current);
    if (Number.isFinite(from.distanceTo(target))) points.push(...from.pathTo(target).slice(1));
    else points.push(stop);
    current = target;
  }
  return simplify(points, new Set([...stops.keys()]));
}

export function getRouteMetrics(products: LocatedProduct[], layout: StoreLayout = initialLayout) {
  if (!products.length) return { distanceMeters: 0, durationMinutes: 0 };

  const distanceMeters = Math.round(routeLength(routePoints(products, layout)) / 10);
  return {
    distanceMeters,
    durationMinutes: distanceMeters ? Math.max(1, Math.ceil(distanceMeters / 72)) : 0,
  };
}

/** Total walking length of a route in map units. */
export function routeLength(points: Point[]): number {
  return points.reduce((sum, p, i) => {
    const prev = points[i - 1];
    return prev ? sum + Math.abs(p.x - prev.x) + Math.abs(p.y - prev.y) : sum;
  }, 0);
}

/** The usable stretches of the main walkways, for drawing the (optional) walkway guide. */
export function walkwaySegments(): { x1: number; y1: number; x2: number; y2: number }[] {
  const g = getGraph();
  const segments: { x1: number; y1: number; x2: number; y2: number }[] = [];
  const run = (line: number, horizontal: boolean) => {
    const fixed = horizontal ? g.yIndex.get(line) : g.xIndex.get(line);
    if (fixed === undefined) return;
    const count = horizontal ? g.nx : g.ys.length;
    let startAt = -1;
    for (let i = 0; i <= count; i++) {
      const node = horizontal ? fixed * g.nx + i : i * g.nx + fixed;
      const joined = i < count - 1 && (horizontal ? g.right[node] : g.down[node]);
      if (joined && startAt < 0) startAt = i;
      if (!joined && startAt >= 0) {
        const a = nodePoint(g, horizontal ? fixed * g.nx + startAt : startAt * g.nx + fixed);
        const b = nodePoint(g, horizontal ? fixed * g.nx + i : i * g.nx + fixed);
        segments.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y });
        startAt = -1;
      }
    }
  };
  walkways.horizontal.forEach((y) => run(y, true));
  walkways.vertical.forEach((x) => run(x, false));
  return segments;
}

import { describe, expect, it } from "vitest";
import { initialProducts } from "@/data/products";
import { aisles, shelves, getLocation, initialLayout, store } from "@/data/store-layout";
import { getRouteMetrics, orderRouteProducts, routePoints } from "@/data/navigation";
import {
  addListItem,
  mergeShoppingLists,
  updateQuantity,
  searchProducts,
} from "@/services/mock-data";
describe("DMart demo catalog", () => {
  it("contains at least 50 sample products", () => {
    expect(initialProducts.length).toBeGreaterThanOrEqual(50);
  });
  it("contains 10–12 aisles with multiple shelves", () => {
    expect(aisles.length).toBeGreaterThanOrEqual(10);
    expect(aisles.length).toBeLessThanOrEqual(12);
    for (const a of aisles)
      expect(shelves.filter((s) => s.aisle === a.id).length).toBeGreaterThan(1);
  });
  it("all products resolve to a real shelf using shared map coordinates", () => {
    for (const p of initialProducts) {
      expect(shelves.some((s) => s.aisle === p.aisle && s.shelf === p.shelf)).toBe(true);
      expect(p.coordinates).toEqual(getLocation(p.aisle, p.shelf));
    }
  });
  it("places Amul Taaza Milk in aisle 03 shelf 02", () => {
    const milk = initialProducts.find((p) => p.name === "Amul Taaza Milk");
    expect(milk?.aisle).toBe(3);
    expect(milk?.shelf).toBe(2);
  });
  it("searches product names case-insensitively", () => {
    expect(searchProducts(initialProducts, "aMuL tAaZa").map((p) => p.name)).toContain(
      "Amul Taaza Milk",
    );
  });
  it("supports partial product names", () => {
    expect(searchProducts(initialProducts, "aashir").map((p) => p.name)).toContain(
      "Aashirvaad Shudh Chakki Atta",
    );
  });
  it("matches all words in multi-word product searches", () => {
    expect(searchProducts(initialProducts, "Amul Milk").map((p) => p.name)).toContain(
      "Amul Taaza Milk",
    );
  });
  it("searches brands", () => {
    expect(searchProducts(initialProducts, "Colgate").map((p) => p.name)).toContain(
      "Colgate Strong Teeth",
    );
  });
  it("searches categories", () => {
    expect(searchProducts(initialProducts, "dairy").map((p) => p.name)).toContain(
      "Amul Taaza Milk",
    );
  });
  it("routes from entrance to the exact selected product", () => {
    const p = initialProducts.find((p) => p.name === "Amul Taaza Milk");
    if (!p) throw new Error("Missing milk");
    const points = routePoints([p]);
    expect(points[0]).toEqual(store.entrance);
    expect(points.at(-1)).toEqual(getLocation(3, 2));
  });
  it("uses the supplied store geometry for product destinations", () => {
    const milk = initialProducts.find((product) => product.name === "Amul Taaza Milk");
    if (!milk) throw new Error("Missing milk");
    const movedShelf = initialLayout.shelves.find((shelf) => shelf.id === "3-2");
    if (!movedShelf) throw new Error("Missing milk shelf");
    const layout = {
      ...initialLayout,
      shelves: initialLayout.shelves.map((shelf) =>
        shelf.id === movedShelf.id ? { ...shelf, x: shelf.x + 20 } : shelf,
      ),
    };

    expect(routePoints([milk], layout).at(-1)).toEqual(
      getLocation(milk.aisle, milk.shelf, layout.shelves),
    );
  });
  it("connects every selected shopping list location", () => {
    const picks = initialProducts.filter((p) => ["p1", "p3", "p6", "p7"].includes(p.id));
    const points = routePoints(picks);
    expect(points[0]).toEqual(store.entrance);
    for (const p of picks) expect(points).toContainEqual(getLocation(p.aisle, p.shelf));
  });
  it("orders shopping stops efficiently and provides demo route estimates", () => {
    const picks = initialProducts.filter((p) => ["p1", "p3", "p6", "p7"].includes(p.id));
    expect(orderRouteProducts(picks).map((p) => p.id)).toEqual(["p7", "p3", "p1", "p6"]);
    const metrics = getRouteMetrics(picks);
    expect(metrics.distanceMeters).toBeGreaterThan(0);
    expect(metrics.durationMinutes).toBeGreaterThan(0);
    expect(getRouteMetrics([])).toEqual({ distanceMeters: 0, durationMinutes: 0 });
  });
  it("walking path segments do not cross shelf interiors", () => {
    const points = routePoints(initialProducts);
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1];
      const b = points[i];
      if (!a || !b) throw new Error("Missing point");
      for (const s of shelves) {
        const crosses =
          a.x === b.x
            ? a.x > s.x &&
              a.x < s.x + s.width &&
              Math.max(a.y, b.y) > s.y &&
              Math.min(a.y, b.y) < s.y + s.height
            : a.y === b.y &&
              a.y > s.y &&
              a.y < s.y + s.height &&
              Math.max(a.x, b.x) > s.x &&
              Math.min(a.x, b.x) < s.x + s.width;
        expect(crosses).toBe(false);
      }
    }
  });
});
describe("Shopping list operations", () => {
  it("adds products once with quantity one and incomplete state", () => {
    const items = addListItem([], "p1");
    expect(items).toEqual([{ productId: "p1", quantity: 1, completed: false }]);
    expect(addListItem(items, "p1")).toHaveLength(1);
  });
  it("allows quantity changes without dropping below one", () => {
    const items = addListItem([], "p1");
    expect(updateQuantity(items, "p1", 3)[0]?.quantity).toBe(3);
    expect(updateQuantity(items, "p1", 0)[0]?.quantity).toBe(1);
  });
  it("merges guest items into account items without duplicate product rows", () => {
    expect(
      mergeShoppingLists(
        [{ productId: "p1", quantity: 2, completed: true }],
        [
          { productId: "p1", quantity: 1, completed: false },
          { productId: "p2", quantity: 1, completed: false },
        ],
      ),
    ).toEqual([
      { productId: "p1", quantity: 3, completed: false },
      { productId: "p2", quantity: 1, completed: false },
    ]);
  });
});

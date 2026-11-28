import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  Check,
  ChevronRight,
  Clock3,
  Layers3,
  MapPin,
  Navigation,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import storeHero from "@/assets/dmart-store-hero.png";
import { useNavigator } from "@/context/navigator-context";
import { getRouteMetrics } from "@/data/navigation";
import { searchProducts } from "@/services/mock-data";
import { StoreMap } from "./store-map";

export function Dashboard() {
  const { products, user, layout, categories } = useNavigator();
  const navigate = useNavigate();
  const searchRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [selectedProductId, setSelectedProductId] = useState("p1");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [selectedAisle, setSelectedAisle] = useState<number | null>(null);
  const selectedProduct = products.find(
    (product) => product.id === selectedProductId && product.isActive,
  );
  const routeMetrics = getRouteMetrics(selectedProduct ? [selectedProduct] : [], layout);
  const availableProducts = useMemo(
    () => searchProducts(products, query, categoryFilter).slice(0, 5),
    [products, query, categoryFilter],
  );

  useEffect(() => {
    const focusSearch = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", focusSearch);
    return () => window.removeEventListener("keydown", focusSearch);
  }, []);

  const selectProduct = (productId: string) => {
    const product = products.find((item) => item.id === productId && item.isActive);
    if (!product) return;
    setSelectedProductId(product.id);
    setSelectedAisle(product.aisle);
    setQuery("");
  };

  const selectCategory = (categoryId: string) => {
    setCategoryFilter(categoryId);
    const firstMatch = searchProducts(products, "", categoryId)[0];
    if (firstMatch) selectProduct(firstMatch.id);
  };

  return (
    <div className="navigator-home">
      <section className="navigator-home-hero">
        <img
          key={layout.store.id}
          src={storeHero}
          alt="Bright, welcoming grocery aisles with fresh produce at a DMart demo store"
        />
        <div className="navigator-home-intro">
          <div>
            <div className="navigator-live-label">
              <span /> STORE MAP IS LIVE
            </div>
            <h1>
              Find it. Follow it. <em>Done.</em>
            </h1>
            <p>
              Welcome{user ? `, ${user.split(" ")[0]}` : ""}. Your store, mapped down to the shelf.
            </p>
          </div>
          <div className="navigator-store-status">
            <span className="navigator-status-icon">
              <MapPin />
            </span>
            <div>
              <strong>{layout.store.name}</strong>
              <span>{layout.store.address} · demo layout</span>
            </div>
            <span className="navigator-open">
              <Clock3 /> Open
            </span>
          </div>
        </div>
      </section>

      <div className="navigator-search-wrap">
        <form
          className="navigator-map-search"
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            if (availableProducts[0]) selectProduct(availableProducts[0].id);
            else if (query.trim()) navigate({ to: "/search", search: { q: query.trim() } });
          }}
        >
          <Search aria-hidden="true" />
          <input
            ref={searchRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search milk, snacks, household essentials…"
            aria-label="Search products in this DMart store"
            aria-autocomplete="list"
            aria-expanded={Boolean(query)}
            autoComplete="off"
          />
          {query && (
            <button type="button" aria-label="Clear search" onClick={() => setQuery("")}>
              <X />
            </button>
          )}
          <kbd>⌘ K</kbd>
          {query && (
            <div
              className="navigator-map-suggestions"
              role="listbox"
              aria-label="Product suggestions"
            >
              {availableProducts.length ? (
                availableProducts.map((product) => (
                  <button
                    type="button"
                    role="option"
                    aria-selected="false"
                    key={product.id}
                    onClick={() => selectProduct(product.id)}
                  >
                    <img src={product.image} alt="" />
                    <span>
                      <strong>{product.name}</strong>
                      <small>
                        {product.brand} · Aisle {String(product.aisle).padStart(2, "0")} · Shelf{" "}
                        {String(product.shelf).padStart(2, "0")}
                      </small>
                    </span>
                    <ChevronRight />
                  </button>
                ))
              ) : (
                <p>No matching products. Try another search.</p>
              )}
            </div>
          )}
        </form>
        <div className="navigator-search-hint">
          <Sparkles /> Try “Amul milk” or “Maggi noodles”
        </div>
      </div>

      <section
        className="navigator-map-section"
        aria-label="Interactive DMart store navigation map"
      >
        <div className="navigator-map-toolbar">
          <div className="navigator-map-title">
            <span className="navigator-map-title-icon">
              <Layers3 />
            </span>
            <div>
              <span>YOUR STORE, AT A GLANCE</span>
              <h2>Indoor navigation</h2>
            </div>
          </div>
          <div className="navigator-map-meta">
            <span className="navigator-live-dot" /> {layout.aisles.length} aisles <i /> Ground floor{" "}
            <i /> <Clock3 /> {layout.store.hours}
          </div>
          <Button variant="outline" className="navigator-map-open" asChild>
            <Link to="/map" search={selectedProduct ? { product: selectedProduct.id } : {}}>
              <span>Open full map</span>
              <ArrowRight />
            </Link>
          </Button>
        </div>
        <div className="navigator-category-row" aria-label="Filter map by category">
          <button
            type="button"
            className={categoryFilter === "all" ? "active" : ""}
            onClick={() => setCategoryFilter("all")}
          >
            All sections
          </button>
          {categories.slice(0, 6).map((category) => (
            <button
              key={category.id}
              type="button"
              className={categoryFilter === category.id ? "active" : ""}
              onClick={() => selectCategory(category.id)}
            >
              {category.name}
            </button>
          ))}
        </div>
        <div className="navigator-map-grid">
          <div className="navigator-map-canvas">
            <div className="navigator-map-map">
              <StoreMap
                mini
                products={selectedProduct ? [selectedProduct] : []}
                selectedShelf={
                  selectedProduct
                    ? { aisle: selectedProduct.aisle, shelf: selectedProduct.shelf }
                    : null
                }
                selectedAisle={selectedAisle}
                onAisle={(aisle) => {
                  setSelectedAisle(aisle);
                  const next = products.find((item) => item.isActive && item.aisle === aisle);
                  if (next) selectProduct(next.id);
                }}
                onShelf={(aisle, shelf) => {
                  const next = products.find(
                    (item) => item.isActive && item.aisle === aisle && item.shelf === shelf,
                  );
                  if (next) selectProduct(next.id);
                }}
              />
            </div>
            <div className="navigator-map-location">
              <span className="navigator-you-dot" />
              <span>You are here</span>
              <i /> Entrance
            </div>
            <Link
              className="navigator-expand-map"
              to="/map"
              search={selectedProduct ? { product: selectedProduct.id } : {}}
              aria-label="Open full-screen map"
            >
              <span>Expand map</span>
              <ArrowRight />
            </Link>
          </div>
          <aside className="navigator-destination-card" aria-live="polite">
            <div className="navigator-destination-top">
              <div>
                <span className="navigator-destination-kicker">
                  <Navigation /> ROUTE PREVIEW
                </span>
                <h3>{selectedProduct ? "Your destination" : "Choose a destination"}</h3>
              </div>
              <span className="navigator-route-pill">
                <span /> READY
              </span>
            </div>
            {selectedProduct ? (
              <div className="navigator-destination-product">
                <img src={selectedProduct.image} alt="" />
                <div>
                  <strong>{selectedProduct.name}</strong>
                  <span>
                    {selectedProduct.brand} · {selectedProduct.size}
                  </span>
                </div>
                <Check aria-label="Selected" />
              </div>
            ) : (
              <div className="navigator-destination-empty">
                <MapPin />
                <span>Select a product or aisle to preview its route.</span>
              </div>
            )}
            {selectedProduct && (
              <>
                <div className="navigator-destination-location">
                  <div>
                    <span>SECTION</span>
                    <strong>
                      {layout.aisles.find((aisle) => aisle.id === selectedProduct.aisle)?.name}
                    </strong>
                  </div>
                  <div>
                    <span>LOCATION</span>
                    <strong>
                      Aisle {String(selectedProduct.aisle).padStart(2, "0")} · Shelf{" "}
                      {String(selectedProduct.shelf).padStart(2, "0")}
                    </strong>
                  </div>
                </div>
                <div className="navigator-route-estimate">
                  <div>
                    <span className="navigator-route-start" />
                    <div>
                      <strong>Store entrance</strong>
                      <small>Your starting point</small>
                    </div>
                  </div>
                  <span className="navigator-route-line" />
                  <div>
                    <MapPin />
                    <div>
                      <strong>{routeMetrics.distanceMeters} m away</strong>
                      <small>About {routeMetrics.durationMinutes} min walk</small>
                    </div>
                  </div>
                </div>
              </>
            )}
            <Button
              className="navigator-start-button"
              disabled={!selectedProduct}
              onClick={() =>
                navigate({
                  to: "/map",
                  search: selectedProduct ? { product: selectedProduct.id } : {},
                })
              }
            >
              <Navigation /> Start Navigation <ArrowRight />
            </Button>
            <div className="navigator-demo-note">
              Suggested route only <span /> No live indoor tracking
            </div>
          </aside>
        </div>
        <div className="navigator-map-bottom">
          <span>
            <span className="navigator-key-dot" /> Walking route
          </span>
          <span>
            <span className="navigator-key-shelf" /> Aisles & shelves
          </span>
          <span>
            <span className="navigator-key-pin" /> Destination
          </span>
          <span className="navigator-map-bottom-spacer" />
          <Link to="/search">
            Browse all products <ArrowRight />
          </Link>
        </div>
      </section>

      <section className="navigator-home-footer" aria-label="Navigation tips">
        <span>
          <strong>01</strong> Search an item
        </span>
        <ArrowRight />
        <span>
          <strong>02</strong> See its exact shelf
        </span>
        <ArrowRight />
        <span>
          <strong>03</strong> Follow your route
        </span>
      </section>
    </div>
  );
}

import { useCallback, useMemo, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  ChevronRight,
  ClipboardList,
  MapPin,
  Navigation,
  Plus,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SmoothInput } from "@/components/ui/skiper-ui/skiper106";
import { useNavigator } from "@/context/navigator-context";
import { aisles as floorplanAisles } from "@/data/store-layout";
import { getRouteMetrics, orderRouteProducts } from "@/data/navigation";
import { searchProducts } from "@/services/mock-data";
import { Breadcrumb } from "./breadcrumb";
import { StoreMap } from "./store-map";

export function MapView({ product = "", all = false }: { product?: string; all?: boolean }) {
  const { products, list, addToList, layout } = useNavigator();
  const [shelf, setShelf] = useState<{ aisle: number; shelf: number } | null>(null);
  const [selectedAisle, setSelectedAisle] = useState<number | null>(null);
  const [exploreSelection, setExploreSelection] = useState(false);
  const [navigationStarted, setNavigationStarted] = useState(false);
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const selected = useMemo(
    () =>
      all
        ? products.filter((p) => p.isActive && list.some((i) => i.productId === p.id))
        : product
          ? products.filter((p) => p.id === product && p.isActive)
          : [],
    [products, list, product, all],
  );
  const shelfProducts = useMemo(
    () =>
      shelf
        ? products.filter((p) => p.isActive && p.aisle === shelf.aisle && p.shelf === shelf.shelf)
        : [],
    [products, shelf],
  );
  const aisleProducts = useMemo(
    () => (selectedAisle ? products.filter((p) => p.isActive && p.aisle === selectedAisle) : []),
    [products, selectedAisle],
  );
  const visibleProducts = useMemo(
    () =>
      exploreSelection ? (shelf ? shelfProducts : selectedAisle ? aisleProducts : []) : selected,
    [aisleProducts, exploreSelection, selected, selectedAisle, shelf, shelfProducts],
  );
  const orderedStops = useMemo(
    () =>
      orderRouteProducts(visibleProducts, layout)
        .map((stop) => visibleProducts.find((item) => item.id === stop.id))
        .filter((item): item is (typeof visibleProducts)[number] => Boolean(item)),
    [layout, visibleProducts],
  );
  const routeMetrics = useMemo(
    () => getRouteMetrics(visibleProducts, layout),
    [visibleProducts, layout],
  );
  const suggestions = useMemo(
    () => (query ? searchProducts(products, query).slice(0, 5) : []),
    [products, query],
  );
  const singleSelected = selected.length === 1 ? selected[0] : undefined;
  const displayedShelf = useMemo(
    () =>
      exploreSelection
        ? shelf
        : singleSelected
          ? { aisle: singleSelected.aisle, shelf: singleSelected.shelf }
          : null,
    [exploreSelection, shelf, singleSelected],
  );
  const displayedAisle = exploreSelection ? selectedAisle : (singleSelected?.aisle ?? null);
  const selectionTitle = exploreSelection
    ? shelf
      ? `Aisle ${shelf.aisle} · Shelf ${shelf.shelf}`
      : selectedAisle
        ? `Aisle ${selectedAisle} · ${aisleProducts.length} products`
        : "Explore a shelf"
    : visibleProducts.length
      ? visibleProducts.length === 1
        ? "Your product location"
        : `Shopping route · ${visibleProducts.length} stops`
      : "Find your way around";

  const selectShelf = useCallback((aisle: number, shelfNumber: number) => {
    setShelf({ aisle, shelf: shelfNumber });
    setSelectedAisle(aisle);
    setExploreSelection(true);
    setNavigationStarted(false);
  }, []);

  const selectAisle = useCallback((aisle: number) => {
    setShelf(null);
    setSelectedAisle(aisle);
    setExploreSelection(true);
    setNavigationStarted(false);
  }, []);

  return (
    <>
      <Breadcrumb label="Store Map" />
      <div className="title-row">
        <div>
          <h1 className="page-title">Interactive store map</h1>
          <p className="page-subtitle">
            Explore {floorplanAisles.length} aisles, inspect exact shelves, and preview an
            entrance-to-item route.
          </p>
        </div>
        <Button variant="outline" size="sm" asChild>
          <Link to="/shopping-list">
            <ClipboardList />
            My List{list.length ? ` (${list.length})` : ""}
          </Link>
        </Button>
      </div>
      <div className="map-search-wrap">
        <Search className="map-search-icon" size={17} />
        <SmoothInput
          wrapperClassName="map-search-input"
          placeholder="Find a product on the map…"
          aria-label="Find a product on map"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          autoComplete="off"
        />
        {query && (
          <div className="map-search-suggestions">
            {suggestions.length ? (
              suggestions.map((p) => (
                <Button
                  key={p.id}
                  variant="ghost"
                  type="button"
                  className="map-search-suggestion h-auto w-full justify-between py-3 text-xs"
                  onClick={() => {
                    navigate({ to: "/map", search: { product: p.id } });
                    setQuery("");
                    setShelf(null);
                    setSelectedAisle(null);
                    setExploreSelection(false);
                    setNavigationStarted(false);
                  }}
                >
                  <span className="text-left">
                    <strong>{p.name}</strong>
                    <small>
                      Aisle {p.aisle} · Shelf {p.shelf}
                    </small>
                  </span>
                  <ChevronRight size={14} />
                </Button>
              ))
            ) : (
              <p className="p-3 text-xs text-muted-foreground">No products found</p>
            )}
          </div>
        )}
      </div>
      <div className="map-workspace">
        <StoreMap
          products={visibleProducts}
          onShelf={selectShelf}
          onAisle={selectAisle}
          selectedShelf={displayedShelf}
          selectedAisle={displayedAisle}
        />
        <aside className="map-aside map-details-panel">
          <span className="section-eyebrow">
            {exploreSelection ? "MAP SELECTION" : all ? "SHOPPING LIST ROUTE" : "NAVIGATION"}
          </span>
          <h3>{selectionTitle}</h3>
          {visibleProducts.length ? (
            <>
              <div className="map-route-metrics">
                <div>
                  <strong>{routeMetrics.distanceMeters} m</strong>
                  <span>Demo distance</span>
                </div>
                <div>
                  <strong>{routeMetrics.durationMinutes} min</strong>
                  <span>Walking estimate</span>
                </div>
              </div>
              <div className="map-route-list">
                {orderedStops.map((p, index) => (
                  <div className="map-route-stop" key={p.id}>
                    <span className="map-route-stop-number">{index + 1}</span>
                    <img
                      src={p.image}
                      alt=""
                      width={381}
                      height={381}
                      loading="lazy"
                      decoding="async"
                    />
                    <div className="map-route-stop-details">
                      <Link to="/product/$id" params={{ id: p.id }}>
                        {p.name}
                      </Link>
                      <span>
                        Aisle {String(p.aisle).padStart(2, "0")} · Shelf{" "}
                        {String(p.shelf).padStart(2, "0")}
                      </span>
                      <small>{floorplanAisles.find((aisle) => aisle.id === p.aisle)?.name}</small>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      title={`Add ${p.name} to shopping list`}
                      aria-label={`Add ${p.name} to shopping list`}
                      onClick={() => addToList(p.id)}
                    >
                      <Plus size={15} />
                    </Button>
                  </div>
                ))}
              </div>
              <Button
                type="button"
                className="w-full"
                onClick={() => setNavigationStarted(true)}
                disabled={navigationStarted}
              >
                <Navigation size={15} />
                {navigationStarted ? "Route guidance active" : "Start Navigation"}
              </Button>
              {navigationStarted && (
                <p className="navigation-active-note">
                  Follow the numbered stops on the suggested route. Demo guidance only.
                </p>
              )}
            </>
          ) : exploreSelection && shelf ? (
            <div className="map-empty-selection">
              <MapPin size={22} />
              <strong>
                Aisle {shelf.aisle} · Shelf {shelf.shelf}
              </strong>
              <span>No products are assigned to this shelf.</span>
            </div>
          ) : exploreSelection && selectedAisle ? (
            <div className="map-empty-selection">
              <MapPin size={22} />
              <strong>{floorplanAisles.find((aisle) => aisle.id === selectedAisle)?.name}</strong>
              <span>No products are assigned to this aisle yet.</span>
            </div>
          ) : (
            <>
              <div className="map-overview-card">
                <MapPin size={24} />
                <strong>{layout.store.name}</strong>
                <span>{layout.store.address}</span>
                <small>Entrance bottom left · Billing counters near the exit</small>
              </div>
              <Button className="w-full" asChild>
                <Link to="/search">
                  <Search size={15} />
                  Find a Product
                </Link>
              </Button>
            </>
          )}
          {list.length > 0 && !all && !exploreSelection && (
            <Button variant="outline" className="mt-2 w-full" asChild>
              <Link to="/map" search={{ all: true }}>
                <ClipboardList size={15} />
                Map my shopping list
                <ArrowRight size={14} />
              </Link>
            </Button>
          )}
          <div className="map-info-note">
            <div className="mb-2 flex items-center gap-2 font-semibold text-primary">
              <Navigation size={14} />
              {visibleProducts.length ? "Suggested walking route" : "Select a destination"}
            </div>
            {visibleProducts.length
              ? "The route starts at the store entrance and connects the selected shelves in an efficient order."
              : "Search for a product or tap an aisle or shelf on the map to inspect its location."}
            <p className="mt-3">Floor-plan estimate only. No GPS or live indoor tracking.</p>
          </div>
        </aside>
      </div>
    </>
  );
}

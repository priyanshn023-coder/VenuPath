import { useMemo, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Search,
  Map,
  ClipboardList,
  ArrowRight,
  ChevronRight,
  MapPin,
  Navigation,
  Check,
  Plus,
  Minus,
  Trash2,
  PackageSearch,
  Clock,
  ShoppingBasket,
  ArrowUpRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SmoothInput } from "@/components/ui/skiper-ui/skiper106";
import { useNavigator } from "@/context/navigator-context";
import { ProductCard } from "./product-card";
import { CategoryIcon } from "./category-icon";
import { StoreMap, type MapDestination } from "./store-map";
import { searchProducts } from "@/services/mock-data";
import { getDistanceFromEntrance, getRouteMetrics, orderRouteProducts } from "@/data/navigation";
import { getLocation } from "@/data/store-layout";
import banner from "@/assets/dmart-banner.png";
export function Breadcrumb({ label }: { label: string }) {
  return (
    <div className="breadcrumb">
      <Link to="/">Home</Link>
      <ChevronRight size={11} />
      <span>{label}</span>
    </div>
  );
}
export function Dashboard() {
  const { products, list, user, layout } = useNavigator();
  const [query, setQuery] = useState("");
  const [selectedProductId, setSelectedProductId] = useState("p1");
  const [selectedShelf, setSelectedShelf] = useState<{ aisle: number; shelf: number } | null>(null);
  const [selectedAisle, setSelectedAisle] = useState<number | null>(null);
  const navigate = useNavigate();
  const featuredProduct = products.find(
    (product) => product.id === selectedProductId && product.isActive,
  );
  const shownProducts =
    featuredProduct &&
    (!selectedShelf ||
      (featuredProduct.aisle === selectedShelf.aisle &&
        featuredProduct.shelf === selectedShelf.shelf))
      ? [featuredProduct]
      : [];
  const activeShelf =
    selectedShelf ??
    (featuredProduct ? { aisle: featuredProduct.aisle, shelf: featuredProduct.shelf } : null);
  const shelfProducts = activeShelf
    ? products.filter(
        (product) =>
          product.isActive &&
          product.aisle === activeShelf.aisle &&
          product.shelf === activeShelf.shelf,
      )
    : [];
  const suggestions = query ? searchProducts(products, query).slice(0, 5) : [];

  const chooseProduct = (id: string) => {
    const product = products.find((item) => item.id === id && item.isActive);
    if (!product) return;
    setSelectedProductId(product.id);
    setSelectedShelf({ aisle: product.aisle, shelf: product.shelf });
    setSelectedAisle(product.aisle);
    setQuery("");
  };

  const chooseShelf = (aisle: number, shelf: number) => {
    const product = products.find(
      (item) => item.isActive && item.aisle === aisle && item.shelf === shelf,
    );
    setSelectedProductId(product?.id ?? "");
    setSelectedShelf({ aisle, shelf });
    setSelectedAisle(aisle);
  };

  const chooseAisle = (aisle: number) => {
    const product = products.find((item) => item.isActive && item.aisle === aisle);
    setSelectedProductId(product?.id ?? "");
    setSelectedShelf(product ? { aisle, shelf: product.shelf } : null);
    setSelectedAisle(aisle);
  };

  return (
    <>
      <Breadcrumb label="Dashboard" />
      <div className="title-row">
        <div>
          <h1 className="page-title">
            Hello{user ? `, ${user.split(" ")[0]}` : ", shopper"}{" "}
            <span className="text-xl">👋</span>
          </h1>
          <p className="page-subtitle">
            Find the right aisle, shelf, and a clear route through your store.
          </p>
        </div>
        <span className="store-open-indicator">
          <Clock size={13} />
          {layout.store.hours}
        </span>
      </div>
      <section className="grocery-banner navigator-search-banner">
        <img src={banner} alt="Fresh groceries and supermarket essentials in a shopping basket" />
        <div className="banner-content">
          <div className="banner-kicker">
            <Navigation size={12} />
            IN-STORE NAVIGATION · DEMO STORE
          </div>
          <h2>What are you looking for today?</h2>
          <p>Find your everyday essentials, down to the aisle and shelf.</p>
          <form
            className="hero-search navigator-search-form"
            onSubmit={(e) => {
              e.preventDefault();
              if (!query.trim()) return;
              navigate({ to: "/search", search: { q: query.trim() } });
            }}
          >
            <Search />
            <SmoothInput
              wrapperClassName="hero-search-field"
              placeholder="Search a product, e.g. Amul Milk"
              aria-label="Search for a product"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoComplete="off"
            />
            <Button variant="secondary" type="submit" className="h-9 px-4 text-xs">
              Search
              <ArrowRight size={14} />
            </Button>
            {query && (
              <div className="navigator-suggestions">
                {suggestions.length ? (
                  suggestions.map((product) => (
                    <button
                      type="button"
                      key={product.id}
                      className="navigator-suggestion"
                      onClick={() => chooseProduct(product.id)}
                    >
                      <span>
                        <strong>{product.name}</strong>
                        <small>
                          Aisle {String(product.aisle).padStart(2, "0")} · Shelf{" "}
                          {String(product.shelf).padStart(2, "0")}
                        </small>
                      </span>
                      <ChevronRight size={15} />
                    </button>
                  ))
                ) : (
                  <p className="navigator-no-suggestions">No matching products found.</p>
                )}
              </div>
            )}
          </form>
        </div>
      </section>
      <section className="dashboard-navigator" aria-label="Interactive store map preview">
        <div className="dashboard-map-panel">
          <div className="dashboard-map-heading">
            <div>
              <span className="section-eyebrow">STORE FLOOR PLAN</span>
              <h2>Navigate your store</h2>
            </div>
            <span className="map-demo-badge">
              <i />
              Store map
            </span>
          </div>
          <div className="dashboard-map-canvas">
            <StoreMap
              mini
              products={shownProducts}
              onShelf={chooseShelf}
              onAisle={chooseAisle}
              selectedShelf={activeShelf}
              selectedAisle={selectedAisle ?? featuredProduct?.aisle ?? null}
            />
          </div>
          <div className="dashboard-map-footer">
            <span>
              <MapPin size={14} />
              {layout.store.address}
            </span>
            <span>{layout.aisles.length} aisles · Ground floor</span>
            <Link to="/map">
              Explore full map
              <ArrowUpRight size={14} />
            </Link>
          </div>
        </div>
        <aside className="dashboard-destination-panel">
          <div className="destination-panel-heading">
            <span className="destination-icon">
              <Navigation size={17} />
            </span>
            <div>
              <span className="section-eyebrow">YOUR NEXT FIND</span>
              <h2>{featuredProduct ? "Suggested destination" : "Choose a destination"}</h2>
            </div>
          </div>
          {featuredProduct && shownProducts.length ? (
            <div className="destination-product">
              <img src={featuredProduct.image} alt="" />
              <div>
                <strong>{featuredProduct.name}</strong>
                <span>
                  {featuredProduct.brand} · {featuredProduct.size}
                </span>
              </div>
            </div>
          ) : activeShelf ? (
            <div className="destination-empty">
              <strong>
                Aisle {String(activeShelf.aisle).padStart(2, "0")} · Shelf{" "}
                {String(activeShelf.shelf).padStart(2, "0")}
              </strong>
              <span>
                {shelfProducts.length
                  ? "Select a product on this shelf to preview its route."
                  : "No products are assigned to this shelf yet."}
              </span>
            </div>
          ) : (
            <div className="destination-empty">
              <strong>Select a product or aisle on the map</strong>
              <span>Your exact location and route will appear here.</span>
            </div>
          )}
          {featuredProduct && shownProducts.length > 0 && (
            <>
              <div className="destination-location">
                <div>
                  <span>AISLE</span>
                  <strong>{String(featuredProduct.aisle).padStart(2, "0")}</strong>
                  <small>
                    {layout.aisles.find((aisle) => aisle.id === featuredProduct.aisle)?.name}
                  </small>
                </div>
                <div>
                  <span>SHELF</span>
                  <strong>{String(featuredProduct.shelf).padStart(2, "0")}</strong>
                  <small>Exact shelf location</small>
                </div>
              </div>
              <div className="destination-route">
                <span className="route-start-dot" />
                <span>Entrance</span>
                <i />
                <span className="route-stop-dot" />
                <strong>
                  Aisle {featuredProduct.aisle} · Shelf {featuredProduct.shelf}
                </strong>
              </div>
            </>
          )}
          <div className="destination-actions">
            <Button className="w-full" disabled={!featuredProduct || !shownProducts.length} asChild>
              <Link to="/map" search={featuredProduct ? { product: featuredProduct.id } : {}}>
                <Navigation size={15} />
                Start Navigation
                <ArrowRight size={15} />
              </Link>
            </Button>
            <Button variant="outline" className="w-full" asChild>
              <Link to="/map">
                <Map size={15} />
                Explore Full Map
              </Link>
            </Button>
          </div>
          <p className="destination-disclaimer">
            Suggested walking route · No GPS or live indoor tracking
          </p>
        </aside>
      </section>
      <section className="dashboard-howto" aria-label="How product navigation works">
        <div>
          <span className="howto-step">01</span>
          <div>
            <strong>Search an item</strong>
            <small>Choose from the store catalogue</small>
          </div>
        </div>
        <ArrowRight size={16} />
        <div>
          <span className="howto-step">02</span>
          <div>
            <strong>See its exact shelf</strong>
            <small>Aisle and shelf are highlighted</small>
          </div>
        </div>
        <ArrowRight size={16} />
        <div>
          <span className="howto-step">03</span>
          <div>
            <strong>Follow your route</strong>
            <small>From the entrance to your find</small>
          </div>
        </div>
      </section>
      <div className="quick-grid navigator-quick-grid">
        <Link to="/search" className="quick-action">
          <span className="quick-icon">
            <Search size={20} />
          </span>
          <div>
            <h3>Find a Product</h3>
            <p>Locate an item on the map</p>
          </div>
          <ChevronRight className="ml-auto text-muted-foreground" size={16} />
        </Link>
        <Link to="/map" className="quick-action">
          <span className="quick-icon">
            <Map size={20} />
          </span>
          <div>
            <h3>Explore Store Map</h3>
            <p>Browse all {layout.aisles.length} aisles and shelves</p>
          </div>
          <ChevronRight className="ml-auto text-muted-foreground" size={16} />
        </Link>
        <Link to="/shopping-list" className="quick-action">
          <span className="quick-icon">
            <ClipboardList size={20} />
          </span>
          <div>
            <h3>My Shopping List</h3>
            <p>
              {list.length
                ? `${list.length} items ready to map`
                : "Plan and map your shopping trip"}
            </p>
          </div>
          <ChevronRight className="ml-auto text-muted-foreground" size={16} />
        </Link>
      </div>
    </>
  );
}
export function SearchView({
  query = "",
  category = "all",
}: {
  query?: string;
  category?: string;
}) {
  const { products, categories } = useNavigator();
  const navigate = useNavigate();
  const [sort, setSort] = useState("popular");
  const results = useMemo(() => {
    const rows = searchProducts(products, query, category);
    return sort === "name"
      ? rows.sort((a, b) => a.name.localeCompare(b.name))
      : sort === "aisle"
        ? rows.sort((a, b) => a.aisle - b.aisle)
        : rows;
  }, [products, query, category, sort]);
  return (
    <>
      <Breadcrumb label="Find a Product" />
      <div className="title-row">
        <div>
          <h1 className="page-title">Find a Product</h1>
          <p className="page-subtitle">Your everyday essentials. Their exact location.</p>
        </div>
        <span className="demo-tag">
          {products.filter((product) => product.isActive).length} products
        </span>
      </div>
      <div className="search-toolbar">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-3.5 text-muted-foreground" />
          <SmoothInput
            className="search-field pl-10"
            wrapperClassName="search-page-input"
            autoFocus
            placeholder="Search by product, brand or category…"
            aria-label="Search products"
            value={query}
            onChange={(e) =>
              navigate({ to: "/search", search: { q: e.target.value, c: category }, replace: true })
            }
          />
        </div>
        <select
          className="search-field w-auto"
          aria-label="Sort products"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="popular">Popular first</option>
          <option value="name">Name A–Z</option>
          <option value="aisle">Aisle number</option>
        </select>
      </div>
      <div className="category-chips">
        <Button
          size="sm"
          variant={category === "all" ? "default" : "outline"}
          onClick={() => navigate({ to: "/search", search: { q: query, c: "all" } })}
        >
          All products
        </Button>
        {categories.map((c) => (
          <Button
            size="sm"
            key={c.id}
            variant={category === c.id ? "default" : "outline"}
            onClick={() => navigate({ to: "/search", search: { q: query, c: c.id } })}
          >
            {c.name}
          </Button>
        ))}
      </div>
      <p className="mb-4 text-xs text-muted-foreground">
        {results.length} {results.length === 1 ? "product" : "products"}
        {query && ` matching “${query}”`}
      </p>
      {results.length ? (
        <div className="product-grid">
          {results.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <PackageSearch size={45} />
          <h2>No products found</h2>
          <p>Try a different product, brand, or category.</p>
          <div className="flex flex-wrap justify-center gap-2">
            {["Amul", "Tata", "Maggi"].map((q) => (
              <Button
                variant="outline"
                key={q}
                onClick={() => navigate({ to: "/search", search: { q, c: "all" } })}
              >
                {q}
              </Button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
export function CategoriesView() {
  const { categories, products } = useNavigator();
  return (
    <>
      <Breadcrumb label="Categories" />
      <div className="title-row">
        <div>
          <h1 className="page-title">Explore our categories</h1>
          <p className="page-subtitle">From pantry staples to your daily favourites.</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
        {categories.map((c) => (
          <Link
            key={c.id}
            to="/search"
            search={{ c: c.id }}
            className="flex flex-col items-center rounded-lg border bg-card p-7 text-center transition-colors hover:bg-accent"
          >
            <span className="mb-4 text-primary">
              <CategoryIcon name={c.icon} />
            </span>
            <h2 className="text-sm font-semibold">{c.name}</h2>
            <p className="mt-2 text-[11px] text-muted-foreground">
              {products.filter((p) => p.isActive && p.category === c.id).length} products
              <ChevronRight size={12} className="ml-1 inline" />
            </p>
          </Link>
        ))}
      </div>
    </>
  );
}
export function ProductDetails({ id }: { id: string }) {
  const { products, categories, list, addToList, layout } = useNavigator();
  const p = products.find((product) => product.id === id && product.isActive);
  if (!p)
    return (
      <div className="empty-state">
        <PackageSearch size={40} />
        <h2>Product not found</h2>
        <p>This product may have been removed from the store catalogue.</p>
        <Button asChild>
          <Link to="/search">Browse products</Link>
        </Button>
      </div>
    );
  const added = list.some((i) => i.productId === id);
  return (
    <>
      <Breadcrumb label={p.name} />
      <div className="detail-grid">
        <div className="detail-image">
          <img src={p.image} alt={p.name} />
        </div>
        <section className="py-4">
          <span className="demo-tag">{categories.find((c) => c.id === p.category)?.name}</span>
          <h1 className="page-title mt-4">{p.name}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {p.brand} · {p.size}
          </p>
          <div className="mt-6 text-3xl font-bold">
            ₹{p.price}
            <span className="ml-3 text-[11px] font-normal text-muted-foreground">Store price</span>
          </div>
          <p
            className={`mt-4 flex items-center gap-2 text-xs ${p.available ? "text-primary" : "text-destructive"}`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${p.available ? "bg-primary" : "bg-destructive"}`}
            />
            {p.available ? "Available in store" : "Temporarily unavailable"}
          </p>
          <div className="detail-location">
            <div>
              <p>Aisle</p>
              <strong>{String(p.aisle).padStart(2, "0")}</strong>
            </div>
            <div>
              <p>Shelf</p>
              <strong>{String(p.shelf).padStart(2, "0")}</strong>
            </div>
            <div>
              <p>Section</p>
              <strong className="!text-xs">
                {layout.aisles.find((a) => a.id === p.aisle)?.name}
              </strong>
            </div>
          </div>
          <p className="text-sm leading-7 text-muted-foreground">{p.description}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button asChild>
              <Link to="/map" search={{ product: p.id }}>
                <Navigation />
                Locate on Map
              </Link>
            </Button>
            <Button variant="outline" onClick={() => addToList(p.id)}>
              {added ? <Check /> : <Plus />}
              {added ? "Added to Shopping List" : "Add to Shopping List"}
            </Button>
          </div>
        </section>
      </div>
      <section className="mt-10">
        <div className="section-head">
          <h2>More from this section</h2>
          <Link to="/search" search={{ c: p.category }}>
            View all
            <ArrowRight size={13} />
          </Link>
        </div>
        <div className="product-grid">
          {products
            .filter((r) => r.category === p.category && r.id !== p.id)
            .slice(0, 4)
            .map((r) => (
              <ProductCard key={r.id} product={r} />
            ))}
        </div>
      </section>
    </>
  );
}
export function MapView({ product = "", all = false }: { product?: string; all?: boolean }) {
  const { products, list, addToList, layout } = useNavigator();
  const [shelf, setShelf] = useState<{ aisle: number; shelf: number } | null>(null);
  const [selectedAisle, setSelectedAisle] = useState<number | null>(null);
  const [selectedDestination, setSelectedDestination] = useState<MapDestination | null>(null);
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
  const routeMetrics = getRouteMetrics(visibleProducts, layout);
  const selectedMapTarget = selectedDestination
    ? { x: selectedDestination.x, y: selectedDestination.y }
    : shelf
      ? getLocation(shelf.aisle, shelf.shelf, layout.shelves)
      : selectedAisle
        ? (() => {
            const aisle = layout.aisles.find((item) => item.id === selectedAisle);
            return aisle ? { x: aisle.x + aisle.width / 2, y: aisle.y + aisle.height / 2 } : null;
          })()
        : null;
  const selectedMapDistance = selectedMapTarget
    ? getDistanceFromEntrance(selectedMapTarget, layout)
    : null;
  const suggestions = query ? searchProducts(products, query).slice(0, 5) : [];
  const singleSelected = selected.length === 1 ? selected[0] : undefined;
  const displayedShelf = exploreSelection
    ? shelf
    : singleSelected
      ? { aisle: singleSelected.aisle, shelf: singleSelected.shelf }
      : null;
  const displayedAisle = exploreSelection ? selectedAisle : (singleSelected?.aisle ?? null);
  const selectionTitle = exploreSelection
    ? selectedDestination
      ? selectedDestination.label
      : shelf
        ? `Aisle ${shelf.aisle} · Shelf ${shelf.shelf}`
        : selectedAisle
          ? `Aisle ${selectedAisle} · ${aisleProducts.length} products`
          : "Explore a shelf"
    : visibleProducts.length
      ? visibleProducts.length === 1
        ? "Your product location"
        : `Shopping route · ${visibleProducts.length} stops`
      : "Find your way around";

  const selectShelf = (aisle: number, shelfNumber: number) => {
    setShelf({ aisle, shelf: shelfNumber });
    setSelectedAisle(aisle);
    setSelectedDestination(null);
    setExploreSelection(true);
    setNavigationStarted(false);
  };

  const selectAisle = (aisle: number) => {
    setShelf(null);
    setSelectedAisle(aisle);
    setSelectedDestination(null);
    setExploreSelection(true);
    setNavigationStarted(false);
  };

  const selectDestination = (destination: MapDestination) => {
    setShelf(null);
    setSelectedAisle(null);
    setSelectedDestination(destination);
    setExploreSelection(true);
    setNavigationStarted(false);
  };

  return (
    <>
      <Breadcrumb label="Store Map" />
      <div className="title-row">
        <div>
          <h1 className="page-title">Interactive store map</h1>
          <p className="page-subtitle">
            Explore {layout.aisles.length} aisles, inspect exact shelves, and preview an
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
                    setSelectedDestination(null);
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
          onDestination={selectDestination}
          selectedDestination={selectedDestination}
          selectedShelf={displayedShelf}
          selectedAisle={displayedAisle}
          onProductSelect={(id) => {
            navigate({ to: "/map", search: { product: id } });
            setShelf(null);
            setSelectedAisle(null);
            setSelectedDestination(null);
            setExploreSelection(false);
            setNavigationStarted(false);
          }}
        />
        <aside className="map-aside map-details-panel">
          <span className="section-eyebrow">
            {exploreSelection ? "MAP SELECTION" : all ? "SHOPPING LIST ROUTE" : "NAVIGATION"}
          </span>
          <h3>{selectionTitle}</h3>
          {exploreSelection && !visibleProducts.length && selectedMapDistance !== null && (
            <div className="map-route-metrics">
              <div>
                <strong>{selectedMapDistance} m</strong>
                <span>Shortest route from entrance</span>
              </div>
              <div>
                <strong>{Math.max(1, Math.ceil(selectedMapDistance / 72))} min</strong>
                <span>Walking estimate</span>
              </div>
            </div>
          )}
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
                    <img src={p.image} alt="" />
                    <div className="map-route-stop-details">
                      <Link to="/product/$id" params={{ id: p.id }}>
                        {p.name}
                      </Link>
                      <span>
                        Aisle {String(p.aisle).padStart(2, "0")} · Shelf{" "}
                        {String(p.shelf).padStart(2, "0")}
                      </span>
                      <small>{layout.aisles.find((aisle) => aisle.id === p.aisle)?.name}</small>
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
          ) : exploreSelection && selectedDestination ? (
            <div className="map-empty-selection">
              <Navigation size={22} />
              <strong>{selectedDestination.label}</strong>
              <span>Follow the highlighted walkway from the store entrance.</span>
            </div>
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
              <strong>{layout.aisles.find((aisle) => aisle.id === selectedAisle)?.name}</strong>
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
export function ShoppingListView() {
  const { products, list, authUser, removeFromList, setQuantity, toggleCompleted } = useNavigator();
  const rows = list.flatMap((i) => {
    const p = products.find((p) => p.id === i.productId);
    return p ? [{ ...i, product: p }] : [];
  });
  const completed = rows.filter((i) => i.completed).length;
  return (
    <>
      <Breadcrumb label="My Shopping List" />
      <div className="title-row">
        <div>
          <h1 className="page-title">My Shopping List</h1>
          <p className="page-subtitle">A little planning makes every store visit easier.</p>
        </div>
        <Button asChild>
          <Link to="/search">
            <Plus />
            Add products
          </Link>
        </Button>
      </div>
      {rows.length ? (
        <>
          <div className="mt-7 flex items-center justify-between gap-3">
            <p className="text-sm">
              <strong className="text-primary">
                {completed} of {rows.length}
              </strong>{" "}
              products collected
            </p>
            <Button size="sm" variant="outline" asChild>
              <Link to="/map" search={{ all: true }}>
                <Map />
                View All on Map
              </Link>
            </Button>
          </div>
          <progress
            className="mb-4 mt-4 h-1.5 w-full accent-primary"
            max={rows.length}
            value={completed}
            aria-label="Shopping progress"
          />
          {rows.map((i) => (
            <div key={i.productId} className={`list-row ${i.completed ? "collected" : ""}`}>
              <input
                className="list-check"
                type="checkbox"
                checked={i.completed}
                onChange={() => toggleCompleted(i.productId)}
                aria-label={`Mark ${i.product.name} collected`}
              />
              <img src={i.product.image} alt={i.product.name} />
              <div className="list-text flex-1">
                <Link
                  to="/product/$id"
                  params={{ id: i.productId }}
                  className="list-name text-sm font-semibold"
                >
                  {i.product.name}
                </Link>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  {i.product.size} · ₹{i.product.price}
                  {!i.product.isActive && " · Archived"}
                </p>
                <p className="mt-2 flex items-center gap-1 text-[11px] text-primary">
                  <MapPin size={12} />
                  Aisle {String(i.product.aisle).padStart(2, "0")} · Shelf{" "}
                  {String(i.product.shelf).padStart(2, "0")}
                </p>
              </div>
              <div className="quantity-control">
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Decrease ${i.product.name} quantity`}
                  disabled={i.quantity === 1}
                  onClick={() => setQuantity(i.productId, i.quantity - 1)}
                >
                  <Minus />
                </Button>
                <span aria-label="Quantity">{i.quantity}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Increase ${i.product.name} quantity`}
                  onClick={() => setQuantity(i.productId, i.quantity + 1)}
                >
                  <Plus />
                </Button>
              </div>
              <div className="list-actions flex items-center gap-2">
                <Button variant="outline" size="icon" asChild title="Locate product">
                  <Link
                    to="/map"
                    search={{ product: i.productId }}
                    aria-label={`Locate ${i.product.name}`}
                  >
                    <Navigation />
                  </Link>
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  title="Remove from list"
                  aria-label={`Remove ${i.product.name}`}
                  onClick={() => removeFromList(i.productId)}
                >
                  <Trash2 className="text-muted-foreground" />
                </Button>
              </div>
            </div>
          ))}
          <p className="mt-6 text-xs text-muted-foreground">
            {authUser
              ? "Your list is saved to your account. Prices are informational, not a checkout total."
              : "Your guest list is saved on this device. Sign in to sync it to your account."}
          </p>
        </>
      ) : (
        <div className="empty-state">
          <ShoppingBasket size={50} />
          <h2>A fresh start for your shopping trip</h2>
          <p>Add your everyday essentials and find them together on the store map.</p>
          <Button asChild>
            <Link to="/search">
              <Search />
              Browse products
            </Link>
          </Button>
        </div>
      )}
    </>
  );
}

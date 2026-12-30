import { useCallback, useMemo, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Search,
  Map,
  ClipboardList,
  ArrowRight,
  ChevronRight,
  MapPin,
  Navigation,
  Clock,
  ArrowUpRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SmoothInput } from "@/components/ui/skiper-ui/skiper106";
import { useNavigator } from "@/context/navigator-context";
import { StoreMap } from "./store-map";
import { aisles as floorplanAisles } from "@/data/store-layout";
import { searchProducts } from "@/services/mock-data";
import { Breadcrumb } from "./breadcrumb";
import { HeroBannerImage } from "./hero-banner-image";
export function Dashboard() {
  const { products, list, user, layout } = useNavigator();
  const [query, setQuery] = useState("");
  const [selectedProductId, setSelectedProductId] = useState("p1");
  const [selectedShelf, setSelectedShelf] = useState<{ aisle: number; shelf: number } | null>(null);
  const [selectedAisle, setSelectedAisle] = useState<number | null>(null);
  const navigate = useNavigate();
  const featuredProduct = useMemo(
    () => products.find((product) => product.id === selectedProductId && product.isActive),
    [products, selectedProductId],
  );
  const shownProducts = useMemo(
    () =>
      featuredProduct &&
      (!selectedShelf ||
        (featuredProduct.aisle === selectedShelf.aisle &&
          featuredProduct.shelf === selectedShelf.shelf))
        ? [featuredProduct]
        : [],
    [featuredProduct, selectedShelf],
  );
  const activeShelf = useMemo(
    () =>
      selectedShelf ??
      (featuredProduct ? { aisle: featuredProduct.aisle, shelf: featuredProduct.shelf } : null),
    [featuredProduct, selectedShelf],
  );
  const shelfProducts = useMemo(
    () =>
      activeShelf
        ? products.filter(
            (product) =>
              product.isActive &&
              product.aisle === activeShelf.aisle &&
              product.shelf === activeShelf.shelf,
          )
        : [],
    [activeShelf, products],
  );
  const suggestions = useMemo(
    () => (query ? searchProducts(products, query).slice(0, 5) : []),
    [products, query],
  );

  const chooseProduct = useCallback(
    (id: string) => {
      const product = products.find((item) => item.id === id && item.isActive);
      if (!product) return;
      setSelectedProductId(product.id);
      setSelectedShelf({ aisle: product.aisle, shelf: product.shelf });
      setSelectedAisle(product.aisle);
      setQuery("");
    },
    [products],
  );

  const chooseShelf = useCallback(
    (aisle: number, shelf: number) => {
      const product = products.find(
        (item) => item.isActive && item.aisle === aisle && item.shelf === shelf,
      );
      setSelectedProductId(product?.id ?? "");
      setSelectedShelf({ aisle, shelf });
      setSelectedAisle(aisle);
    },
    [products],
  );

  const chooseAisle = useCallback(
    (aisle: number) => {
      const product = products.find((item) => item.isActive && item.aisle === aisle);
      setSelectedProductId(product?.id ?? "");
      setSelectedShelf(product ? { aisle, shelf: product.shelf } : null);
      setSelectedAisle(aisle);
    },
    [products],
  );

  return (
    <>
      <Breadcrumb label="Dashboard" />
      <div className="title-row">
        <div>
          <h1 className="page-title">Hello{user ? `, ${user.split(" ")[0]}` : ", shopper"}</h1>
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
        <HeroBannerImage
          alt="Fresh groceries and supermarket essentials in a shopping basket"
          priority
        />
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
            <span>{floorplanAisles.length} aisles · Ground floor</span>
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
              <img src={featuredProduct.image} alt="" width={381} height={381} decoding="async" />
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
                    {floorplanAisles.find((aisle) => aisle.id === featuredProduct.aisle)?.name}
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
            <p>Browse all {floorplanAisles.length} aisles and shelves</p>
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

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
import { useNavigator } from "@/context/navigator-context";
import { ProductCard } from "./product-card";
import { CategoryIcon } from "./category-icon";
import { StoreMap } from "./store-map";
import { searchProducts } from "@/services/mock-data";
import { aisles, store } from "@/data/store-layout";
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
  const { products, categories, list, user } = useNavigator();
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const popular = products.slice(0, 4);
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
            Your next find is just a search away. Let’s make shopping simple.
          </p>
        </div>
        <span className="hidden items-center gap-1.5 text-[11px] text-muted-foreground sm:flex">
          <Clock size={13} />
          Open until 10:00 PM
        </span>
      </div>
      <section className="grocery-banner">
        <img
          src={banner}
          alt="Fresh groceries and supermarket essentials in a shopping basket"
        />
        <div className="banner-content">
          <div className="banner-kicker">
            <Navigation size={12} />
            LESS SEARCHING. MORE FINDING.
          </div>
          <h2>
            What are you looking
            <br />
            for today?
          </h2>
          <p>Find your everyday essentials, down to the aisle and shelf.</p>
          <form
            className="hero-search"
            onSubmit={(e) => {
              e.preventDefault();
              navigate({ to: "/search", search: { q: query } });
            }}
          >
            <Search />
            <input
              placeholder="Try “Amul Milk” or “Tata Salt”"
              aria-label="Search for a product"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <Button variant="secondary" type="submit" className="h-9 px-4 text-xs">
              Find Product
              <ArrowRight size={14} />
            </Button>
          </form>
        </div>
      </section>
      <div className="quick-grid">
        <Link to="/search" className="quick-action">
          <span className="quick-icon">
            <Search size={20} />
          </span>
          <div>
            <h3>Find a Product</h3>
            <p>Know exactly where to look</p>
          </div>
          <ChevronRight className="ml-auto text-muted-foreground" size={16} />
        </Link>
        <Link to="/map" className="quick-action">
          <span className="quick-icon">
            <Map size={20} />
          </span>
          <div>
            <h3>Explore Store Map</h3>
            <p>A clear path to every aisle</p>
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
                ? `${list.length} essentials on your list`
                : "Your essentials, all in one place"}
            </p>
          </div>
          <ChevronRight className="ml-auto text-muted-foreground" size={16} />
        </Link>
      </div>
      <section>
        <div className="section-head">
          <h2>Shop by category</h2>
          <Link to="/categories">
            View all categories
            <ArrowRight size={13} />
          </Link>
        </div>
        <div className="categories-grid">
          {categories.slice(0, 8).map((c) => (
            <Link to="/search" search={{ c: c.id }} key={c.id} className="category-tile">
              <span className="category-icon">
                <CategoryIcon name={c.icon} />
              </span>
              <span>{c.name}</span>
            </Link>
          ))}
        </div>
      </section>
      <div className="dashboard-lower">
        <section className="dashboard-products">
          <div className="section-head">
            <h2>Everyday favourites</h2>
            <Link to="/search">
              Browse all
              <ArrowRight size={13} />
            </Link>
          </div>
          <div className="product-grid">
            {popular.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-[10px] text-muted-foreground">
            <span className="online-dot" />
            Popular picks from your demo store
            <span className="ml-auto">Prices are indicative only</span>
          </div>
        </section>
        <aside className="dashboard-map">
          <div className="map-preview">
            <div className="map-preview-header">
              <h3>Your store, at a glance</h3>
              <Map size={15} className="text-primary" />
            </div>
            <div className="map-preview-canvas">
              <StoreMap mini products={[]} />
            </div>
            <div className="map-preview-footer">
              <div className="mini-legend">
                <span>
                  <i className="legend-dot you" />
                  Entrance
                </span>
                <span>
                  <i className="legend-dot" />
                  Product aisles
                </span>
              </div>
              <Button className="w-full text-xs" asChild>
                <Link to="/map">
                  <Map size={14} />
                  Open Store Map
                  <ArrowUpRight size={13} />
                </Link>
              </Button>
            </div>
          </div>
          <section className="store-facts">
            <div className="flex items-center gap-2 text-xs font-semibold">
              <MapPin size={14} className="text-primary" />
              Know your store
            </div>
            <div className="fact-line">
              <span>Store</span>
              <strong>DMart Demo Store</strong>
            </div>
            <div className="fact-line">
              <span>Aisles to explore</span>
              <strong>12 aisles</strong>
            </div>
            <div className="fact-line">
              <span>Products to discover</span>
              <strong>{products.length} products</strong>
            </div>
            <div className="fact-line">
              <span>Entrance / exit</span>
              <strong>Ground floor</strong>
            </div>
          </section>
        </aside>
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
        <span className="demo-tag">{products.length} demo products</span>
      </div>
      <div className="search-toolbar">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-3.5 text-muted-foreground" />
          <input
            className="search-field pl-10"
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
              {products.filter((p) => p.category === c.id).length} products
              <ChevronRight size={12} className="ml-1 inline" />
            </p>
          </Link>
        ))}
      </div>
    </>
  );
}
export function ProductDetails({ id }: { id: string }) {
  const { products, categories, list, addToList } = useNavigator();
  const p = products.find((p) => p.id === id);
  if (!p)
    return (
      <div className="empty-state">
        <PackageSearch size={40} />
        <h2>Product not found</h2>
        <p>This product may have been removed from the demo store.</p>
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
            <span className="ml-3 text-[11px] font-normal text-muted-foreground">Demo price</span>
          </div>
          <p
            className={`mt-4 flex items-center gap-2 text-xs ${p.available ? "text-primary" : "text-destructive"}`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${p.available ? "bg-primary" : "bg-destructive"}`}
            />
            {p.available ? "Available in demo store" : "Temporarily unavailable"}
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
              <strong className="!text-xs">{aisles.find((a) => a.id === p.aisle)?.name}</strong>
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
  const { products, list, addToList } = useNavigator();
  const [shelf, setShelf] = useState<{ aisle: number; shelf: number } | null>(null);
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const selected = useMemo(
    () =>
      all
        ? products.filter((p) => list.some((i) => i.productId === p.id))
        : product
          ? products.filter((p) => p.id === product)
          : [],
    [products, list, product, all],
  );
  const shelfProducts = shelf
    ? products.filter((p) => p.aisle === shelf.aisle && p.shelf === shelf.shelf)
    : [];
  const suggestions = query ? searchProducts(products, query).slice(0, 5) : [];
  return (
    <>
      <Breadcrumb label="Store Map" />
      <div className="title-row">
        <div>
          <h1 className="page-title">Explore your store</h1>
          <p className="page-subtitle">Every aisle. Every shelf. A simpler way to find it all.</p>
        </div>
        <Button variant="outline" size="sm" asChild>
          <Link to="/shopping-list">
            <ClipboardList />
            My List{list.length ? ` (${list.length})` : ""}
          </Link>
        </Button>
      </div>
      <div className="relative mb-5 max-w-xl">
        <Search className="absolute left-3 top-3.5 text-muted-foreground" size={16} />
        <input
          className="search-field pl-10"
          placeholder="Find a product on the map…"
          aria-label="Find a product on map"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {query && (
          <div className="absolute top-12 z-20 w-full rounded-md border bg-card p-2 shadow-lg">
            {suggestions.length ? (
              suggestions.map((p) => (
                <Button
                  key={p.id}
                  variant="ghost"
                  className="h-auto w-full justify-between py-3 text-xs"
                  onClick={() => {
                    navigate({ to: "/map", search: { product: p.id } });
                    setQuery("");
                    setShelf(null);
                  }}
                >
                  {p.name}
                  <span className="text-muted-foreground">Aisle {p.aisle}</span>
                </Button>
              ))
            ) : (
              <p className="p-3 text-xs text-muted-foreground">No products found</p>
            )}
          </div>
        )}
      </div>
      <div className="map-workspace">
        <StoreMap products={selected} onShelf={(aisle, s) => setShelf({ aisle, shelf: s })} />
        <aside className="map-aside">
          <h3>
            {selected.length
              ? `${selected.length === 1 ? "Your product location" : `Shopping route · ${selected.length} stops`}`
              : shelf
                ? `Aisle ${shelf.aisle} · Shelf ${shelf.shelf}`
                : "Find your way around"}
          </h3>
          {selected.length ? (
            selected.map((p, i) => (
              <div key={p.id} className="map-product">
                <div className="mb-3 flex items-center gap-10">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                    {i + 1}
                  </span>
                  <span className="text-[10px] text-primary">Product location</span>
                </div>
                <div className="flex items-center gap-10">
                  <img src={p.image} alt={p.name} />
                  <div>
                    <Link to="/product/$id" params={{ id: p.id }} className="text-xs font-semibold">
                      {p.name}
                    </Link>
                    <p className="mt-1 text-[10px] text-muted-foreground">
                      {p.size} · ₹{p.price}
                    </p>
                  </div>
                </div>
                <div className="my-4 flex justify-between border-y py-3 text-xs">
                  <span>
                    Aisle <strong>{String(p.aisle).padStart(2, "0")}</strong>
                  </span>
                  <span>
                    Shelf <strong>{String(p.shelf).padStart(2, "0")}</strong>
                  </span>
                </div>
                <p className="mb-4 text-[10px] text-muted-foreground">
                  {aisles.find((a) => a.id === p.aisle)?.name}
                </p>
                <Button
                  variant="outline"
                  className="w-full text-xs"
                  onClick={() => addToList(p.id)}
                >
                  <Plus />
                  Add to List
                </Button>
              </div>
            ))
          ) : shelf ? (
            <>
              {shelfProducts.length ? (
                shelfProducts.map((p) => (
                  <div key={p.id} className="map-product">
                    <Link to="/product/$id" params={{ id: p.id }} className="text-xs font-semibold">
                      {p.name}
                    </Link>
                    <Button className="mt-3 w-full" size="sm" asChild>
                      <Link to="/map" search={{ product: p.id }}>
                        Show route
                        <Navigation />
                      </Link>
                    </Button>
                  </div>
                ))
              ) : (
                <p className="text-xs text-muted-foreground">No demo products on this shelf.</p>
              )}
            </>
          ) : (
            <>
              <div className="map-product">
                <MapPin size={27} className="mb-3 text-primary" />
                <h4 className="text-sm font-semibold">DMart Demo Store</h4>
                <p className="mt-2 text-xs text-muted-foreground">{store.address}</p>
                <p className="mt-5 text-xs">12 aisles · Ground floor</p>
                <p className="mt-3 text-[11px] text-muted-foreground">
                  Entrance at the bottom left.
                  <br />
                  Billing counters near the exit.
                </p>
              </div>
              <Button className="w-full" asChild>
                <Link to="/search">
                  <Search />
                  Find a Product
                </Link>
              </Button>
              {list.length > 0 && (
                <Button variant="outline" className="mt-3 w-full" asChild>
                  <Link to="/map" search={{ all: true }}>
                    View List on Map
                    <ArrowRight />
                  </Link>
                </Button>
              )}
            </>
          )}
          <div className="map-info-note">
            <div className="mb-2 flex items-center gap-2 font-semibold text-primary">
              <Navigation size={14} />
              Suggested walking route
            </div>
            {selected.length
              ? "The dashed green path starts at the entrance and connects your selected shelves."
              : "Select a product to see a walking route from the entrance."}
            <p className="mt-3">Demo layout only. No GPS or live indoor tracking.</p>
          </div>
        </aside>
      </div>
    </>
  );
}
export function ShoppingListView() {
  const { products, list, removeFromList, setQuantity, toggleCompleted } = useNavigator();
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
            Your list is saved on this device. Prices are demo information, not a checkout total.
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

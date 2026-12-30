import { useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { PackageSearch, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SmoothInput } from "@/components/ui/skiper-ui/skiper106";
import { useNavigator } from "@/context/navigator-context";
import { searchProducts } from "@/services/mock-data";
import { Breadcrumb } from "./breadcrumb";
import { ProductCard } from "./product-card";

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

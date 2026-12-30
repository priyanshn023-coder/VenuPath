import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, Navigation, PackageSearch, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigator } from "@/context/navigator-context";
import { aisles as floorplanAisles } from "@/data/store-layout";
import { Breadcrumb } from "./breadcrumb";
import { ProductCard } from "./product-card";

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
          <img
            src={p.image}
            alt={p.name}
            width={381}
            height={381}
            fetchPriority="high"
            decoding="async"
          />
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
                {floorplanAisles.find((a) => a.id === p.aisle)?.name}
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

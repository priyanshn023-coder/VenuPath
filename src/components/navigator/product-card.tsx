import { Link } from "@tanstack/react-router";
import { Plus, Check, MapPin, Navigation } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigator } from "@/context/navigator-context";
import type { Product } from "@/data/products";
export function ProductCard({ product }: { product: Product }) {
  const { addToList, list, categories } = useNavigator();
  const added = list.some((i) => i.productId === product.id);
  return (
    <article className="product-card">
      <Button
        variant={added ? "secondary" : "outline"}
        size="icon"
        className="add-product h-7 w-7"
        title={added ? "Already in your list" : "Add to shopping list"}
        aria-label={`Add ${product.name} to list`}
        onClick={() => addToList(product.id)}
      >
        {added ? <Check /> : <Plus />}
      </Button>
      <Link to="/product/$id" params={{ id: product.id }} className="product-image">
        <img
          src={product.image}
          alt={product.name}
          width={381}
          height={381}
          loading="lazy"
          decoding="async"
        />
      </Link>
      <div className="product-info">
        <p className="product-category">
          {categories.find((c) => c.id === product.category)?.name ?? product.category}
        </p>
        <Link to="/product/$id" params={{ id: product.id }} className="product-name">
          {product.name}
        </Link>
        <p className="product-size">{product.size}</p>
        <span className="product-price">₹{product.price}</span>
        <p className="product-location">
          <MapPin size={12} className="text-primary" />
          Aisle {String(product.aisle).padStart(2, "0")}
          <span className="mx-1">·</span>Shelf {String(product.shelf).padStart(2, "0")}
        </p>
        <Button
          variant="outline"
          size="sm"
          className="product-locate border-primary/20 text-primary"
          asChild
        >
          <Link to="/map" search={{ product: product.id }}>
            <Navigation size={13} />
            Locate on Map
          </Link>
        </Button>
      </div>
    </article>
  );
}

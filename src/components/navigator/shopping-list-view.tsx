import { Link } from "@tanstack/react-router";
import { Map, MapPin, Minus, Navigation, Plus, Search, ShoppingBasket, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigator } from "@/context/navigator-context";
import { Breadcrumb } from "./breadcrumb";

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
              <img
                src={i.product.image}
                alt={i.product.name}
                width={381}
                height={381}
                loading="lazy"
                decoding="async"
              />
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

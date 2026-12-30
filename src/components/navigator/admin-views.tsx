import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Package,
  Shapes,
  Map,
  Layers,
  Plus,
  Pencil,
  Trash2,
  X,
  Search,
  MapPin,
  ArrowRight,
  ShieldCheck,
  Navigation,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigator } from "@/context/navigator-context";
import { type Product, images } from "@/data/products";
import type { Category } from "@/data/categories";
import { getLocation } from "@/data/store-layout";
import { searchProducts } from "@/services/mock-data";
import { CategoryIcon } from "./category-icon";
import { StoreMap } from "./store-map";
import { Breadcrumb } from "./breadcrumb";
import { toast } from "sonner";
import {
  getProductImageUrl,
  removeProductImage,
  uploadProductImage,
} from "@/services/supabase-data";

function ProductImageField({
  productId,
  initialPath,
}: {
  productId: string;
  initialPath?: string | null;
}) {
  const [imagePath, setImagePath] = useState(initialPath ?? "");
  const [uploading, setUploading] = useState(false);
  const imageUrl = imagePath ? getProductImageUrl(imagePath) : null;

  return (
    <div className="col-span-2">
      <span className="input-label">Product image</span>
      {(initialPath !== undefined || imagePath) && (
        <input type="hidden" name="imagePath" value={imagePath} />
      )}
      <div className="mt-2 flex flex-wrap items-center gap-3 rounded-lg border border-border p-3">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt="Product image preview"
            loading="lazy"
            decoding="async"
            className="h-20 w-20 rounded-md border object-cover"
          />
        ) : (
          <div className="flex h-20 w-20 items-center justify-center rounded-md bg-muted text-muted-foreground">
            <Upload size={20} aria-hidden="true" />
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md border px-3 text-xs font-medium hover:bg-accent">
            <Upload size={14} aria-hidden="true" />
            {uploading ? "Uploading…" : imagePath ? "Replace image" : "Upload image"}
            <input
              type="file"
              className="sr-only"
              accept="image/jpeg,image/png,image/webp,image/avif"
              aria-label="Upload a product image"
              disabled={uploading}
              onChange={async (event) => {
                const file = event.currentTarget.files?.[0];
                event.currentTarget.value = "";
                if (!file) return;
                setUploading(true);
                try {
                  const nextPath = await uploadProductImage(file, productId);
                  if (imagePath && imagePath !== initialPath) {
                    await removeProductImage(imagePath);
                  }
                  setImagePath(nextPath);
                } catch (error) {
                  toast.error(
                    error instanceof Error ? error.message : "Could not upload product image.",
                  );
                } finally {
                  setUploading(false);
                }
              }}
            />
          </label>
          {imagePath && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={uploading}
              onClick={async () => {
                if (imagePath !== initialPath) {
                  try {
                    await removeProductImage(imagePath);
                  } catch (error) {
                    toast.error(
                      error instanceof Error ? error.message : "Could not remove product image.",
                    );
                    return;
                  }
                }
                setImagePath("");
              }}
            >
              <Trash2 size={14} />
              Remove
            </Button>
          )}
        </div>
        <p className="w-full text-xs text-muted-foreground">
          JPEG, PNG, WebP, or AVIF · up to 5 MB. Leave empty to use the existing product image.
        </p>
      </div>
    </div>
  );
}

function AdminNav() {
  return (
    <div className="mb-6 flex flex-wrap gap-2">
      <Button variant="outline" size="sm" asChild>
        <Link to="/admin">
          <ShieldCheck />
          Overview
        </Link>
      </Button>
      <Button variant="outline" size="sm" asChild>
        <Link to="/admin/products">
          <Package />
          Products
        </Link>
      </Button>
      <Button variant="outline" size="sm" asChild>
        <Link to="/admin/categories">
          <Shapes />
          Categories
        </Link>
      </Button>
      <Button variant="outline" size="sm" asChild>
        <Link to="/map">
          <Map />
          Store layout
        </Link>
      </Button>
      <span className="demo-tag ml-auto">Administrator access</span>
    </div>
  );
}
export function AdminDashboard() {
  const { products, categories, layout } = useNavigator();
  return (
    <>
      <Breadcrumb label="Admin Overview" />
      <div className="title-row">
        <div>
          <h1 className="page-title">Store overview</h1>
          <p className="page-subtitle">A live view of your store catalogue and layout.</p>
        </div>
        <ShieldCheck size={28} className="text-primary" />
      </div>
      <AdminNav />
      <div className="stats-grid">
        {[
          {
            label: "Active Products",
            count: products.filter((p) => p.isActive).length,
            icon: Package,
          },
          { label: "Total Categories", count: categories.length, icon: Shapes },
          { label: "Total Aisles", count: layout.aisles.length, icon: Map },
          {
            label: "Inventory Tracked",
            count: products.filter((p) => p.stockQuantity !== null).length,
            icon: Layers,
          },
        ].map(({ label, count, icon: Icon }) => (
          <div key={label} className="stat-card">
            <div className="flex items-center justify-between">
              <p>{label}</p>
              <Icon size={19} className="text-primary" />
            </div>
            <strong>{count}</strong>
          </div>
        ))}
      </div>
      <div className="quick-grid">
        <Link to="/admin/products" className="quick-action">
          <span className="quick-icon">
            <Package />
          </span>
          <div>
            <h3>Manage Products</h3>
            <p>Add, edit, and locate store products</p>
          </div>
          <ArrowRight className="ml-auto" size={16} />
        </Link>
        <Link to="/admin/categories" className="quick-action">
          <span className="quick-icon">
            <Shapes />
          </span>
          <div>
            <h3>Manage Categories</h3>
            <p>Organize your store essentials</p>
          </div>
          <ArrowRight className="ml-auto" size={16} />
        </Link>
        <Link to="/map" className="quick-action">
          <span className="quick-icon">
            <Map />
          </span>
          <div>
            <h3>View Store Layout</h3>
            <p>
              {layout.aisles.length} aisles and {layout.shelves.length} shelves
            </p>
          </div>
          <ArrowRight className="ml-auto" size={16} />
        </Link>
      </div>
      <div className="section-head">
        <h2>Store layout & shelf assignments</h2>
        <Link to="/map">
          Open map
          <ArrowRight size={13} />
        </Link>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="map-preview">
          <div className="map-preview-canvas !h-80">
            <StoreMap mini />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-x-8 gap-y-3">
          {layout.aisles.map((a) => (
            <div key={a.id} className="border-b pb-2">
              <p className="text-xs font-semibold">Aisle {String(a.id).padStart(2, "0")}</p>
              <p className="mt-1 text-[10px] text-muted-foreground">
                {a.name} · {layout.shelves.filter((shelf) => shelf.aisle === a.id).length} shelves
              </p>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
export function ProductManagement() {
  const { products, categories, saveProduct, deleteProduct, layout } = useNavigator();
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Product | null>(null);
  const [creating, setCreating] = useState(false);
  const [newProductId, setNewProductId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<Product | null>(null);
  const rows = searchProducts(products, query, "all", true);
  const draft = editing;
  return (
    <>
      <Breadcrumb label="Product Management" />
      <div className="title-row">
        <div>
          <h1 className="page-title">Product management</h1>
          <p className="page-subtitle">Every product, in the right place.</p>
        </div>
        <Button
          onClick={() => {
            setNewProductId(crypto.randomUUID());
            setCreating(true);
            setEditing(null);
          }}
        >
          <Plus />
          Add Product
        </Button>
      </div>
      <AdminNav />
      <div className="relative mb-5 max-w-xl">
        <Search className="absolute left-3 top-3.5 text-muted-foreground" size={16} />
        <input
          className="search-field pl-10"
          placeholder="Search products…"
          aria-label="Search managed products"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <p className="mb-3 text-xs text-muted-foreground">{rows.length} products</p>
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Category</th>
              <th>Price</th>
              <th>Aisle / Shelf</th>
              <th>Stock</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id}>
                <td>
                  <div className="flex items-center gap-3">
                    <img src={p.image} alt="" loading="lazy" decoding="async" />
                    <div className="font-medium">
                      {p.name}
                      <p className="mt-1 text-[10px] font-normal text-muted-foreground">
                        {p.brand} · {p.size}
                      </p>
                    </div>
                  </div>
                </td>
                <td>{categories.find((c) => c.id === p.category)?.name ?? p.category}</td>
                <td>₹{p.price}</td>
                <td>
                  {String(p.aisle).padStart(2, "0")} / {String(p.shelf).padStart(2, "0")}
                </td>
                <td>{p.stockQuantity === null ? "Not tracked" : p.stockQuantity}</td>
                <td>
                  <span
                    className={
                      !p.isActive
                        ? "text-muted-foreground"
                        : p.available
                          ? "text-primary"
                          : "text-destructive"
                    }
                  >
                    {!p.isActive ? "Archived" : p.available ? "Available" : "Unavailable"}
                  </span>
                </td>
                <td>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" asChild title="Preview location">
                      <Link
                        to="/map"
                        search={{ product: p.id }}
                        aria-label={`Preview ${p.name} location`}
                      >
                        <MapPin />
                      </Link>
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      title="Edit product"
                      aria-label={`Edit ${p.name}`}
                      onClick={() => {
                        setEditing(p);
                        setCreating(false);
                      }}
                    >
                      <Pencil />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      title="Delete product"
                      aria-label={`Delete ${p.name}`}
                      onClick={() => setDeleting(p)}
                    >
                      <Trash2 className="text-destructive" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && (
          <p className="p-10 text-center text-sm text-muted-foreground">No matching products.</p>
        )}
      </div>
      {(creating || draft) && (
        <div
          className="modal-backdrop"
          onClick={() => {
            setCreating(false);
            setEditing(null);
          }}
        >
          <section
            className="edit-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-product-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 id="edit-product-title" className="text-lg font-bold">
                {draft ? "Edit product" : "Add a product"}
              </h2>
              <Button
                size="icon"
                variant="ghost"
                aria-label="Close product editor"
                onClick={() => {
                  setCreating(false);
                  setEditing(null);
                }}
              >
                <X />
              </Button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const data = new FormData(e.currentTarget);
                const aisle = Number(data.get("aisle"));
                const shelf = Number(data.get("shelf"));
                const name = String(data.get("name")).trim();
                const imageKey = String(data.get("image"));
                const imagePath = data.has("imagePath")
                  ? String(data.get("imagePath") ?? "").trim() || null
                  : undefined;
                const p: Product = {
                  id: draft?.id ?? newProductId ?? crypto.randomUUID(),
                  name,
                  brand: String(data.get("brand")).trim(),
                  category: String(data.get("category")),
                  price: Number(data.get("price")),
                  size: String(data.get("size")),
                  aisle,
                  shelf,
                  imageKey,
                  ...(imagePath !== undefined ? { imagePath } : {}),
                  image: imagePath
                    ? getProductImageUrl(imagePath)
                    : (images[imageKey] ?? images["milk"] ?? ""),
                  description: String(data.get("description")),
                  isActive: true,
                  available: data.get("available") === "on",
                  stockQuantity:
                    String(data.get("stockQuantity") ?? "").trim() === ""
                      ? null
                      : Number(data.get("stockQuantity")),
                  coordinates: getLocation(aisle, shelf, layout.shelves),
                };
                const saved = await saveProduct(p);
                if (!saved) return;
                setCreating(false);
                setEditing(null);
                toast.success(
                  draft ? "Product updated in Supabase." : "Product added to Supabase.",
                );
              }}
            >
              <div className="form-grid">
                <div className="col-span-2">
                  <label htmlFor="product-name" className="input-label">
                    Product name
                  </label>
                  <input
                    autoFocus
                    className="search-field"
                    id="product-name"
                    name="name"
                    defaultValue={draft?.name ?? ""}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="product-brand" className="input-label">
                    Brand
                  </label>
                  <input
                    className="search-field"
                    id="product-brand"
                    name="brand"
                    defaultValue={draft?.brand ?? ""}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="product-size" className="input-label">
                    Pack size
                  </label>
                  <input
                    className="search-field"
                    id="product-size"
                    name="size"
                    defaultValue={draft?.size ?? "500 g"}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="product-category" className="input-label">
                    Category
                  </label>
                  <select
                    className="search-field"
                    id="product-category"
                    name="category"
                    defaultValue={draft?.category ?? categories[0]?.id}
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="product-price" className="input-label">
                    Price (₹)
                  </label>
                  <input
                    className="search-field"
                    id="product-price"
                    name="price"
                    type="number"
                    min="0"
                    step="0.01"
                    defaultValue={draft?.price ?? 50}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="product-stock" className="input-label">
                    Stock quantity
                  </label>
                  <input
                    className="search-field"
                    id="product-stock"
                    name="stockQuantity"
                    type="number"
                    min="0"
                    step="1"
                    placeholder="Not tracked"
                    defaultValue={draft?.stockQuantity ?? ""}
                  />
                </div>
                <div>
                  <label htmlFor="product-aisle" className="input-label">
                    Aisle
                  </label>
                  <select
                    className="search-field"
                    id="product-aisle"
                    name="aisle"
                    defaultValue={draft?.aisle ?? 1}
                  >
                    {layout.aisles.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.id} · {a.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="product-shelf" className="input-label">
                    Shelf
                  </label>
                  <select
                    className="search-field"
                    id="product-shelf"
                    name="shelf"
                    defaultValue={draft?.shelf ?? 1}
                  >
                    {Array.from(new Set(layout.shelves.map((item) => item.shelf))).map((s) => (
                      <option key={s} value={s}>
                        Shelf {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-span-2">
                  <label htmlFor="product-image" className="input-label">
                    Representative photo
                  </label>
                  <select
                    className="search-field"
                    id="product-image"
                    name="image"
                    defaultValue={
                      Object.keys(images).find((k) => images[k] === draft?.image) ?? "milk"
                    }
                  >
                    {Object.keys(images).map((k) => (
                      <option key={k} value={k}>
                        {k.charAt(0).toUpperCase() + k.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>
                <ProductImageField
                  key={draft?.id ?? newProductId ?? "new-product"}
                  productId={draft?.id ?? newProductId ?? "new-product"}
                  {...(draft?.imagePath !== undefined ? { initialPath: draft.imagePath } : {})}
                />
                <div className="col-span-2">
                  <label htmlFor="product-description" className="input-label">
                    Description
                  </label>
                  <textarea
                    className="search-field !h-20 py-2"
                    id="product-description"
                    name="description"
                    defaultValue={draft?.description ?? ""}
                    required
                  />
                </div>
                <label className="col-span-2 flex items-center gap-2 text-xs">
                  <input
                    className="accent-primary"
                    type="checkbox"
                    name="available"
                    defaultChecked={draft?.available ?? true}
                  />
                  Available in store
                </label>
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setCreating(false);
                    setEditing(null);
                  }}
                >
                  Cancel
                </Button>
                <Button type="submit">Save Product</Button>
              </div>
            </form>
          </section>
        </div>
      )}
      {deleting && (
        <div className="modal-backdrop">
          <section
            className="edit-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-product-title"
          >
            <h2 id="delete-product-title" className="text-lg font-bold">
              Delete this product?
            </h2>
            <p className="my-5 text-sm text-muted-foreground">
              {deleting.name} will be archived from the customer catalogue. Existing shopping lists
              and product history will be preserved.
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setDeleting(null)}>
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={async () => {
                  if (await deleteProduct(deleting.id)) {
                    setDeleting(null);
                    toast.success("Product archived.");
                  }
                }}
              >
                Delete Product
              </Button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
export function CategoryManagement() {
  const { categories, products, saveCategory, deleteCategory, layout } = useNavigator();
  const [editing, setEditing] = useState<Category | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<Category | null>(null);
  return (
    <>
      <Breadcrumb label="Category Management" />
      <div className="title-row">
        <div>
          <h1 className="page-title">Category management</h1>
          <p className="page-subtitle">Keep your store easy to explore.</p>
        </div>
        <Button onClick={() => setCreating(true)}>
          <Plus />
          Add Category
        </Button>
      </div>
      <AdminNav />
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Category</th>
              <th>Products</th>
              <th>Default aisle</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((c) => (
              <tr key={c.id}>
                <td>
                  <div className="flex items-center gap-3">
                    <span className="text-primary">
                      <CategoryIcon name={c.icon} />
                    </span>
                    <span className="font-medium">{c.name}</span>
                  </div>
                </td>
                <td>{products.filter((p) => p.category === c.id).length}</td>
                <td>Aisle {String(c.aisle).padStart(2, "0")}</td>
                <td>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      title="Edit category"
                      aria-label={`Edit ${c.name}`}
                      onClick={() => setEditing(c)}
                    >
                      <Pencil />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      title="Delete category"
                      aria-label={`Delete ${c.name}`}
                      onClick={() => setDeleting(c)}
                    >
                      <Trash2 className="text-destructive" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {(creating || editing) && (
        <div className="modal-backdrop">
          <section
            className="edit-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-category-title"
          >
            <div className="flex items-center justify-between">
              <h2 id="edit-category-title" className="text-lg font-bold">
                {editing ? "Edit category" : "Add a category"}
              </h2>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Close category editor"
                onClick={() => {
                  setEditing(null);
                  setCreating(false);
                }}
              >
                <X />
              </Button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const data = new FormData(e.currentTarget);
                const name = String(data.get("name")).trim();
                if (
                  categories.some(
                    (c) => c.name.toLowerCase() === name.toLowerCase() && c.id !== editing?.id,
                  )
                ) {
                  toast.error("A category with this name already exists");
                  return;
                }
                const saved = await saveCategory({
                  id: editing?.id ?? `category-${crypto.randomUUID()}`,
                  name,
                  icon: String(data.get("icon")),
                  aisle: Number(data.get("aisle")),
                  image: "flour",
                });
                if (!saved) return;
                setEditing(null);
                setCreating(false);
                toast.success("Category saved to Supabase.");
              }}
            >
              <div className="form-grid">
                <div className="col-span-2">
                  <label htmlFor="category-name" className="input-label">
                    Category name
                  </label>
                  <input
                    autoFocus
                    className="search-field"
                    id="category-name"
                    name="name"
                    defaultValue={editing?.name ?? ""}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="category-icon" className="input-label">
                    Icon
                  </label>
                  <select
                    className="search-field"
                    id="category-icon"
                    name="icon"
                    defaultValue={editing?.icon ?? "Wheat"}
                  >
                    {[
                      "Wheat",
                      "Apple",
                      "Milk",
                      "CupSoda",
                      "Cookie",
                      "Sparkles",
                      "SprayCan",
                      "Croissant",
                      "CookingPot",
                      "Snowflake",
                    ].map((k) => (
                      <option key={k} value={k}>
                        {k}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="category-aisle" className="input-label">
                    Default aisle
                  </label>
                  <select
                    className="search-field"
                    id="category-aisle"
                    name="aisle"
                    defaultValue={editing?.aisle ?? 1}
                  >
                    {layout.aisles.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.id} · {a.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  type="button"
                  onClick={() => {
                    setEditing(null);
                    setCreating(false);
                  }}
                >
                  Cancel
                </Button>
                <Button type="submit">Save Category</Button>
              </div>
            </form>
          </section>
        </div>
      )}
      {deleting && (
        <div className="modal-backdrop">
          <section
            className="edit-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-category-title"
          >
            <h2 id="delete-category-title" className="text-lg font-bold">
              Delete {deleting.name}?
            </h2>
            <p className="my-5 text-sm leading-7 text-muted-foreground">
              Categories with products cannot be deleted. Reassign their products first to keep the
              catalog organized.
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setDeleting(null)}>
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={async () => {
                  if (await deleteCategory(deleting.id)) setDeleting(null);
                }}
              >
                Delete Category
              </Button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}

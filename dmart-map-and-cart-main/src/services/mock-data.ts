import type { Product } from "@/data/products";
export function searchProducts(products: Product[], query: string, category = "all") {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return products.filter(
    (p) =>
      (category === "all" || p.category === category) &&
      terms.every((term) => `${p.name} ${p.brand} ${p.category}`.toLowerCase().includes(term)),
  );
}
export interface ListItem {
  productId: string;
  quantity: number;
  completed: boolean;
}
export function addListItem(items: ListItem[], productId: string): ListItem[] {
  return items.some((i) => i.productId === productId)
    ? items
    : [...items, { productId, quantity: 1, completed: false }];
}
export function updateQuantity(items: ListItem[], productId: string, quantity: number): ListItem[] {
  return items.map((i) =>
    i.productId === productId ? { ...i, quantity: Math.max(1, Math.floor(quantity)) } : i,
  );
}

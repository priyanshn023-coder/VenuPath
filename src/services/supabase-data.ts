import type { User } from "@supabase/supabase-js";
import {
  getLocation,
  initialLayout,
  store as initialStore,
  type StoreLayout,
} from "@/data/store-layout";
import { images, type Product } from "@/data/products";
import type { Category } from "@/data/categories";
import type { Json, UserRole } from "@/lib/database.types";
import { publicSupabaseConfig } from "@/lib/public-config";
import { loadSupabaseClient } from "@/lib/supabase-client";
import type { ListItem } from "./mock-data";

export interface CatalogSnapshot {
  products: Product[];
  categories: Category[];
  layout: StoreLayout;
}

export interface AccountSnapshot {
  displayName: string;
  role: UserRole;
}

function throwOnError(error: { message: string } | null, operation: string): void {
  if (error) {
    throw new Error(`${operation}: ${error.message}`);
  }
}

function requireRows<Row>(
  rows: Row[] | null,
  error: { message: string } | null,
  operation: string,
): Row[] {
  throwOnError(error, operation);
  if (!rows) throw new Error(`${operation}: Supabase returned no data.`);
  return rows;
}

export async function fetchCatalogSnapshot(): Promise<CatalogSnapshot> {
  const client = await loadSupabaseClient();
  const [
    storeResult,
    aisleResult,
    shelfResult,
    categoryResult,
    productResult,
    locationResult,
    inventoryResult,
  ] = await Promise.all([
    client.from("stores").select("*").eq("id", initialStore.id).single(),
    client.from("aisles").select("*").eq("store_id", initialStore.id).order("id"),
    client
      .from("shelves")
      .select("*")
      .eq("store_id", initialStore.id)
      .order("aisle_id")
      .order("shelf_number"),
    client.from("categories").select("*").order("name"),
    client.from("products").select("*").order("name"),
    client.from("product_locations").select("*").eq("store_id", initialStore.id),
    client.from("inventory").select("*").eq("store_id", initialStore.id),
  ]);

  throwOnError(storeResult.error, "Loading store");
  const aisleRows = requireRows(aisleResult.data, aisleResult.error, "Loading aisles");
  const shelfRows = requireRows(shelfResult.data, shelfResult.error, "Loading shelves");
  const categoryRows = requireRows(categoryResult.data, categoryResult.error, "Loading categories");
  const productRows = requireRows(productResult.data, productResult.error, "Loading products");
  const locationRows = requireRows(
    locationResult.data,
    locationResult.error,
    "Loading product locations",
  );
  const inventoryRows = requireRows(
    inventoryResult.data,
    inventoryResult.error,
    "Loading inventory",
  );

  const storeRow = storeResult.data;
  if (!storeRow) throw new Error("The configured store was not found.");

  const layout: StoreLayout = {
    store: {
      id: storeRow.id,
      name: storeRow.name,
      address: storeRow.address,
      hours: storeRow.hours,
      entrance: { x: storeRow.entrance_x, y: storeRow.entrance_y },
      exit: { x: storeRow.exit_x, y: storeRow.exit_y },
      width: storeRow.width,
      height: storeRow.height,
    },
    aisles: aisleRows.map((aisle) => ({
      id: aisle.id,
      name: aisle.name,
      x: aisle.x,
      y: aisle.y,
      width: aisle.width,
      height: aisle.height,
    })),
    shelves: shelfRows.map((shelf) => ({
      id: shelf.id,
      aisle: shelf.aisle_id,
      shelf: shelf.shelf_number,
      x: shelf.x,
      y: shelf.y,
      width: shelf.width,
      height: shelf.height,
    })),
    middleWalkway: initialLayout.middleWalkway,
    frontWalkway: initialLayout.frontWalkway,
  };

  if (!layout.aisles.length || !layout.shelves.length) {
    throw new Error(
      "The store layout is incomplete. Apply supabase/schema.sql to seed the aisle and shelf data.",
    );
  }

  const locationsByProduct = new Map(
    locationRows.map((location) => [location.product_id, location.shelf_id]),
  );
  const shelvesById = new Map(layout.shelves.map((shelf) => [shelf.id, shelf]));
  const inventoryByProduct = new Map(inventoryRows.map((item) => [item.product_id, item]));

  const products = productRows.map((row): Product => {
    const shelfId = locationsByProduct.get(row.id);
    const shelf = shelfId ? shelvesById.get(shelfId) : undefined;
    const inventory = inventoryByProduct.get(row.id);
    const image = row.image_path ? getProductImageUrl(row.image_path) : images[row.image_key];

    if (!shelf) {
      throw new Error(`Product "${row.name}" has no valid store shelf assignment.`);
    }
    if (!inventory) {
      throw new Error(`Product "${row.name}" has no inventory record for this store.`);
    }
    if (!image) {
      throw new Error(`Product "${row.name}" refers to unknown image key "${row.image_key}".`);
    }

    return {
      id: row.id,
      name: row.name,
      brand: row.brand,
      category: row.category_id,
      price: inventory.price,
      size: row.size,
      aisle: shelf.aisle,
      shelf: shelf.shelf,
      imageKey: row.image_key,
      imagePath: row.image_path,
      image,
      description: row.description,
      isActive: row.is_active,
      available: inventory.is_available,
      stockQuantity: inventory.stock_quantity,
      coordinates: getLocation(shelf.aisle, shelf.shelf, layout.shelves),
    };
  });

  const categories = categoryRows.map((category): Category => ({
    id: category.id,
    name: category.name,
    icon: category.icon,
    aisle: category.default_aisle,
    image: category.image_key,
  }));

  return { products, categories, layout };
}

export async function fetchAccountSnapshot(user: User): Promise<AccountSnapshot> {
  const client = await loadSupabaseClient();
  const [profileResult, roleResult] = await Promise.all([
    client.from("profiles").select("display_name").eq("id", user.id).maybeSingle(),
    client.from("user_roles").select("role").eq("user_id", user.id).maybeSingle(),
  ]);

  throwOnError(profileResult.error, "Loading your profile");
  throwOnError(roleResult.error, "Checking account permissions");

  const metadataName = user.user_metadata["display_name"];
  const displayName =
    profileResult.data?.display_name ||
    (typeof metadataName === "string" ? metadataName : "") ||
    user.email?.split("@")[0] ||
    "Shopper";

  return {
    displayName,
    role: roleResult.data?.role === "admin" ? "admin" : "customer",
  };
}

export async function updateAccountProfile(userId: string, displayName: string): Promise<void> {
  const client = await loadSupabaseClient();
  const { data, error } = await client
    .from("profiles")
    .update({ display_name: displayName })
    .eq("id", userId)
    .select("id")
    .single();

  throwOnError(error, "Saving your profile");
  if (!data) throw new Error("Saving your profile: no profile was updated.");
}

export async function fetchShoppingList(
  userId: string,
): Promise<{ listId: string; items: ListItem[] }> {
  const client = await loadSupabaseClient();
  const existingResult = await client
    .from("shopping_lists")
    .select("id")
    .eq("user_id", userId)
    .eq("store_id", initialStore.id)
    .maybeSingle();

  throwOnError(existingResult.error, "Loading your shopping list");

  let listId = existingResult.data?.id;
  if (!listId) {
    const createdResult = await client
      .from("shopping_lists")
      .insert({
        user_id: userId,
        store_id: initialStore.id,
        name: "My Shopping List",
      })
      .select("id")
      .single();

    throwOnError(createdResult.error, "Creating your shopping list");
    if (!createdResult.data) throw new Error("The shopping list was not created.");
    listId = createdResult.data.id;
  }

  const itemsResult = await client
    .from("shopping_list_items")
    .select("product_id, quantity, completed")
    .eq("list_id", listId);

  const items = requireRows(itemsResult.data, itemsResult.error, "Loading shopping-list items");

  return {
    listId,
    items: items.map((item) => ({
      productId: item.product_id,
      quantity: item.quantity,
      completed: item.completed,
    })),
  };
}

export async function saveShoppingList(listId: string, items: ListItem[]): Promise<void> {
  const p_items: Json = items.map((item) => ({
    product_id: item.productId,
    quantity: item.quantity,
    completed: item.completed,
  }));
  const client = await loadSupabaseClient();
  const { error } = await client.rpc("save_shopping_list", {
    p_list_id: listId,
    p_items,
  });

  throwOnError(error, "Saving your shopping list");
}

const PRODUCT_IMAGE_BUCKET = "product-images";
const PRODUCT_IMAGE_MAX_BYTES = 5 * 1024 * 1024;
const PRODUCT_IMAGE_EXTENSIONS: Record<string, string> = {
  "image/avif": "avif",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export function getProductImageUrl(path: string): string {
  // Built directly from the public project URL so admin previews never have to load the SDK.
  const baseUrl = (
    import.meta.env["VITE_SUPABASE_URL"]?.trim() || publicSupabaseConfig.url
  ).replace(/\/$/, "");
  return `${baseUrl}/storage/v1/object/public/${PRODUCT_IMAGE_BUCKET}/${path}`;
}

export async function uploadProductImage(file: File, productId: string): Promise<string> {
  const extension = PRODUCT_IMAGE_EXTENSIONS[file.type];
  if (!extension) throw new Error("Choose a JPEG, PNG, WebP, or AVIF image.");
  if (file.size > PRODUCT_IMAGE_MAX_BYTES)
    throw new Error("Product images must be 5 MB or smaller.");

  const path = `${productId}/${crypto.randomUUID()}.${extension}`;
  const client = await loadSupabaseClient();
  const { error } = await client.storage
    .from(PRODUCT_IMAGE_BUCKET)
    .upload(path, file, { contentType: file.type, upsert: false });
  throwOnError(error, "Uploading the product image");
  return path;
}

export async function removeProductImage(path: string): Promise<void> {
  const client = await loadSupabaseClient();
  const { error } = await client.storage.from(PRODUCT_IMAGE_BUCKET).remove([path]);
  throwOnError(error, "Removing the product image");
}

export async function saveProduct(product: Product): Promise<void> {
  const client = await loadSupabaseClient();
  let oldPath: string | null | undefined;
  if (product.imagePath !== undefined) {
    const existingImage = await client
      .from("products")
      .select("image_path")
      .eq("id", product.id)
      .maybeSingle();
    throwOnError(existingImage.error, "Loading the existing product image");
    oldPath = existingImage.data?.image_path;
  }

  const payload: Json = {
    id: product.id,
    name: product.name,
    brand: product.brand,
    category_id: product.category,
    size: product.size,
    description: product.description,
    image_key: product.imageKey,
    is_active: product.isActive,
    store_id: initialStore.id,
    price: product.price,
    is_available: product.available,
    stock_quantity: product.stockQuantity,
    aisle: product.aisle,
    shelf: product.shelf,
  };
  const { error } = await client.rpc("admin_save_product", {
    p_payload: payload,
  });

  throwOnError(error, "Saving the product");

  if (product.imagePath !== undefined) {
    const { error: imagePathError } = await client.rpc("admin_set_product_image", {
      p_product_id: product.id,
      p_image_path: product.imagePath,
    });
    throwOnError(imagePathError, "Saving the product image path");

    if (oldPath && oldPath !== product.imagePath) {
      await removeProductImage(oldPath);
    }
  }
}

export async function archiveProduct(productId: string): Promise<void> {
  const client = await loadSupabaseClient();
  const { error } = await client.rpc("admin_archive_product", {
    p_product_id: productId,
  });

  throwOnError(error, "Archiving the product");
}

export async function saveCategory(category: Category): Promise<void> {
  const client = await loadSupabaseClient();
  const { error } = await client.from("categories").upsert({
    id: category.id,
    name: category.name,
    icon: category.icon,
    default_aisle: category.aisle,
    image_key: category.image,
  });

  throwOnError(error, "Saving the category");
}

export async function deleteCategory(categoryId: string): Promise<void> {
  const client = await loadSupabaseClient();
  const { data, error } = await client
    .from("categories")
    .delete()
    .eq("id", categoryId)
    .select("id")
    .maybeSingle();

  throwOnError(error, "Deleting the category");
  if (!data) {
    throw new Error("Deleting the category: it may be in use or you may not have permission.");
  }
}

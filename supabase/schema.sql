-- DMart Navigator initial Supabase schema.
-- Safe to re-run: seed inserts do not overwrite existing rows. No user data is deleted.
-- Execute this file from the Supabase SQL Editor as a trusted project administrator.

BEGIN;

DO $$
BEGIN
  CREATE TYPE public.user_role AS ENUM ('customer', 'admin');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END;
$$;

CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  display_name text NOT NULL CHECK (char_length(display_name) BETWEEN 1 AND 120),
  created_at timestamptz NOT NULL DEFAULT pg_catalog.now(),
  updated_at timestamptz NOT NULL DEFAULT pg_catalog.now()
);

CREATE TABLE IF NOT EXISTS public.user_roles (
  user_id uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  role public.user_role NOT NULL DEFAULT 'customer',
  created_at timestamptz NOT NULL DEFAULT pg_catalog.now()
);

CREATE TABLE IF NOT EXISTS public.stores (
  id text PRIMARY KEY,
  name text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 1 AND 160),
  address text NOT NULL DEFAULT '',
  hours text NOT NULL DEFAULT '',
  width integer NOT NULL CHECK (width > 0),
  height integer NOT NULL CHECK (height > 0),
  entrance_x integer NOT NULL CHECK (entrance_x >= 0),
  entrance_y integer NOT NULL CHECK (entrance_y >= 0),
  exit_x integer NOT NULL CHECK (exit_x >= 0),
  exit_y integer NOT NULL CHECK (exit_y >= 0),
  created_at timestamptz NOT NULL DEFAULT pg_catalog.now(),
  updated_at timestamptz NOT NULL DEFAULT pg_catalog.now(),
  CHECK (entrance_x <= width AND entrance_y <= height),
  CHECK (exit_x <= width AND exit_y <= height)
);

CREATE TABLE IF NOT EXISTS public.categories (
  id text PRIMARY KEY CHECK (char_length(btrim(id)) BETWEEN 1 AND 80),
  name text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 1 AND 120),
  icon text NOT NULL CHECK (char_length(icon) BETWEEN 1 AND 80),
  default_aisle smallint NOT NULL CHECK (default_aisle BETWEEN 1 AND 12),
  image_key text NOT NULL CHECK (
    image_key IN (
      'milk', 'flour', 'noodles', 'oil', 'biscuits',
      'produce', 'juice', 'toothpaste', 'detergent', 'bread'
    )
  ),
  created_at timestamptz NOT NULL DEFAULT pg_catalog.now(),
  updated_at timestamptz NOT NULL DEFAULT pg_catalog.now()
);

CREATE TABLE IF NOT EXISTS public.products (
  id text PRIMARY KEY CHECK (char_length(btrim(id)) BETWEEN 1 AND 128),
  name text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 1 AND 200),
  brand text NOT NULL CHECK (char_length(btrim(brand)) BETWEEN 1 AND 120),
  category_id text NOT NULL REFERENCES public.categories (id) ON DELETE RESTRICT,
  size text NOT NULL CHECK (char_length(btrim(size)) BETWEEN 1 AND 80),
  description text NOT NULL DEFAULT '',
  image_key text NOT NULL CHECK (
    image_key IN (
      'milk', 'flour', 'noodles', 'oil', 'biscuits',
      'produce', 'juice', 'toothpaste', 'detergent', 'bread'
    )
  ),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT pg_catalog.now(),
  updated_at timestamptz NOT NULL DEFAULT pg_catalog.now()
);

CREATE TABLE IF NOT EXISTS public.aisles (
  store_id text NOT NULL REFERENCES public.stores (id) ON DELETE RESTRICT,
  id smallint NOT NULL CHECK (id BETWEEN 1 AND 12),
  name text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 1 AND 120),
  x integer NOT NULL CHECK (x >= 0),
  y integer NOT NULL CHECK (y >= 0),
  width integer NOT NULL CHECK (width > 0),
  height integer NOT NULL CHECK (height > 0),
  created_at timestamptz NOT NULL DEFAULT pg_catalog.now(),
  updated_at timestamptz NOT NULL DEFAULT pg_catalog.now(),
  PRIMARY KEY (store_id, id)
);

CREATE TABLE IF NOT EXISTS public.shelves (
  store_id text NOT NULL,
  id text NOT NULL,
  aisle_id smallint NOT NULL,
  shelf_number smallint NOT NULL CHECK (shelf_number BETWEEN 1 AND 99),
  x integer NOT NULL CHECK (x >= 0),
  y integer NOT NULL CHECK (y >= 0),
  width integer NOT NULL CHECK (width > 0),
  height integer NOT NULL CHECK (height > 0),
  created_at timestamptz NOT NULL DEFAULT pg_catalog.now(),
  updated_at timestamptz NOT NULL DEFAULT pg_catalog.now(),
  PRIMARY KEY (store_id, id),
  UNIQUE (store_id, aisle_id, shelf_number),
  CHECK (id = aisle_id::text || '-' || shelf_number::text),
  FOREIGN KEY (store_id, aisle_id)
    REFERENCES public.aisles (store_id, id) ON DELETE RESTRICT,
  FOREIGN KEY (store_id)
    REFERENCES public.stores (id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS public.inventory (
  store_id text NOT NULL REFERENCES public.stores (id) ON DELETE RESTRICT,
  product_id text NOT NULL REFERENCES public.products (id) ON DELETE RESTRICT,
  price numeric(12, 2) NOT NULL CHECK (price >= 0),
  is_available boolean NOT NULL DEFAULT true,
  stock_quantity integer CHECK (stock_quantity IS NULL OR stock_quantity >= 0),
  created_at timestamptz NOT NULL DEFAULT pg_catalog.now(),
  updated_at timestamptz NOT NULL DEFAULT pg_catalog.now(),
  PRIMARY KEY (store_id, product_id)
);

CREATE TABLE IF NOT EXISTS public.product_locations (
  store_id text NOT NULL,
  product_id text NOT NULL,
  shelf_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT pg_catalog.now(),
  updated_at timestamptz NOT NULL DEFAULT pg_catalog.now(),
  PRIMARY KEY (store_id, product_id),
  FOREIGN KEY (store_id, product_id)
    REFERENCES public.inventory (store_id, product_id) ON DELETE RESTRICT,
  FOREIGN KEY (store_id, shelf_id)
    REFERENCES public.shelves (store_id, id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS public.shopping_lists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  store_id text NOT NULL REFERENCES public.stores (id) ON DELETE RESTRICT,
  name text NOT NULL DEFAULT 'My Shopping List'
    CHECK (char_length(btrim(name)) BETWEEN 1 AND 120),
  created_at timestamptz NOT NULL DEFAULT pg_catalog.now(),
  updated_at timestamptz NOT NULL DEFAULT pg_catalog.now(),
  UNIQUE (user_id, store_id)
);

CREATE TABLE IF NOT EXISTS public.shopping_list_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  list_id uuid NOT NULL REFERENCES public.shopping_lists (id) ON DELETE CASCADE,
  product_id text NOT NULL REFERENCES public.products (id) ON DELETE RESTRICT,
  quantity integer NOT NULL DEFAULT 1 CHECK (quantity >= 1),
  completed boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT pg_catalog.now(),
  updated_at timestamptz NOT NULL DEFAULT pg_catalog.now(),
  UNIQUE (list_id, product_id)
);

CREATE TABLE IF NOT EXISTS public.inventory_movements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id text NOT NULL,
  product_id text NOT NULL,
  quantity_delta integer NOT NULL CHECK (quantity_delta <> 0),
  reason text,
  created_by uuid REFERENCES auth.users (id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT pg_catalog.now(),
  FOREIGN KEY (store_id, product_id)
    REFERENCES public.inventory (store_id, product_id) ON DELETE RESTRICT
);

CREATE INDEX IF NOT EXISTS products_category_id_idx
  ON public.products (category_id);
CREATE INDEX IF NOT EXISTS products_active_name_idx
  ON public.products (is_active, name);
CREATE INDEX IF NOT EXISTS product_locations_shelf_idx
  ON public.product_locations (store_id, shelf_id);
CREATE INDEX IF NOT EXISTS inventory_product_idx
  ON public.inventory (product_id, store_id);
CREATE INDEX IF NOT EXISTS shopping_list_items_product_idx
  ON public.shopping_list_items (product_id);
CREATE INDEX IF NOT EXISTS inventory_movements_product_created_idx
  ON public.inventory_movements (store_id, product_id, created_at DESC);

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at := pg_catalog.now();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles AS assigned_role
    WHERE assigned_role.user_id = (SELECT auth.uid())
      AND assigned_role.role = 'admin'::public.user_role
  );
$$;

CREATE OR REPLACE FUNCTION public.provision_auth_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  requested_name text;
BEGIN
  requested_name := nullif(
    pg_catalog.btrim(NEW.raw_user_meta_data ->> 'display_name'),
    ''
  );
  IF requested_name IS NULL THEN
    requested_name := nullif(pg_catalog.split_part(COALESCE(NEW.email, ''), '@', 1), '');
  END IF;

  INSERT INTO public.profiles (id, display_name)
  VALUES (NEW.id, pg_catalog.left(COALESCE(requested_name, 'Shopper'), 120))
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'customer'::public.user_role)
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS dmart_navigator_auth_user_created ON auth.users;
CREATE TRIGGER dmart_navigator_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.provision_auth_user();

INSERT INTO public.profiles (id, display_name)
SELECT
  users.id,
  pg_catalog.left(
    COALESCE(
      nullif(pg_catalog.btrim(users.raw_user_meta_data ->> 'display_name'), ''),
      nullif(pg_catalog.split_part(COALESCE(users.email, ''), '@', 1), ''),
      'Shopper'
    ),
    120
  )
FROM auth.users AS users
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.user_roles (user_id, role)
SELECT users.id, 'customer'::public.user_role
FROM auth.users AS users
ON CONFLICT (user_id) DO NOTHING;

CREATE OR REPLACE FUNCTION public.record_inventory_movement()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  delta integer;
BEGIN
  delta := COALESCE(NEW.stock_quantity, 0) - COALESCE(OLD.stock_quantity, 0);
  IF delta <> 0 THEN
    INSERT INTO public.inventory_movements (
      store_id, product_id, quantity_delta, reason, created_by
    )
    VALUES (
      NEW.store_id,
      NEW.product_id,
      delta,
      'inventory_adjustment',
      (SELECT auth.uid())
    );
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.save_shopping_list(
  p_list_id uuid,
  p_items jsonb
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  owner_id uuid;
  list_store_id text;
  item jsonb;
  item_product_id text;
  item_quantity_text text;
BEGIN
  SELECT lists.user_id, lists.store_id
  INTO owner_id, list_store_id
  FROM public.shopping_lists AS lists
  WHERE lists.id = p_list_id;

  IF NOT FOUND OR owner_id IS DISTINCT FROM (SELECT auth.uid()) THEN
    RAISE EXCEPTION 'Shopping list not found or not owned by the current user.'
      USING ERRCODE = '42501';
  END IF;

  IF jsonb_typeof(p_items) IS DISTINCT FROM 'array' THEN
    RAISE EXCEPTION 'Shopping-list items must be a JSON array.'
      USING ERRCODE = '22023';
  END IF;
  IF jsonb_array_length(p_items) > 500 THEN
    RAISE EXCEPTION 'A shopping list cannot contain more than 500 products.'
      USING ERRCODE = '22023';
  END IF;
  IF EXISTS (
    SELECT 1
    FROM jsonb_array_elements(p_items) AS entry(value)
    WHERE jsonb_typeof(entry.value) IS DISTINCT FROM 'object'
       OR jsonb_typeof(entry.value -> 'product_id') IS DISTINCT FROM 'string'
       OR nullif(pg_catalog.btrim(entry.value ->> 'product_id'), '') IS NULL
       OR jsonb_typeof(entry.value -> 'quantity') IS DISTINCT FROM 'number'
       OR COALESCE(entry.value ->> 'quantity', '') !~ '^[1-9][0-9]{0,9}$'
       OR jsonb_typeof(entry.value -> 'completed') IS DISTINCT FROM 'boolean'
  ) THEN
    RAISE EXCEPTION 'Shopping-list items contain invalid product, quantity, or completion data.'
      USING ERRCODE = '22023';
  END IF;
  IF EXISTS (
    SELECT 1
    FROM jsonb_array_elements(p_items) AS entry(value)
    GROUP BY entry.value ->> 'product_id'
    HAVING pg_catalog.count(*) > 1
  ) THEN
    RAISE EXCEPTION 'A product may appear only once in a shopping list.'
      USING ERRCODE = '22023';
  END IF;

  FOR item IN SELECT entry.value FROM jsonb_array_elements(p_items) AS entry(value)
  LOOP
    item_product_id := item ->> 'product_id';
    item_quantity_text := item ->> 'quantity';
    IF item_quantity_text::numeric > 2147483647 THEN
      RAISE EXCEPTION 'Shopping-list quantity exceeds the supported range.'
        USING ERRCODE = '22023';
    END IF;
    IF NOT EXISTS (
      SELECT 1
      FROM public.inventory AS stock
      WHERE stock.store_id = list_store_id
        AND stock.product_id = item_product_id
    ) THEN
      RAISE EXCEPTION 'Product % is not in this store catalogue.', item_product_id
        USING ERRCODE = '22023';
    END IF;
  END LOOP;

  DELETE FROM public.shopping_list_items
  WHERE list_id = p_list_id;

  INSERT INTO public.shopping_list_items (list_id, product_id, quantity, completed)
  SELECT
    p_list_id,
    item.product_id,
    item.quantity,
    item.completed
  FROM jsonb_to_recordset(p_items) AS item(
    product_id text,
    quantity integer,
    completed boolean
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_save_product(p_payload jsonb)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  product_row record;
  shelf_row_id text;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Administrator access is required.'
      USING ERRCODE = '42501';
  END IF;
  IF jsonb_typeof(p_payload) IS DISTINCT FROM 'object' THEN
    RAISE EXCEPTION 'Product data must be a JSON object.'
      USING ERRCODE = '22023';
  END IF;

  SELECT *
  INTO product_row
  FROM jsonb_to_record(p_payload) AS payload(
    id text,
    name text,
    brand text,
    category_id text,
    size text,
    description text,
    image_key text,
    is_active boolean,
    store_id text,
    price numeric,
    is_available boolean,
    stock_quantity integer,
    aisle smallint,
    shelf smallint
  );

  IF nullif(pg_catalog.btrim(product_row.id), '') IS NULL
     OR nullif(pg_catalog.btrim(product_row.name), '') IS NULL
     OR nullif(pg_catalog.btrim(product_row.brand), '') IS NULL
     OR nullif(pg_catalog.btrim(product_row.category_id), '') IS NULL
     OR nullif(pg_catalog.btrim(product_row.size), '') IS NULL
     OR product_row.image_key IS NULL
     OR product_row.is_active IS NULL
     OR product_row.store_id IS NULL
     OR product_row.price IS NULL
     OR product_row.price < 0
     OR product_row.is_available IS NULL
     OR product_row.aisle IS NULL
     OR product_row.shelf IS NULL
     OR (product_row.stock_quantity IS NOT NULL AND product_row.stock_quantity < 0)
  THEN
    RAISE EXCEPTION 'Product data is missing required fields or contains invalid values.'
      USING ERRCODE = '22023';
  END IF;

  SELECT shelves.id
  INTO shelf_row_id
  FROM public.shelves AS shelves
  WHERE shelves.store_id = product_row.store_id
    AND shelves.aisle_id = product_row.aisle
    AND shelves.shelf_number = product_row.shelf;

  IF shelf_row_id IS NULL THEN
    RAISE EXCEPTION 'The selected aisle and shelf do not exist in this store.'
      USING ERRCODE = '22023';
  END IF;

  INSERT INTO public.products (
    id, name, brand, category_id, size, description, image_key, is_active
  )
  VALUES (
    pg_catalog.btrim(product_row.id),
    pg_catalog.btrim(product_row.name),
    pg_catalog.btrim(product_row.brand),
    product_row.category_id,
    pg_catalog.btrim(product_row.size),
    COALESCE(product_row.description, ''),
    product_row.image_key,
    product_row.is_active
  )
  ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    brand = EXCLUDED.brand,
    category_id = EXCLUDED.category_id,
    size = EXCLUDED.size,
    description = EXCLUDED.description,
    image_key = EXCLUDED.image_key,
    is_active = EXCLUDED.is_active;

  INSERT INTO public.inventory (
    store_id, product_id, price, is_available, stock_quantity
  )
  VALUES (
    product_row.store_id,
    pg_catalog.btrim(product_row.id),
    product_row.price,
    product_row.is_available,
    product_row.stock_quantity
  )
  ON CONFLICT (store_id, product_id) DO UPDATE SET
    price = EXCLUDED.price,
    is_available = EXCLUDED.is_available,
    stock_quantity = EXCLUDED.stock_quantity;

  INSERT INTO public.product_locations (store_id, product_id, shelf_id)
  VALUES (
    product_row.store_id,
    pg_catalog.btrim(product_row.id),
    shelf_row_id
  )
  ON CONFLICT (store_id, product_id) DO UPDATE SET
    shelf_id = EXCLUDED.shelf_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_archive_product(p_product_id text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Administrator access is required.'
      USING ERRCODE = '42501';
  END IF;

  UPDATE public.products
  SET is_active = false
  WHERE id = p_product_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Product % does not exist.', p_product_id
      USING ERRCODE = 'P0002';
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.set_updated_at() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.provision_auth_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.record_inventory_movement() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.save_shopping_list(uuid, jsonb) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.admin_save_product(jsonb) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.admin_archive_product(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;
GRANT EXECUTE ON FUNCTION public.save_shopping_list(uuid, jsonb) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_save_product(jsonb) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_archive_product(text) TO authenticated;

DROP TRIGGER IF EXISTS profiles_set_updated_at ON public.profiles;
CREATE TRIGGER profiles_set_updated_at
BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS stores_set_updated_at ON public.stores;
CREATE TRIGGER stores_set_updated_at
BEFORE UPDATE ON public.stores
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS categories_set_updated_at ON public.categories;
CREATE TRIGGER categories_set_updated_at
BEFORE UPDATE ON public.categories
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS products_set_updated_at ON public.products;
CREATE TRIGGER products_set_updated_at
BEFORE UPDATE ON public.products
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS aisles_set_updated_at ON public.aisles;
CREATE TRIGGER aisles_set_updated_at
BEFORE UPDATE ON public.aisles
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS shelves_set_updated_at ON public.shelves;
CREATE TRIGGER shelves_set_updated_at
BEFORE UPDATE ON public.shelves
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS product_locations_set_updated_at ON public.product_locations;
CREATE TRIGGER product_locations_set_updated_at
BEFORE UPDATE ON public.product_locations
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS inventory_set_updated_at ON public.inventory;
CREATE TRIGGER inventory_set_updated_at
BEFORE UPDATE ON public.inventory
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS shopping_lists_set_updated_at ON public.shopping_lists;
CREATE TRIGGER shopping_lists_set_updated_at
BEFORE UPDATE ON public.shopping_lists
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS shopping_list_items_set_updated_at ON public.shopping_list_items;
CREATE TRIGGER shopping_list_items_set_updated_at
BEFORE UPDATE ON public.shopping_list_items
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS inventory_movements_after_stock_update ON public.inventory;
CREATE TRIGGER inventory_movements_after_stock_update
AFTER UPDATE OF stock_quantity ON public.inventory
FOR EACH ROW
WHEN (OLD.stock_quantity IS DISTINCT FROM NEW.stock_quantity)
EXECUTE FUNCTION public.record_inventory_movement();

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.aisles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shelves ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shopping_lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shopping_list_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_movements ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS dmart_profiles_read_self_or_admin ON public.profiles;
CREATE POLICY dmart_profiles_read_self_or_admin
ON public.profiles FOR SELECT TO authenticated
USING (id = (SELECT auth.uid()) OR public.is_admin());

DROP POLICY IF EXISTS dmart_profiles_update_self ON public.profiles;
CREATE POLICY dmart_profiles_update_self
ON public.profiles FOR UPDATE TO authenticated
USING (id = (SELECT auth.uid()))
WITH CHECK (id = (SELECT auth.uid()));

DROP POLICY IF EXISTS dmart_user_roles_read_self_or_admin ON public.user_roles;
CREATE POLICY dmart_user_roles_read_self_or_admin
ON public.user_roles FOR SELECT TO authenticated
USING (user_id = (SELECT auth.uid()) OR public.is_admin());

DROP POLICY IF EXISTS dmart_stores_public_read ON public.stores;
CREATE POLICY dmart_stores_public_read
ON public.stores FOR SELECT TO anon, authenticated
USING (true);
DROP POLICY IF EXISTS dmart_stores_admin_manage ON public.stores;
CREATE POLICY dmart_stores_admin_manage
ON public.stores FOR ALL TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS dmart_categories_public_read ON public.categories;
CREATE POLICY dmart_categories_public_read
ON public.categories FOR SELECT TO anon, authenticated
USING (true);
DROP POLICY IF EXISTS dmart_categories_admin_manage ON public.categories;
CREATE POLICY dmart_categories_admin_manage
ON public.categories FOR ALL TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS dmart_products_public_read ON public.products;
CREATE POLICY dmart_products_public_read
ON public.products FOR SELECT TO anon, authenticated
USING (true);
DROP POLICY IF EXISTS dmart_products_admin_manage ON public.products;
CREATE POLICY dmart_products_admin_manage
ON public.products FOR ALL TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS dmart_aisles_public_read ON public.aisles;
CREATE POLICY dmart_aisles_public_read
ON public.aisles FOR SELECT TO anon, authenticated
USING (true);
DROP POLICY IF EXISTS dmart_aisles_admin_manage ON public.aisles;
CREATE POLICY dmart_aisles_admin_manage
ON public.aisles FOR ALL TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS dmart_shelves_public_read ON public.shelves;
CREATE POLICY dmart_shelves_public_read
ON public.shelves FOR SELECT TO anon, authenticated
USING (true);
DROP POLICY IF EXISTS dmart_shelves_admin_manage ON public.shelves;
CREATE POLICY dmart_shelves_admin_manage
ON public.shelves FOR ALL TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS dmart_inventory_public_read ON public.inventory;
CREATE POLICY dmart_inventory_public_read
ON public.inventory FOR SELECT TO anon, authenticated
USING (true);
DROP POLICY IF EXISTS dmart_inventory_admin_manage ON public.inventory;
CREATE POLICY dmart_inventory_admin_manage
ON public.inventory FOR ALL TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS dmart_product_locations_public_read ON public.product_locations;
CREATE POLICY dmart_product_locations_public_read
ON public.product_locations FOR SELECT TO anon, authenticated
USING (true);
DROP POLICY IF EXISTS dmart_product_locations_admin_manage ON public.product_locations;
CREATE POLICY dmart_product_locations_admin_manage
ON public.product_locations FOR ALL TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS dmart_shopping_lists_owner_manage ON public.shopping_lists;
CREATE POLICY dmart_shopping_lists_owner_manage
ON public.shopping_lists FOR ALL TO authenticated
USING (user_id = (SELECT auth.uid()))
WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS dmart_shopping_items_owner_manage ON public.shopping_list_items;
CREATE POLICY dmart_shopping_items_owner_manage
ON public.shopping_list_items FOR ALL TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.shopping_lists AS lists
    JOIN public.inventory AS stock
      ON stock.store_id = lists.store_id
     AND stock.product_id = shopping_list_items.product_id
    WHERE lists.id = shopping_list_items.list_id
      AND lists.user_id = (SELECT auth.uid())
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.shopping_lists AS lists
    JOIN public.inventory AS stock
      ON stock.store_id = lists.store_id
     AND stock.product_id = shopping_list_items.product_id
    WHERE lists.id = shopping_list_items.list_id
      AND lists.user_id = (SELECT auth.uid())
  )
);

DROP POLICY IF EXISTS dmart_inventory_movements_admin_read ON public.inventory_movements;
CREATE POLICY dmart_inventory_movements_admin_read
ON public.inventory_movements FOR SELECT TO authenticated
USING (public.is_admin());

GRANT USAGE ON SCHEMA public TO anon, authenticated;
REVOKE ALL PRIVILEGES ON TABLE
  public.profiles,
  public.user_roles,
  public.stores,
  public.categories,
  public.products,
  public.aisles,
  public.shelves,
  public.inventory,
  public.product_locations,
  public.shopping_lists,
  public.shopping_list_items,
  public.inventory_movements
FROM PUBLIC, anon, authenticated;

GRANT SELECT ON TABLE
  public.stores,
  public.categories,
  public.products,
  public.aisles,
  public.shelves,
  public.inventory,
  public.product_locations
TO anon, authenticated;

GRANT SELECT ON TABLE public.profiles TO authenticated;
GRANT UPDATE (display_name) ON TABLE public.profiles TO authenticated;
GRANT SELECT ON TABLE public.user_roles TO authenticated;
GRANT INSERT, UPDATE, DELETE ON TABLE
  public.stores,
  public.categories,
  public.products,
  public.aisles,
  public.shelves,
  public.inventory,
  public.product_locations
TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  public.shopping_lists,
  public.shopping_list_items
TO authenticated;
GRANT SELECT ON TABLE public.inventory_movements TO authenticated;

INSERT INTO public.stores (
  id, name, address, hours, width, height,
  entrance_x, entrance_y, exit_x, exit_y
)
VALUES (
  'demo-store',
  'DMart Demo Store',
  'Vijay Nagar, Indore',
  '9:00 AM – 10:00 PM',
  800, 610, 95, 555, 700, 555
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.categories (id, name, icon, default_aisle, image_key)
VALUES
  ('grocery', 'Grocery', 'Wheat', 5, 'flour'),
  ('produce', 'Fruits & Vegetables', 'Apple', 1, 'produce'),
  ('dairy', 'Dairy Products', 'Milk', 3, 'milk'),
  ('beverages', 'Beverages', 'CupSoda', 4, 'juice'),
  ('snacks', 'Snacks', 'Cookie', 2, 'biscuits'),
  ('personal', 'Personal Care', 'Sparkles', 8, 'toothpaste'),
  ('home', 'Home Care', 'SprayCan', 9, 'detergent'),
  ('bakery', 'Bakery', 'Croissant', 6, 'bread'),
  ('household', 'Household Items', 'CookingPot', 10, 'detergent'),
  ('frozen', 'Frozen Foods', 'Snowflake', 7, 'produce')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.aisles (store_id, id, name, x, y, width, height)
VALUES
  ('demo-store', 1, 'Fresh Produce', 60, 100, 68, 140),
  ('demo-store', 2, 'Snacks & Noodles', 178, 100, 68, 140),
  ('demo-store', 3, 'Dairy & Refrigerated', 296, 100, 68, 140),
  ('demo-store', 4, 'Beverages', 414, 100, 68, 140),
  ('demo-store', 5, 'Grocery & Staples', 532, 100, 68, 140),
  ('demo-store', 6, 'Bakery', 650, 100, 68, 140),
  ('demo-store', 7, 'Frozen Foods', 60, 310, 68, 140),
  ('demo-store', 8, 'Personal Care', 178, 310, 68, 140),
  ('demo-store', 9, 'Home Care', 296, 310, 68, 140),
  ('demo-store', 10, 'Household', 414, 310, 68, 140),
  ('demo-store', 11, 'Rice & Pulses', 532, 310, 68, 140),
  ('demo-store', 12, 'Spices & Condiments', 650, 310, 68, 140)
ON CONFLICT (store_id, id) DO NOTHING;

INSERT INTO public.shelves (
  store_id, id, aisle_id, shelf_number, x, y, width, height
)
SELECT
  aisles.store_id,
  aisles.id::text || '-' || shelf_numbers.shelf_number::text,
  aisles.id,
  shelf_numbers.shelf_number,
  aisles.x,
  aisles.y + (shelf_numbers.shelf_number - 1) * 35,
  68,
  35
FROM public.aisles AS aisles
CROSS JOIN generate_series(1, 4) AS shelf_numbers(shelf_number)
WHERE aisles.store_id = 'demo-store'
  AND aisles.id BETWEEN 1 AND 12
ON CONFLICT (store_id, id) DO NOTHING;

CREATE TEMP TABLE _dmart_product_seed (
  product_id text PRIMARY KEY,
  name text NOT NULL,
  brand text NOT NULL,
  category_id text NOT NULL,
  size text NOT NULL,
  aisle_id smallint NOT NULL,
  shelf_number smallint NOT NULL,
  image_key text NOT NULL,
  price numeric(12, 2) NOT NULL,
  is_available boolean NOT NULL
) ON COMMIT DROP;

INSERT INTO _dmart_product_seed (
  product_id, name, brand, category_id, size, aisle_id, shelf_number,
  image_key, price, is_available
)
VALUES
  ('p1', 'Amul Taaza Milk', 'Amul', 'dairy', '500 ml', 3, 2, 'milk', 28, true),
  ('p2', 'Aashirvaad Shudh Chakki Atta', 'Aashirvaad', 'grocery', '5 kg', 5, 1, 'flour', 245, true),
  ('p3', 'Maggi 2-Minute Noodles', 'Maggi', 'snacks', '70 g', 2, 3, 'noodles', 14, true),
  ('p4', 'Fortune Sunlite Oil', 'Fortune', 'grocery', '1 L', 5, 3, 'oil', 145, true),
  ('p5', 'Parle-G Original Biscuits', 'Parle', 'snacks', '100 g', 2, 2, 'biscuits', 10, true),
  ('p6', 'Tata Salt', 'Tata', 'grocery', '1 kg', 5, 2, 'flour', 28, true),
  ('p7', 'Colgate Strong Teeth', 'Colgate', 'personal', '200 g', 8, 1, 'toothpaste', 115, true),
  ('p8', 'Surf Excel Easy Wash', 'Surf Excel', 'home', '1 kg', 9, 2, 'detergent', 135, true),
  ('p9', 'Fresh Red Apples', 'Fresh', 'produce', '1 kg', 1, 1, 'produce', 150, true),
  ('p10', 'Britannia Daily Bread', 'Britannia', 'bakery', '400 g', 6, 1, 'bread', 45, true),
  ('p11', 'Amul Butter', 'Amul', 'dairy', '100 g', 3, 1, 'milk', 60, true),
  ('p12', 'Amul Masti Dahi', 'Amul', 'dairy', '400 g', 3, 3, 'milk', 35, true),
  ('p13', 'Mother Dairy Paneer', 'Mother Dairy', 'dairy', '200 g', 3, 4, 'milk', 95, true),
  ('p14', 'Amul Cheese Slices', 'Amul', 'dairy', '200 g', 3, 2, 'milk', 140, true),
  ('p15', 'Nestle A+ Milk', 'Nestle', 'dairy', '1 L', 3, 1, 'milk', 78, true),
  ('p16', 'Real Mixed Fruit Juice', 'Dabur', 'beverages', '1 L', 4, 1, 'juice', 110, true),
  ('p17', 'Tropicana Orange Juice', 'Tropicana', 'beverages', '1 L', 4, 2, 'juice', 120, true),
  ('p18', 'Coca-Cola', 'Coca-Cola', 'beverages', '750 ml', 4, 3, 'juice', 40, true),
  ('p19', 'Bisleri Mineral Water', 'Bisleri', 'beverages', '1 L', 4, 4, 'juice', 20, true),
  ('p20', 'Red Label Tea', 'Brooke Bond', 'beverages', '250 g', 4, 1, 'juice', 155, true),
  ('p21', 'Nescafe Classic Coffee', 'Nescafe', 'beverages', '50 g', 4, 2, 'juice', 170, true),
  ('p22', 'Lays Classic Salted', 'Lays', 'snacks', '50 g', 2, 1, 'biscuits', 20, true),
  ('p23', 'Kurkure Masala Munch', 'Kurkure', 'snacks', '80 g', 2, 2, 'noodles', 20, true),
  ('p24', 'Britannia Good Day', 'Britannia', 'snacks', '200 g', 2, 4, 'biscuits', 35, true),
  ('p25', 'Sunfeast Dark Fantasy', 'Sunfeast', 'snacks', '75 g', 2, 3, 'biscuits', 40, true),
  ('p26', 'Haldirams Aloo Bhujia', 'Haldirams', 'snacks', '200 g', 2, 4, 'noodles', 55, true),
  ('p27', 'Fresh Bananas', 'Fresh', 'produce', '6 pcs', 1, 2, 'produce', 50, true),
  ('p28', 'Fresh Tomatoes', 'Fresh', 'produce', '1 kg', 1, 3, 'produce', 35, true),
  ('p29', 'Fresh Potatoes', 'Fresh', 'produce', '1 kg', 1, 4, 'produce', 30, true),
  ('p30', 'Fresh Onions', 'Fresh', 'produce', '1 kg', 1, 2, 'produce', 40, true),
  ('p31', 'Fresh Carrots', 'Fresh', 'produce', '500 g', 1, 3, 'produce', 65, true),
  ('p32', 'India Gate Basmati Rice', 'India Gate', 'grocery', '1 kg', 11, 1, 'flour', 185, true),
  ('p33', 'Tata Sampann Toor Dal', 'Tata', 'grocery', '1 kg', 11, 2, 'flour', 165, true),
  ('p34', 'Organic Tattva Moong Dal', 'Organic Tattva', 'grocery', '1 kg', 11, 3, 'flour', 145, true),
  ('p35', 'Madhur Sugar', 'Madhur', 'grocery', '1 kg', 5, 4, 'flour', 55, true),
  ('p36', 'Saffola Gold Oil', 'Saffola', 'grocery', '1 L', 5, 3, 'oil', 175, true),
  ('p37', 'Everest Turmeric Powder', 'Everest', 'grocery', '100 g', 12, 1, 'flour', 38, true),
  ('p38', 'MDH Garam Masala', 'MDH', 'grocery', '100 g', 12, 2, 'flour', 80, true),
  ('p39', 'Kissan Tomato Ketchup', 'Kissan', 'grocery', '500 g', 12, 3, 'juice', 110, true),
  ('p40', 'Dove Beauty Bar', 'Dove', 'personal', '100 g', 8, 2, 'toothpaste', 60, true),
  ('p41', 'Dettol Original Soap', 'Dettol', 'personal', '125 g', 8, 3, 'toothpaste', 38, true),
  ('p42', 'Head & Shoulders Shampoo', 'Head & Shoulders', 'personal', '180 ml', 8, 4, 'toothpaste', 195, true),
  ('p43', 'Ponds Face Wash', 'Ponds', 'personal', '100 g', 8, 1, 'toothpaste', 120, true),
  ('p44', 'Pepsodent Germi Check', 'Pepsodent', 'personal', '150 g', 8, 2, 'toothpaste', 90, true),
  ('p45', 'Vim Dishwash Liquid', 'Vim', 'home', '500 ml', 9, 1, 'detergent', 105, true),
  ('p46', 'Harpic Toilet Cleaner', 'Harpic', 'home', '500 ml', 9, 3, 'detergent', 110, true),
  ('p47', 'Lizol Floor Cleaner', 'Lizol', 'home', '500 ml', 9, 4, 'detergent', 125, true),
  ('p48', 'Ariel Matic Detergent', 'Ariel', 'home', '1 kg', 9, 2, 'detergent', 240, true),
  ('p49', 'Britannia Brown Bread', 'Britannia', 'bakery', '400 g', 6, 2, 'bread', 50, true),
  ('p50', 'Modern Sweet Buns', 'Modern', 'bakery', '4 pcs', 6, 3, 'bread', 35, true),
  ('p51', 'Britannia Fruit Cake', 'Britannia', 'bakery', '150 g', 6, 4, 'bread', 55, true),
  ('p52', 'McCain French Fries', 'McCain', 'frozen', '420 g', 7, 1, 'produce', 125, true),
  ('p53', 'Safal Green Peas', 'Safal', 'frozen', '500 g', 7, 2, 'produce', 85, true),
  ('p54', 'Amul Vanilla Ice Cream', 'Amul', 'frozen', '1 L', 7, 3, 'milk', 220, false),
  ('p55', 'ITC Chicken Nuggets', 'ITC', 'frozen', '500 g', 7, 4, 'produce', 220, true),
  ('p56', 'Scotch-Brite Scrub Pad', 'Scotch-Brite', 'household', '3 pcs', 10, 1, 'detergent', 30, true),
  ('p57', 'Milton Water Bottle', 'Milton', 'household', '1 L', 10, 2, 'juice', 180, true),
  ('p58', 'Gala Cleaning Brush', 'Gala', 'household', '1 pc', 10, 3, 'detergent', 95, true),
  ('p59', 'Prestige Fry Pan', 'Prestige', 'household', '24 cm', 10, 4, 'oil', 650, true),
  ('p60', 'Catch Black Pepper', 'Catch', 'grocery', '100 g', 12, 4, 'flour', 75, true);

INSERT INTO public.products (
  id, name, brand, category_id, size, description, image_key, is_active
)
SELECT
  seed.product_id,
  seed.name,
  seed.brand,
  seed.category_id,
  seed.size,
  pg_catalog.format(
    '%s is an everyday essential from %s. Check the store catalogue for current pricing, availability, and location. Product imagery is illustrative.',
    seed.name,
    seed.brand
  ),
  seed.image_key,
  true
FROM _dmart_product_seed AS seed
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.inventory (
  store_id, product_id, price, is_available, stock_quantity
)
SELECT
  'demo-store',
  seed.product_id,
  seed.price,
  seed.is_available,
  NULL
FROM _dmart_product_seed AS seed
ON CONFLICT (store_id, product_id) DO NOTHING;

INSERT INTO public.product_locations (store_id, product_id, shelf_id)
SELECT
  'demo-store',
  seed.product_id,
  shelves.id
FROM _dmart_product_seed AS seed
JOIN public.shelves AS shelves
  ON shelves.store_id = 'demo-store'
 AND shelves.aisle_id = seed.aisle_id
 AND shelves.shelf_number = seed.shelf_number
ON CONFLICT (store_id, product_id) DO NOTHING;

DROP TABLE _dmart_product_seed;

COMMIT;

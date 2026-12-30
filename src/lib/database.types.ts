export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

type Table<Row> = {
  Row: Row;
  Insert: Partial<Row>;
  Update: Partial<Row>;
  Relationships: [];
};

type Timestamped = {
  created_at: string;
  updated_at: string;
};

export type UserRole = "customer" | "admin";

export type Database = {
  public: {
    Tables: {
      profiles: Table<{
        id: string;
        display_name: string;
        created_at: string;
        updated_at: string;
      }>;
      user_roles: Table<{
        user_id: string;
        role: UserRole;
        created_at: string;
      }>;
      stores: Table<
        Timestamped & {
          id: string;
          name: string;
          address: string;
          hours: string;
          width: number;
          height: number;
          entrance_x: number;
          entrance_y: number;
          exit_x: number;
          exit_y: number;
        }
      >;
      categories: Table<
        Timestamped & {
          id: string;
          name: string;
          icon: string;
          default_aisle: number;
          image_key: string;
        }
      >;
      products: Table<
        Timestamped & {
          id: string;
          name: string;
          brand: string;
          category_id: string;
          size: string;
          description: string;
          image_key: string;
          image_path: string | null;
          is_active: boolean;
        }
      >;
      aisles: Table<
        Timestamped & {
          id: number;
          store_id: string;
          name: string;
          x: number;
          y: number;
          width: number;
          height: number;
        }
      >;
      shelves: Table<
        Timestamped & {
          id: string;
          store_id: string;
          aisle_id: number;
          shelf_number: number;
          x: number;
          y: number;
          width: number;
          height: number;
        }
      >;
      product_locations: Table<
        Timestamped & {
          store_id: string;
          product_id: string;
          shelf_id: string;
        }
      >;
      inventory: Table<
        Timestamped & {
          store_id: string;
          product_id: string;
          price: number;
          is_available: boolean;
          stock_quantity: number | null;
        }
      >;
      shopping_lists: Table<
        Timestamped & {
          id: string;
          user_id: string;
          store_id: string;
          name: string;
        }
      >;
      shopping_list_items: Table<
        Timestamped & {
          id: string;
          list_id: string;
          product_id: string;
          quantity: number;
          completed: boolean;
        }
      >;
      inventory_movements: Table<{
        id: string;
        store_id: string;
        product_id: string;
        quantity_delta: number;
        reason: string | null;
        created_by: string | null;
        created_at: string;
      }>;
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      save_shopping_list: {
        Args: { p_list_id: string; p_items: Json };
        Returns: undefined;
      };
      admin_save_product: {
        Args: { p_payload: Json };
        Returns: undefined;
      };
      admin_archive_product: {
        Args: { p_product_id: string };
        Returns: undefined;
      };
      admin_set_product_image: {
        Args: { p_product_id: string; p_image_path: string | null };
        Returns: undefined;
      };
    };
    Enums: {
      user_role: UserRole;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

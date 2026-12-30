import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { User } from "@supabase/supabase-js";
import { toast } from "sonner";
import { initialCategories, type Category } from "@/data/categories";
import { initialProducts, type Product } from "@/data/products";
import { getLocation, initialLayout, type StoreLayout } from "@/data/store-layout";
import {
  addListItem,
  mergeShoppingLists,
  updateQuantity,
  type ListItem,
} from "@/services/mock-data";
import {
  archiveProduct,
  deleteCategory as persistCategoryDelete,
  fetchAccountSnapshot,
  fetchCatalogSnapshot,
  type AccountSnapshot,
  fetchShoppingList,
  saveCategory as persistCategory,
  saveProduct as persistProduct,
  saveShoppingList,
  updateAccountProfile,
} from "@/services/supabase-data";
import { loadSupabaseClient } from "@/lib/supabase-client";
import { clearCatalogCache, readCatalogCache, writeCatalogCache } from "@/services/catalog-cache";
import type { UserRole } from "@/lib/database.types";

type CatalogStatus = "loading" | "ready" | "preview" | "error";

interface NavigatorState {
  products: Product[];
  categories: Category[];
  list: ListItem[];
  user: string;
  authUser: User | null;
  role: UserRole | null;
  authReady: boolean;
  accountLoading: boolean;
  catalogStatus: CatalogStatus;
  catalogError: string | null;
  layout: StoreLayout;
  signUp: (email: string, password: string, displayName: string) => Promise<boolean>;
  signIn: (email: string, password: string) => Promise<UserRole>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updateProfile: (displayName: string) => Promise<void>;
  addToList: (id: string) => void;
  removeFromList: (id: string) => void;
  setQuantity: (id: string, quantity: number) => void;
  toggleCompleted: (id: string) => void;
  saveProduct: (product: Product) => Promise<boolean>;
  deleteProduct: (id: string) => Promise<boolean>;
  saveCategory: (category: Category) => Promise<boolean>;
  deleteCategory: (id: string) => Promise<boolean>;
}

const NavigatorContext = createContext<NavigatorState | null>(null);

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "An unexpected error occurred.";
}

function readGuestList(): ListItem[] {
  const raw = localStorage.getItem("dmart-shopping-list");
  if (!raw) return [];

  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) throw new Error("The saved list has an invalid format.");

    return data.filter(
      (item): item is ListItem =>
        typeof item === "object" &&
        item !== null &&
        "productId" in item &&
        typeof item.productId === "string" &&
        "quantity" in item &&
        typeof item.quantity === "number" &&
        Number.isInteger(item.quantity) &&
        item.quantity >= 1 &&
        "completed" in item &&
        typeof item.completed === "boolean",
    );
  } catch (error) {
    localStorage.removeItem("dmart-shopping-list");
    toast.error(`The saved guest list could not be read: ${errorMessage(error)}`);
    return [];
  }
}

export function NavigatorProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState(initialProducts);
  const [categories, setCategories] = useState(initialCategories);
  const [list, setList] = useState<ListItem[]>([]);
  const [user, setUser] = useState("");
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [accountLoading, setAccountLoading] = useState(false);
  const [catalogStatus, setCatalogStatus] = useState<CatalogStatus>("loading");
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [layout, setLayout] = useState<StoreLayout>(initialLayout);
  const listRef = useRef<ListItem[]>([]);
  const listIdRef = useRef<string | null>(null);
  const listSaveQueue = useRef<Promise<void>>(Promise.resolve());
  const accountRequestRef = useRef<{ userId: string; promise: Promise<AccountSnapshot> } | null>(
    null,
  );

  // Keep the same User object for the same account so token refreshes do not re-trigger data loads.
  const applyAuthUser = useCallback((next: User | null) => {
    setAuthUser((current) => (current?.id === next?.id ? current : next));
  }, []);

  // Share one in-flight profile/role request between signIn and the account effect.
  const loadAccount = useCallback((user: User) => {
    const cached = accountRequestRef.current;
    if (cached && cached.userId === user.id) return cached.promise;
    const promise = fetchAccountSnapshot(user).catch((error: unknown) => {
      if (accountRequestRef.current?.userId === user.id) accountRequestRef.current = null;
      throw error;
    });
    accountRequestRef.current = { userId: user.id, promise };
    return promise;
  }, []);

  useEffect(() => {
    let active = true;
    listRef.current = readGuestList();
    setList(listRef.current);
    localStorage.removeItem("dmart-demo-user");

    // Reuse a recent catalog snapshot for this tab instead of re-querying all seven tables.
    const cachedCatalog = readCatalogCache();
    if (cachedCatalog) {
      setProducts(cachedCatalog.snapshot.products);
      setCategories(cachedCatalog.snapshot.categories);
      setLayout(cachedCatalog.snapshot.layout);
      setCatalogStatus("ready");
    }

    let subscription: { unsubscribe: () => void } | null = null;

    void loadSupabaseClient()
      .then((client) => {
        if (!active) return;

        subscription = client.auth.onAuthStateChange((_event, session) => {
          if (active) applyAuthUser(session?.user ?? null);
        }).data.subscription;

        if (!cachedCatalog?.fresh) {
          void fetchCatalogSnapshot()
            .then((snapshot) => {
              if (!active) return;
              setProducts(snapshot.products);
              setCategories(snapshot.categories);
              setLayout(snapshot.layout);
              setCatalogStatus("ready");
              setCatalogError(null);
              writeCatalogCache(snapshot);
            })
            .catch((error: unknown) => {
              if (!active) return;
              if (!cachedCatalog) {
                setProducts([]);
                setCategories([]);
                setCatalogStatus("error");
              }
              setCatalogError(errorMessage(error));
            });
        }

        void client.auth
          .getSession()
          .then(({ data, error }) => {
            if (error) throw error;
            if (active) {
              applyAuthUser(data.session?.user ?? null);
              setAuthReady(true);
            }
          })
          .catch((error: unknown) => {
            if (!active) return;
            setCatalogError(errorMessage(error));
            setAuthReady(true);
            toast.error(`Could not restore your Supabase session: ${errorMessage(error)}`);
          });
      })
      .catch((error: unknown) => {
        if (!active) return;
        setCatalogStatus("preview");
        setCatalogError(errorMessage(error));
        setAuthReady(true);
      });

    return () => {
      active = false;
      subscription?.unsubscribe();
    };
  }, [applyAuthUser]);

  useEffect(() => {
    if (!authReady) return;

    let active = true;
    listIdRef.current = null;

    if (!authUser) {
      setUser("");
      setRole(null);
      setAccountLoading(false);
      return () => {
        active = false;
      };
    }

    setAccountLoading(true);
    void Promise.all([loadAccount(authUser), fetchShoppingList(authUser.id)])
      .then(async ([account, accountList]) => {
        const guestList = readGuestList();
        const mergedList = mergeShoppingLists(accountList.items, guestList);
        if (guestList.length) await saveShoppingList(accountList.listId, mergedList);
        if (!active) return;

        listIdRef.current = accountList.listId;
        listRef.current = mergedList;
        setList(mergedList);
        setUser(account.displayName);
        setRole(account.role);
        if (guestList.length) localStorage.removeItem("dmart-shopping-list");
      })
      .catch((error: unknown) => {
        if (!active) return;
        setUser(authUser.email?.split("@")[0] ?? "Shopper");
        setRole("customer");
        listRef.current = readGuestList();
        setList(listRef.current);
        toast.error(`Could not load your account data: ${errorMessage(error)}`);
      })
      .finally(() => {
        if (active) setAccountLoading(false);
      });

    return () => {
      active = false;
    };
  }, [authReady, authUser, loadAccount]);

  useEffect(() => {
    if (!authReady || authUser) return;

    try {
      localStorage.setItem("dmart-shopping-list", JSON.stringify(list));
    } catch (error) {
      toast.error(`Could not save your guest shopping list: ${errorMessage(error)}`);
    }
  }, [authReady, authUser, list]);

  const queueListSave = useCallback(
    (successMessage?: string) => {
      if (!authUser) return;
      const ownerId = authUser.id;
      listSaveQueue.current = listSaveQueue.current
        .catch(() => undefined)
        .then(async () => {
          if (!listIdRef.current) {
            const accountList = await fetchShoppingList(ownerId);
            listIdRef.current = accountList.listId;
          }
          const listId = listIdRef.current;
          if (!listId) throw new Error("Your shopping list is not ready yet.");
          await saveShoppingList(listId, listRef.current);
          if (successMessage) toast.success(successMessage);
        })
        .catch((error: unknown) => {
          toast.error(`Could not save your shopping list: ${errorMessage(error)}`);
        });
    },
    [authUser],
  );

  const updateList = useCallback(
    (next: ListItem[], successMessage?: string) => {
      if (authUser && (accountLoading || !listIdRef.current)) {
        toast.info("Your account shopping list is still loading.");
        return;
      }

      listRef.current = next;
      setList(next);
      if (authUser) {
        queueListSave(successMessage);
      } else if (successMessage) {
        toast.success(successMessage);
      }
    },
    [accountLoading, authUser, queueListSave],
  );

  const requireAdmin = useCallback(() => {
    if (role !== "admin") throw new Error("Administrator access is required for this action.");
  }, [role]);

  const signUp = useCallback(async (email: string, password: string, displayName: string) => {
    const client = await loadSupabaseClient();
    const { data, error } = await client.auth.signUp({
      email,
      password,
      options: { data: { display_name: displayName } },
    });
    if (error) throw error;
    return !data.session;
  }, []);

  const signIn = useCallback(
    async (email: string, password: string) => {
      const client = await loadSupabaseClient();
      const { data, error } = await client.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;
      if (!data.user) throw new Error("Supabase did not return a signed-in user.");

      applyAuthUser(data.user);
      const account = await loadAccount(data.user);
      setUser(account.displayName);
      setRole(account.role);
      return account.role;
    },
    [applyAuthUser, loadAccount],
  );

  const signOut = useCallback(async () => {
    await listSaveQueue.current;
    const client = await loadSupabaseClient();
    const { error } = await client.auth.signOut();
    if (error) throw error;
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    const client = await loadSupabaseClient();
    const { error } = await client.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/login`,
    });
    if (error) throw error;
  }, []);

  const updateProfile = useCallback(
    async (displayName: string) => {
      if (!authUser) throw new Error("Sign in before updating your profile.");
      const normalizedName = displayName.trim();
      if (!normalizedName) throw new Error("Enter a display name.");
      await updateAccountProfile(authUser.id, normalizedName);
      setUser(normalizedName);
    },
    [authUser],
  );

  const addToList = useCallback(
    (id: string) => {
      if (authUser && accountLoading) {
        toast.info("Your account shopping list is still loading.");
        return;
      }
      const next = addListItem(listRef.current, id);
      if (next !== listRef.current) {
        updateList(next, "Added to your shopping list");
      }
    },
    [accountLoading, authUser, updateList],
  );

  const removeFromList = useCallback(
    (id: string) => {
      updateList(listRef.current.filter((item) => item.productId !== id));
    },
    [updateList],
  );

  const setQuantity = useCallback(
    (id: string, quantity: number) => {
      updateList(updateQuantity(listRef.current, id, quantity));
    },
    [updateList],
  );

  const toggleCompleted = useCallback(
    (id: string) => {
      updateList(
        listRef.current.map((item) =>
          item.productId === id ? { ...item, completed: !item.completed } : item,
        ),
      );
    },
    [updateList],
  );

  const saveProduct = useCallback(
    async (product: Product) => {
      try {
        requireAdmin();
        const normalizedProduct = {
          ...product,
          coordinates: getLocation(product.aisle, product.shelf, layout.shelves),
        };
        await persistProduct(normalizedProduct);
        clearCatalogCache();
        setProducts((current) => {
          const existing = current.some((item) => item.id === product.id);
          return existing
            ? current.map((item) => (item.id === product.id ? normalizedProduct : item))
            : [...current, normalizedProduct];
        });
        return true;
      } catch (error) {
        toast.error(`Could not save the product: ${errorMessage(error)}`);
        return false;
      }
    },
    [layout.shelves, requireAdmin],
  );

  const deleteProduct = useCallback(
    async (id: string) => {
      try {
        requireAdmin();
        await archiveProduct(id);
        clearCatalogCache();
        setProducts((current) =>
          current.map((product) => (product.id === id ? { ...product, isActive: false } : product)),
        );
        return true;
      } catch (error) {
        toast.error(`Could not archive the product: ${errorMessage(error)}`);
        return false;
      }
    },
    [requireAdmin],
  );

  const saveCategory = useCallback(
    async (category: Category) => {
      try {
        requireAdmin();
        await persistCategory(category);
        clearCatalogCache();
        setCategories((current) => {
          const existing = current.some((item) => item.id === category.id);
          return existing
            ? current.map((item) => (item.id === category.id ? category : item))
            : [...current, category];
        });
        return true;
      } catch (error) {
        toast.error(`Could not save the category: ${errorMessage(error)}`);
        return false;
      }
    },
    [requireAdmin],
  );

  const deleteCategory = useCallback(
    async (id: string) => {
      try {
        requireAdmin();
        if (products.some((product) => product.category === id)) {
          throw new Error("Reassign products before deleting this category.");
        }
        await persistCategoryDelete(id);
        clearCatalogCache();
        setCategories((current) => current.filter((category) => category.id !== id));
        return true;
      } catch (error) {
        toast.error(`Could not delete the category: ${errorMessage(error)}`);
        return false;
      }
    },
    [products, requireAdmin],
  );

  const value = useMemo<NavigatorState>(
    () => ({
      products,
      categories,
      list,
      user,
      authUser,
      role,
      authReady,
      accountLoading,
      catalogStatus,
      catalogError,
      layout,
      signUp,
      signIn,
      signOut,
      resetPassword,
      updateProfile,
      addToList,
      removeFromList,
      setQuantity,
      toggleCompleted,
      saveProduct,
      deleteProduct,
      saveCategory,
      deleteCategory,
    }),
    [
      products,
      categories,
      list,
      user,
      authUser,
      role,
      authReady,
      accountLoading,
      catalogStatus,
      catalogError,
      layout,
      signUp,
      signIn,
      signOut,
      resetPassword,
      updateProfile,
      addToList,
      removeFromList,
      setQuantity,
      toggleCompleted,
      saveProduct,
      deleteProduct,
      saveCategory,
      deleteCategory,
    ],
  );

  return <NavigatorContext.Provider value={value}>{children}</NavigatorContext.Provider>;
}

export function useNavigator() {
  const context = useContext(NavigatorContext);
  if (!context) throw new Error("Navigator provider is missing");
  return context;
}

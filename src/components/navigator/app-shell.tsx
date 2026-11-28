import { useState } from "react";
import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Search,
  Map,
  ClipboardList,
  Shapes,
  CircleHelp,
  ShieldCheck,
  MapPin,
  ChevronDown,
  ArrowUpRight,
  Menu,
  X,
  Navigation,
  ShoppingBasket,
  LogOut,
  Sun,
  Moon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SmoothInput } from "@/components/ui/skiper-ui/skiper106";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/skiper-ui/skiper101";
import { useNavigator } from "@/context/navigator-context";
import { demoStores } from "@/data/store-layout";
import { Notch, type NotchItem } from "@/components/ui/notch";
import { toast } from "sonner";
export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    list,
    user,
    authUser,
    role,
    signOut,
    catalogStatus,
    catalogError,
    layout,
    theme,
    setTheme,
    selectedStoreId,
    setSelectedStoreId,
  } = useNavigator();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [profile, setProfile] = useState(false);
  const [query, setQuery] = useState("");
  const links = [
    { to: "/" as const, label: "Dashboard", icon: LayoutDashboard },
    { to: "/search" as const, label: "Find a Product", icon: Search },
    { to: "/map" as const, label: "Store Map", icon: Map },
    { to: "/shopping-list" as const, label: "My Shopping List", icon: ClipboardList },
    { to: "/categories" as const, label: "Categories", icon: Shapes },
  ];
  const settingsItems: NotchItem[] = [
    {
      id: "theme",
      label: "Theme",
      icon: theme === "dark" ? <Moon /> : <Sun />,
      options: [
        { id: "light", label: "Light", icon: <Sun /> },
        { id: "dark", label: "Dark", icon: <Moon /> },
      ],
      value: theme,
      onChange: (value) => setTheme(value as "light" | "dark"),
    },
    {
      id: "store",
      label: "Store",
      icon: <MapPin />,
      options: demoStores.map((item) => ({ id: item.id, label: item.name })),
      value: selectedStoreId,
      onChange: setSelectedStoreId,
    },
  ];
  return (
    <>
      {open && <div className="sidebar-scrim" onClick={() => setOpen(false)} />}
      <aside id="primary-sidebar" className={`app-sidebar ${open ? "open" : ""}`}>
        <Link to="/" className="brand" onClick={() => setOpen(false)}>
          <span className="brand-symbol">
            <Navigation size={23} strokeWidth={2.4} />
          </span>
          <div>
            <div className="brand-name">
              DMart<span className="text-sidebar-active">.</span>
            </div>
            <div className="brand-sub">NAVIGATOR</div>
          </div>
        </Link>
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="sidebar-caption">YOUR STORE COMPANION</div>
          </TooltipTrigger>
          <TooltipContent>
            <p>DMart Navigator</p>
          </TooltipContent>
        </Tooltip>
        <nav aria-label="Primary navigation">
          {links.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className={`nav-link ${pathname === to || (to === "/search" && pathname.startsWith("/product/")) ? "active" : ""}`}
              onClick={() => setOpen(false)}
            >
              <Icon />
              <span>{label}</span>
              {to === "/shopping-list" && list.length > 0 && (
                <span className="nav-count">{list.length}</span>
              )}
            </Link>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <Link to="/features" className="nav-link" onClick={() => setOpen(false)}>
            <CircleHelp />
            Help & How It Works
            <ArrowUpRight className="ml-auto" size={14} />
          </Link>
          {role === "admin" && (
            <Link
              to="/admin"
              className={`nav-link ${pathname.startsWith("/admin") ? "active" : ""}`}
              onClick={() => setOpen(false)}
            >
              <ShieldCheck />
              Admin Panel
            </Link>
          )}
          <div className="sidebar-store">
            <div className="flex items-center gap-2 text-xs font-semibold">
              <MapPin size={15} className="text-sidebar-active" />
              {layout.store.name}
            </div>
            <p className="mt-2 text-[10px] text-sidebar-muted">{layout.store.address}</p>
            <div className="mt-3 flex items-center gap-1.5 text-[10px] text-sidebar-active">
              <span className="h-1.5 w-1.5 rounded-full bg-sidebar-active" />
              {layout.store.hours}
            </div>
          </div>
          <p className="px-4 text-[9px] text-sidebar-muted">
            A little less searching. A lot more finding.
          </p>
        </div>
      </aside>
      <div className="app-content">
        <header className="app-header">
          <Button
            variant="ghost"
            size="icon"
            className="mobile-menu"
            aria-label={open ? "Close navigation" : "Open navigation"}
            aria-controls="primary-sidebar"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </Button>
          <div className="header-store">
            <MapPin size={20} className="text-primary" />
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold">
                {layout.store.name}
                <ChevronDown size={12} />
              </div>
              <p className="store-address mt-1 text-[10px] text-muted-foreground">
                {layout.store.address}
              </p>
            </div>
            <span className="ml-3 hidden rounded bg-accent px-2 py-1 text-[9px] font-medium text-primary sm:block">
              {catalogStatus === "ready" ? "Connected store" : "Preview store"}
            </span>
          </div>
          <form
            className="header-search"
            onSubmit={(e) => {
              e.preventDefault();
              navigate({ to: "/search", search: { q: query } });
            }}
          >
            <Search />
            <SmoothInput
              aria-label="Search products in header"
              placeholder="Search for a product, brand, or category"
              wrapperClassName="header-search-field"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </form>
          <div className="header-actions">
            <Notch items={settingsItems} align="end" className="header-notch" />
            <Button variant="ghost" size="icon" asChild title="My shopping list">
              <Link to="/shopping-list" className="relative">
                <ShoppingBasket />
                {list.length > 0 && (
                  <span className="absolute right-0 top-0 rounded-full bg-secondary px-1 text-[9px] text-secondary-foreground">
                    {list.length}
                  </span>
                )}
              </Link>
            </Button>
            <span className="h-6 w-px bg-border" />
            <Button
              variant="ghost"
              className="gap-2 px-1"
              onClick={() => setProfile(!profile)}
              aria-label="Open profile menu"
              aria-haspopup="menu"
              aria-expanded={profile}
            >
              <span className="avatar">{user ? user.slice(0, 2).toUpperCase() : "GU"}</span>
              <span className="user-name text-xs">{user || "Guest user"}</span>
              <ChevronDown size={12} />
            </Button>
          </div>
          {profile && (
            <div className="profile-menu" role="menu">
              {authUser ? (
                <>
                  <Link to="/profile" role="menuitem" onClick={() => setProfile(false)}>
                    My profile
                  </Link>
                  <Button
                    variant="ghost"
                    className="w-full justify-start"
                    onClick={() => {
                      void signOut()
                        .then(() => {
                          setProfile(false);
                          toast.success("You have signed out.");
                          void navigate({ to: "/" });
                        })
                        .catch((error: unknown) => {
                          toast.error(
                            error instanceof Error ? error.message : "Could not sign out.",
                          );
                        });
                    }}
                  >
                    <LogOut />
                    Sign out
                  </Button>
                </>
              ) : (
                <>
                  <Link to="/login" role="menuitem" onClick={() => setProfile(false)}>
                    Sign in
                  </Link>
                  <Link to="/signup" role="menuitem" onClick={() => setProfile(false)}>
                    Create account
                  </Link>
                </>
              )}
              <Link to="/welcome" role="menuitem" onClick={() => setProfile(false)}>
                About DMart Navigator
              </Link>
            </div>
          )}
        </header>
        <main className="main">
          {(catalogStatus === "preview" || catalogStatus === "error") && (
            <div className="mb-5 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-950">
              <strong>
                {catalogStatus === "preview"
                  ? "Offline preview — Supabase is not configured."
                  : "Supabase catalogue could not be loaded."}
              </strong>{" "}
              {catalogError}
            </div>
          )}
          {children}
          <footer className="app-footer">
            <span>© 2026 DMart Navigator. Made for easier shopping.</span>
            <span>
              <span className="online-dot" />
              {catalogStatus === "ready"
                ? "Supabase connected"
                : catalogStatus === "loading"
                  ? "Connecting"
                  : "Offline preview"}
              <span className="mx-2">·</span>No real-time tracking
            </span>
          </footer>
        </main>
      </div>
    </>
  );
}

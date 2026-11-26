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
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigator } from "@/context/navigator-context";
export function AppShell({ children }: { children: React.ReactNode }) {
  const { list, user, setUser } = useNavigator();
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
        <div className="sidebar-caption">YOUR STORE COMPANION</div>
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
          <Link
            to="/admin"
            className={`nav-link ${pathname.startsWith("/admin") ? "active" : ""}`}
            onClick={() => setOpen(false)}
          >
            <ShieldCheck />
            Admin Panel
          </Link>
          <div className="sidebar-store">
            <div className="flex items-center gap-2 text-xs font-semibold">
              <MapPin size={15} className="text-sidebar-active" />
              DMart Demo Store
            </div>
            <p className="mt-2 text-[10px] text-sidebar-muted">Vijay Nagar, Indore</p>
            <div className="mt-3 flex items-center gap-1.5 text-[10px] text-sidebar-active">
              <span className="h-1.5 w-1.5 rounded-full bg-sidebar-active" />
              Store is open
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
                DMart Demo Store
                <ChevronDown size={12} />
              </div>
              <p className="store-address mt-1 text-[10px] text-muted-foreground">
                Vijay Nagar, Indore
              </p>
            </div>
            <span className="ml-3 hidden rounded bg-accent px-2 py-1 text-[9px] font-medium text-primary sm:block">
              Demo store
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
            <input
              aria-label="Search products in header"
              placeholder="Search for a product, brand, or category"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </form>
          <div className="header-actions">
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
              <Link to="/login" role="menuitem" onClick={() => setProfile(false)}>
                Demo login
              </Link>
              <Link to="/signup" role="menuitem" onClick={() => setProfile(false)}>
                Create demo profile
              </Link>
              <Link to="/welcome" role="menuitem" onClick={() => setProfile(false)}>
                About DMart Navigator
              </Link>
              {user && (
                <Button
                  variant="ghost"
                  className="w-full justify-start"
                  onClick={() => {
                    setUser("");
                    setProfile(false);
                  }}
                >
                  <LogOut />
                  Leave demo profile
                </Button>
              )}
            </div>
          )}
        </header>
        <main className="main">
          {children}
          <footer className="app-footer">
            <span>© 2026 DMart Navigator. Made for easier shopping.</span>
            <span>
              <span className="online-dot" />
              Demo mode<span className="mx-2">·</span>No real-time tracking
            </span>
          </footer>
        </main>
      </div>
    </>
  );
}

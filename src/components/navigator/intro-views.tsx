import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Search,
  Map,
  MapPin,
  ClipboardList,
  Navigation,
  Mail,
  Store,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { HeroBannerImage } from "./hero-banner-image";
const features = [
  {
    icon: Search,
    title: "Smart Product Search",
    text: "Your favourites, by name, brand or category.",
  },
  { icon: Map, title: "Interactive Store Map", text: "Every aisle in one clear view." },
  { icon: MapPin, title: "Exact Aisle & Shelf", text: "The right shelf, without the guesswork." },
  {
    icon: ClipboardList,
    title: "Smart Shopping List",
    text: "All your essentials, one convenient route.",
  },
  {
    icon: Navigation,
    title: "Easy Product Discovery",
    text: "A path from the entrance to your next find.",
  },
];
export function WelcomeView() {
  return (
    <>
      <section className="welcome-hero">
        <HeroBannerImage alt="Fresh grocery basket with everyday supermarket essentials" priority />
        <div className="welcome-copy">
          <div className="banner-kicker">
            <Navigation size={14} />
            YOUR IN-STORE COMPANION
          </div>
          <h1>DMart Navigator</h1>
          <h2 className="mt-4 text-xl font-semibold">Find Everything Inside Your Store, Faster.</h2>
          <p>
            Search for your favourite products, discover their exact aisle locations, and navigate
            your supermarket with ease.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" asChild>
              <Link to="/">
                Explore Store
                <ArrowRight />
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/features">How It Works</Link>
            </Button>
          </div>
        </div>
      </section>
      <div className="section-head">
        <h2>A better way to explore your store</h2>
        <Link to="/features">
          All features
          <ArrowRight size={13} />
        </Link>
      </div>
      <div className="quick-grid">
        {features.slice(0, 3).map(({ icon: Icon, title, text }) => (
          <Link
            to={title === "Smart Product Search" ? "/search" : "/map"}
            key={title}
            className="quick-action"
          >
            <span className="quick-icon">
              <Icon />
            </span>
            <div>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          </Link>
        ))}
      </div>
      <div className="mt-8 flex flex-wrap gap-6 border-t pt-6 text-xs text-primary">
        <Link to="/about">About</Link>
        <Link to="/features">Features</Link>
        <Link to="/contact">Contact</Link>
        <Link to="/login">Login</Link>
        <Link to="/signup">Get Started</Link>
      </div>
    </>
  );
}
export function FeaturesView() {
  return (
    <>
      <h1 className="page-title">A simpler trip, from start to finish</h1>
      <p className="page-subtitle">Meet your in-store shopping companion.</p>
      <div className="mt-9 grid gap-x-12 gap-y-9 sm:grid-cols-2">
        {features.map(({ icon: Icon, title, text }) => (
          <section key={title} className="border-b pb-7">
            <Icon className="mb-4 text-primary" />
            <h2 className="text-base font-bold">{title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{text}</p>
          </section>
        ))}
      </div>
      <section className="mt-10">
        <h2 className="mb-6 text-xl font-bold">How it works</h2>
        {[
          "Search for a product.",
          "View its aisle and shelf.",
          "Locate it on the store map.",
          "Follow the suggested route.",
          "Add it to your shopping list.",
        ].map((s, i) => (
          <div key={s} className="mb-5 flex items-center gap-4">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent font-bold text-primary">
              {i + 1}
            </span>
            <p>{s}</p>
          </div>
        ))}
        <Button className="mt-5" asChild>
          <Link to="/search">
            Find your first product
            <ArrowRight />
          </Link>
        </Button>
      </section>
    </>
  );
}
export function AboutView() {
  return (
    <section className="max-w-2xl py-8">
      <Store size={38} className="mb-6 text-primary" />
      <h1 className="page-title">About DMart Navigator</h1>
      <p className="mt-6 text-base leading-8 text-muted-foreground">
        Less searching. More finding. DMart Navigator is a frontend demonstration of a supermarket
        companion that connects everyday products with their aisle and shelf locations.
      </p>
      <div className="my-7 border-y py-6 text-sm leading-7">
        This is a fictional store layout with representative product photos and indicative prices.
        It is not an official DMart service, an online shop, or a live indoor positioning system.
      </div>
      <Button asChild>
        <Link to="/">
          Explore the demo store
          <ArrowRight />
        </Link>
      </Button>
    </section>
  );
}
export function ContactView() {
  return (
    <section className="max-w-xl py-8">
      <Mail className="mb-6 text-primary" size={35} />
      <h1 className="page-title">Contact & help</h1>
      <p className="mt-6 text-sm leading-7 text-muted-foreground">
        DMart Navigator is a frontend demo. No customer support inbox or store communication service
        is connected.
      </p>
      <div className="my-7 border-y py-6">
        <h2 className="mb-3 text-sm font-bold">Need help finding a product?</h2>
        <p className="text-sm leading-7 text-muted-foreground">
          Explore the product search or review the store guide. For assistance at a real store,
          speak with the store team.
        </p>
      </div>
      <div className="flex gap-3">
        <Button asChild>
          <Link to="/search">
            <Search />
            Find a Product
          </Link>
        </Button>
        <Button variant="outline" asChild>
          <Link to="/features">
            <Check />
            Store Guide
          </Link>
        </Button>
      </div>
    </section>
  );
}

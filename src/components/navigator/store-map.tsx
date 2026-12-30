import { memo, useEffect, useRef, useState } from "react";
import type { ReactZoomPanPinchRef } from "react-zoom-pan-pinch";
import { Plus, Minus, RotateCcw, Expand, Navigation, Footprints } from "lucide-react";
import { Button } from "@/components/ui/button";
import { store, getLocation } from "@/data/store-layout";
import type { Product } from "@/data/products";
import { C, Floorplan } from "./store-map-floorplan";

type ZoomModule = typeof import("react-zoom-pan-pinch");

const LEGEND: [string, string][] = [
  [C.aisle, "Aisles 01–28"],
  [C.pink, "Bulk food & toys"],
  [C.yellow, "Other items"],
  [C.blue, "Washroom & changing"],
  [C.pinkDark, "Billing counters"],
  ["var(--primary, #16a34a)", "Selected shelf"],
  ["#f59e0b", "Entrance"],
];

const WHEEL_CONFIG = { step: 0.04 };
const NO_PRODUCTS: Product[] = [];

// Static map previews are large SVG trees; mount them once the first paint is done so
// essential page content (search, title, navigation) renders without waiting for them.
function useDeferredMount() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(() => setReady(true), { timeout: 1200 });
      return () => window.cancelIdleCallback(id);
    }
    const timer = window.setTimeout(() => setReady(true), 120);
    return () => window.clearTimeout(timer);
  }, []);
  return ready;
}

/* --------------------------------------------------------------- map widget */
export const StoreMap = memo(function StoreMap({
  products = NO_PRODUCTS,
  mini = false,
  onShelf,
  onAisle,
  selectedShelf,
  selectedAisle,
}: {
  products?: Product[];
  mini?: boolean;
  onShelf?: (aisle: number, shelf: number) => void;
  onAisle?: (aisle: number) => void;
  selectedShelf?: { aisle: number; shelf: number } | null;
  selectedAisle?: number | null;
}) {
  const transform = useRef<ReactZoomPanPinchRef>(null);
  const [zoom, setZoom] = useState<ZoomModule | null>(null);
  const [showWalkways, setShowWalkways] = useState(false);
  const miniReady = useDeferredMount();

  // Pinch-zoom is only needed once the map is on screen, so load it after hydration.
  useEffect(() => {
    if (mini) return;
    let active = true;
    void import("react-zoom-pan-pinch").then((module) => {
      if (active) setZoom(module);
    });
    return () => {
      active = false;
    };
  }, [mini]);

  // With exactly one product, zoom in on its shelf.
  useEffect(() => {
    if (mini || !zoom || products.length !== 1) return;
    const p = products[0];
    if (!p) return;
    const timer = setTimeout(() => {
      const location = getLocation(p.aisle, p.shelf);
      const wrapper = transform.current?.instance.wrapperComponent;
      if (!wrapper) return;
      const width = wrapper.clientWidth;
      const height = wrapper.clientHeight;
      const fit = Math.min(width / store.width, height / store.height);
      const scale = 1.8;
      const left = (width - store.width * fit) / 2;
      const top = (height - store.height * fit) / 2;
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      transform.current?.setTransform(
        width / 2 - (left + location.x * fit) * scale,
        height / 2 - (top + location.y * fit) * scale,
        scale,
        reduceMotion ? 0 : 400,
      );
    }, 150);
    return () => clearTimeout(timer);
  }, [products, mini, zoom]);

  if (mini) {
    if (!miniReady) return <div className="map-mini-placeholder" aria-hidden="true" />;
    return (
      <Floorplan
        products={products}
        mini
        {...(onShelf ? { onShelf } : {})}
        {...(onAisle ? { onAisle } : {})}
        selectedShelf={selectedShelf ?? null}
        selectedAisle={selectedAisle ?? null}
      />
    );
  }

  const floorplan = (
    <Floorplan
      products={products}
      showWalkways={showWalkways}
      {...(onShelf ? { onShelf } : {})}
      {...(onAisle ? { onAisle } : {})}
      selectedShelf={selectedShelf ?? null}
      selectedAisle={selectedAisle ?? null}
    />
  );
  const ZoomWrapper = zoom?.TransformWrapper;
  const ZoomComponent = zoom?.TransformComponent;

  return (
    <div className="map-tool">
      <div className="map-topbar">
        <span className="flex items-center gap-2 font-semibold">
          <Navigation size={15} className="text-primary" />
          Store floor plan
        </span>
        <span className="text-[10px] text-muted-foreground">
          Ground floor · 28 aisles · 4 shelves each
        </span>
      </div>
      <div className="map-surface">
        {ZoomWrapper && ZoomComponent ? (
          <ZoomWrapper
            ref={transform}
            initialScale={1}
            minScale={0.7}
            maxScale={4}
            centerOnInit
            wheel={WHEEL_CONFIG}
          >
            <ZoomComponent>{floorplan}</ZoomComponent>
          </ZoomWrapper>
        ) : (
          <div className="map-surface-static">{floorplan}</div>
        )}
        <div className="map-controls">
          <Button
            variant="outline"
            size="icon"
            title="Zoom in"
            aria-label="Zoom in"
            disabled={!zoom}
            onClick={() => transform.current?.zoomIn(0.3)}
          >
            <Plus />
          </Button>
          <Button
            variant="outline"
            size="icon"
            title="Zoom out"
            aria-label="Zoom out"
            disabled={!zoom}
            onClick={() => transform.current?.zoomOut(0.3)}
          >
            <Minus />
          </Button>
          <Button
            variant="outline"
            size="icon"
            title="Reset view"
            aria-label="Reset view"
            disabled={!zoom}
            onClick={() => transform.current?.resetTransform()}
          >
            <RotateCcw />
          </Button>
          <Button
            variant="outline"
            size="icon"
            title="Fit map"
            aria-label="Fit map"
            disabled={!zoom}
            onClick={() => transform.current?.centerView(1)}
          >
            <Expand />
          </Button>
          <Button
            variant={showWalkways ? "default" : "outline"}
            size="icon"
            title="Show walkways"
            aria-label="Show walkways"
            aria-pressed={showWalkways}
            onClick={() => setShowWalkways((v) => !v)}
          >
            <Footprints />
          </Button>
        </div>
      </div>
      <div className="map-legend">
        {LEGEND.map(([color, label]) => (
          <span key={label}>
            <i style={{ background: color }} />
            {label}
          </span>
        ))}
        <span>
          <i
            style={{
              background: "transparent",
              borderTop: "3px dashed var(--primary, #16a34a)",
              height: 0,
              alignSelf: "center",
            }}
          />
          Walking route
        </span>
      </div>
    </div>
  );
});

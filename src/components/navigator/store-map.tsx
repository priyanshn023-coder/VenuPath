import { useEffect, useId, useRef } from "react";
import {
  TransformComponent,
  TransformWrapper,
  type ReactZoomPanPinchRef,
} from "react-zoom-pan-pinch";
import { Expand, Minus, Navigation, Plus, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getLocation, type StoreLayout } from "@/data/store-layout";
import { orderRouteProducts, routePoints } from "@/data/navigation";
import type { Product } from "@/data/products";
import { useNavigator } from "@/context/navigator-context";

type ShelfLocation = { aisle: number; shelf: number };

function aisleClass(aisle: number) {
  if (aisle === 1) return "produce";
  if (aisle === 3) return "dairy";
  if (aisle === 4) return "beverages";
  if (aisle === 6) return "bakery";
  if (aisle === 7) return "frozen";
  if (aisle >= 8 && aisle <= 10) return "care";
  return "grocery";
}

function Floorplan({
  layout,
  products,
  onShelf,
  onAisle,
  selectedShelf,
  selectedAisle,
  mini = false,
}: {
  layout: StoreLayout;
  products: Product[];
  onShelf?: (aisle: number, shelf: number) => void;
  onAisle?: (aisle: number) => void;
  selectedShelf?: ShelfLocation | null;
  selectedAisle?: number | null;
  mini?: boolean;
}) {
  const points = products.length ? routePoints(products, layout) : [];
  const routeOrder = products.length ? orderRouteProducts(products, layout) : [];
  const routeArrowId = `store-route-arrow-${useId().replace(/:/g, "")}`;
  const floorGridId = `store-floor-grid-${useId().replace(/:/g, "")}`;

  return (
    <svg
      className="store-svg"
      viewBox={`0 0 ${layout.store.width} ${layout.store.height}`}
      role={mini && !onShelf && !onAisle ? "img" : "group"}
      aria-label={`Interactive ${layout.store.name} map with ${layout.aisles.length} aisles, shelves, checkout counters, and entrance-to-product routes`}
    >
      <title>{`${layout.store.name} floor plan`}</title>
      <desc>
        Select an aisle or shelf to inspect its products. Highlighted numbered markers show
        destinations connected by the suggested route.
      </desc>
      <defs>
        <pattern id={floorGridId} width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" className="map-floor-grid" />
        </pattern>
        <marker
          id={routeArrowId}
          markerWidth="8"
          markerHeight="8"
          refX="6"
          refY="4"
          orient="auto"
          markerUnits="strokeWidth"
        >
          <path d="M0,0 L8,4 L0,8 Z" className="map-route-arrow" />
        </marker>
      </defs>
      <rect x="18" y="18" width="764" height="560" rx="18" className="map-store-shell" />
      <rect x="22" y="22" width="756" height="552" rx="16" fill={`url(#${floorGridId})`} />
      <rect x="30" y="29" width="740" height="38" rx="9" className="map-title-band" />
      <text x="49" y="53" className="map-store-title">
        {layout.store.name}
      </text>
      <text x="750" y="52" textAnchor="end" className="map-floor-label">
        GROUND FLOOR · {layout.aisles.length} AISLES
      </text>

      <rect
        x="33"
        y="70"
        width="734"
        height="184"
        rx="12"
        className="map-department-zone fresh-zone"
      />
      <rect
        x="33"
        y="299"
        width="734"
        height="190"
        rx="12"
        className="map-department-zone home-zone"
      />
      <rect x="33" y="258" width="734" height="34" rx="8" className="map-walkway" />
      <text x="400" y="279" className="map-walkway-label">
        MAIN WALKWAY
      </text>
      <rect x="33" y="464" width="734" height="31" rx="8" className="map-walkway" />
      <text x="400" y="484" className="map-walkway-label">
        FRONT WALKWAY
      </text>

      {layout.aisles.map((aisle) => {
        const categoryClass = aisleClass(aisle.id);
        const labelY = aisle.y < 200 ? aisle.y - 27 : aisle.y - 25;
        const aisleIsSelected = selectedAisle === aisle.id;

        return (
          <g
            key={aisle.id}
            className={`map-aisle-group ${aisleIsSelected ? "aisle-active" : ""}`}
            onClick={() => onAisle?.(aisle.id)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onAisle?.(aisle.id);
              }
            }}
            role={onAisle ? "button" : undefined}
            tabIndex={onAisle ? 0 : undefined}
            aria-label={`Select aisle ${aisle.id}, ${aisle.name}`}
            aria-pressed={onAisle ? aisleIsSelected : undefined}
          >
            <rect
              x={aisle.x - 5}
              y={aisle.y - 4}
              width="78"
              height="148"
              rx="9"
              className={`map-rack ${categoryClass}`}
            />
            <rect
              x={aisle.x - 4}
              y={labelY}
              width="76"
              height="18"
              rx="6"
              className={`map-aisle-tag ${categoryClass}`}
            />
            <text x={aisle.x + 34} y={labelY + 12} className="map-aisle-number">
              AISLE {String(aisle.id).padStart(2, "0")}
            </text>
            <text x={aisle.x + 34} y={aisle.y - 4} className="map-aisle-name">
              {aisle.name}
            </text>
          </g>
        );
      })}

      {layout.shelves.map((shelf) => {
        const shelfSelected =
          selectedShelf?.aisle === shelf.aisle && selectedShelf.shelf === shelf.shelf;
        const isDestination = products.some(
          (product) => product.aisle === shelf.aisle && product.shelf === shelf.shelf,
        );
        const categoryClass = aisleClass(shelf.aisle);

        return (
          <g
            key={shelf.id}
            className={`map-shelf-group ${
              onShelf ? "map-shelf-interactive" : ""
            } ${shelfSelected ? "shelf-active" : ""}`}
            onClick={() => onShelf?.(shelf.aisle, shelf.shelf)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onShelf?.(shelf.aisle, shelf.shelf);
              }
            }}
            role={onShelf ? "button" : undefined}
            tabIndex={onShelf ? 0 : undefined}
            aria-label={`Aisle ${shelf.aisle}, shelf ${shelf.shelf}${
              isDestination ? ", route destination" : ""
            }`}
            aria-pressed={onShelf ? shelfSelected : undefined}
          >
            <rect
              x={shelf.x}
              y={shelf.y}
              width={shelf.width}
              height={shelf.height}
              rx="5"
              className={`map-shelf ${categoryClass} ${
                isDestination ? "destination-shelf" : ""
              } ${shelfSelected ? "selected-shelf" : ""}`}
            />
            {!mini && (
              <>
                {[0, 1, 2, 3].map((slot) => (
                  <rect
                    key={slot}
                    x={shelf.x + 6 + slot * 14}
                    y={shelf.y + 7}
                    width="9"
                    height="20"
                    rx="2"
                    className={`map-stock-slot ${categoryClass}`}
                  />
                ))}
                <rect
                  x={shelf.x + 24}
                  y={shelf.y + 11}
                  width="20"
                  height="13"
                  rx="4"
                  className="map-shelf-code-bg"
                />
                <text x={shelf.x + 34} y={shelf.y + 20} className="map-shelf-code">
                  S{shelf.shelf}
                </text>
              </>
            )}
          </g>
        );
      })}

      {points.length > 1 && (
        <path
          d={points.map((point, index) => `${index ? "L" : "M"}${point.x},${point.y}`).join(" ")}
          className="map-route"
          markerEnd={`url(#${routeArrowId})`}
        />
      )}

      <g className="map-service-zone">
        <rect x="130" y="511" width="106" height="37" rx="8" className="map-baskets-zone" />
        <text x="183" y="534" className="map-service-label">
          BASKETS
        </text>
        {[0, 1, 2, 3].map((index) => (
          <g key={index}>
            <rect
              x={286 + index * 93}
              y="510"
              width="72"
              height="39"
              rx="8"
              className="map-checkout"
            />
            <text x={322 + index * 93} y="533" className="map-service-label">
              BILL {String(index + 1).padStart(2, "0")}
            </text>
          </g>
        ))}
      </g>

      <g className="map-entrance-marker">
        <circle
          cx={layout.store.entrance.x}
          cy={layout.store.entrance.y}
          r="14"
          className="map-entry-halo"
        />
        <circle
          cx={layout.store.entrance.x}
          cy={layout.store.entrance.y}
          r="8"
          className="map-entry-core"
        />
        <text
          x={layout.store.entrance.x}
          y={layout.store.entrance.y + 41}
          className="map-terminal-label"
        >
          ENTRANCE
        </text>
      </g>
      <g className="map-exit-marker">
        <circle cx={layout.store.exit.x} cy={layout.store.exit.y} r="9" className="map-exit-core" />
        <text x={layout.store.exit.x} y={layout.store.exit.y + 41} className="map-terminal-label">
          EXIT
        </text>
      </g>

      {routeOrder.map((stop, index) => {
        const product = products.find((item) => item.id === stop.id);
        if (!product) return null;
        const location = getLocation(product.aisle, product.shelf, layout.shelves);
        return (
          <g key={product.id} className="map-destination-marker">
            <circle cx={location.x} cy={location.y} r="18" className="map-marker-halo" />
            <circle cx={location.x} cy={location.y} r="12" className="map-marker" />
            <text x={location.x} y={location.y + 4} className="map-number">
              {index + 1}
            </text>
            <title>{`${product.name} — Aisle ${product.aisle}, Shelf ${product.shelf}`}</title>
          </g>
        );
      })}
    </svg>
  );
}

export function StoreMap({
  products = [],
  mini = false,
  onShelf,
  onAisle,
  selectedShelf,
  selectedAisle,
  focusOnSelection = true,
}: {
  products?: Product[];
  mini?: boolean;
  onShelf?: (aisle: number, shelf: number) => void;
  onAisle?: (aisle: number) => void;
  selectedShelf?: ShelfLocation | null;
  selectedAisle?: number | null;
  focusOnSelection?: boolean;
}) {
  const { layout } = useNavigator();
  const transform = useRef<ReactZoomPanPinchRef>(null);
  const selectedShelfAisle = selectedShelf?.aisle;
  const selectedShelfNumber = selectedShelf?.shelf;

  useEffect(() => {
    if (mini || !focusOnSelection) return;
    const aisle = selectedAisle ? layout.aisles.find((item) => item.id === selectedAisle) : null;
    const target =
      selectedShelfAisle && selectedShelfNumber
        ? getLocation(selectedShelfAisle, selectedShelfNumber, layout.shelves)
        : aisle
          ? { x: aisle.x + aisle.width / 2, y: aisle.y + aisle.height / 2 }
          : products.length === 1 && products[0]
            ? getLocation(products[0].aisle, products[0].shelf, layout.shelves)
            : null;
    if (!target) return;

    const timer = setTimeout(() => {
      const wrapper = transform.current?.instance.wrapperComponent;
      if (!wrapper) return;
      const width = wrapper.clientWidth;
      const height = wrapper.clientHeight;
      const fit = Math.min(width / layout.store.width, height / layout.store.height);
      const scale = 1;
      const left = (width - layout.store.width * fit) / 2;
      const top = (height - layout.store.height * fit) / 2;
      transform.current?.setTransform(
        width / 2 - (left + target.x * fit) * scale,
        height * 0.38 - (top + target.y * fit) * scale,
        scale,
        400,
      );
    }, 180);

    return () => clearTimeout(timer);
  }, [
    focusOnSelection,
    layout,
    mini,
    products,
    selectedAisle,
    selectedShelfAisle,
    selectedShelfNumber,
  ]);

  if (mini) {
    return (
      <Floorplan
        layout={layout}
        products={products}
        mini
        {...(onShelf ? { onShelf } : {})}
        {...(onAisle ? { onAisle } : {})}
        selectedShelf={selectedShelf ?? null}
        selectedAisle={selectedAisle ?? null}
      />
    );
  }

  return (
    <div className="map-tool">
      <div className="map-topbar">
        <span className="map-topbar-title">
          <Navigation size={16} />
          Store floor plan
        </span>
        <span className="map-topbar-meta">
          {products.length
            ? `${products.length} destination${products.length === 1 ? "" : "s"}`
            : "Ground floor"}{" "}
          · {layout.aisles.length} aisles
        </span>
      </div>
      <div className="map-surface">
        <TransformWrapper
          ref={transform}
          initialScale={0.9}
          minScale={0.55}
          maxScale={3}
          centerOnInit
          wheel={{ step: 0.05 }}
        >
          <TransformComponent>
            <Floorplan
              layout={layout}
              products={products}
              {...(onShelf ? { onShelf } : {})}
              {...(onAisle ? { onAisle } : {})}
              selectedShelf={selectedShelf ?? null}
              selectedAisle={selectedAisle ?? null}
            />
          </TransformComponent>
        </TransformWrapper>
        <div className="map-controls" aria-label="Map controls">
          <Button
            variant="outline"
            size="icon"
            title="Zoom in"
            aria-label="Zoom in"
            onClick={() => transform.current?.zoomIn(0.2)}
          >
            <Plus />
          </Button>
          <Button
            variant="outline"
            size="icon"
            title="Zoom out"
            aria-label="Zoom out"
            onClick={() => transform.current?.zoomOut(0.2)}
          >
            <Minus />
          </Button>
          <Button
            variant="outline"
            size="icon"
            title="Reset map"
            aria-label="Reset map"
            onClick={() => transform.current?.resetTransform()}
          >
            <RotateCcw />
          </Button>
          <Button
            variant="outline"
            size="icon"
            title="Fit map"
            aria-label="Fit map"
            onClick={() => transform.current?.centerView(0.9)}
          >
            <Expand />
          </Button>
        </div>
      </div>
      <div className="map-legend" aria-label="Map legend">
        <span>
          <i className="legend-fresh" />
          Fresh & dairy
        </span>
        <span>
          <i className="legend-grocery" />
          Grocery & bakery
        </span>
        <span>
          <i className="legend-care" />
          Home & personal care
        </span>
        <span>
          <i className="legend-frozen" />
          Frozen
        </span>
        <span>
          <i className="legend-destination" />
          Route destination
        </span>
        <span>
          <i className="legend-entrance" />
          Entrance
        </span>
      </div>
    </div>
  );
}

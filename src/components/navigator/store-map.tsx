import { useEffect, useId, useRef, useState } from "react";
import {
  TransformComponent,
  TransformWrapper,
  type ReactZoomPanPinchRef,
} from "react-zoom-pan-pinch";
import {
  Box,
  Compass,
  Expand,
  Layers3,
  LocateFixed,
  Minus,
  Navigation,
  Plus,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { getLocation, type StoreLayout } from "@/data/store-layout";
import { getRouteMetrics, orderRouteProducts, routePoints } from "@/data/navigation";
import type { Product } from "@/data/products";
import { useNavigator } from "@/context/navigator-context";
import { searchProducts } from "@/services/mock-data";

type ShelfLocation = { aisle: number; shelf: number };
export type MapDestination = { id: string; label: string; x: number; y: number };

const serviceDestinations: MapDestination[] = [
  { id: "bulk-food", label: "Bulk food", x: 850, y: 100 },
  { id: "toys", label: "Toys", x: 850, y: 220 },
  { id: "washroom", label: "Washroom", x: 850, y: 470 },
  { id: "changing-room", label: "Changing room", x: 850, y: 350 },
  ...[0, 1, 2, 3].map((index) => ({
    id: `counter-${index + 1}`,
    label: `Counter ${index + 1}`,
    x: 322 + index * 93,
    y: 529,
  })),
];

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
  selectedDestination,
  onDestination,
  is3d = false,
  mini = false,
}: {
  layout: StoreLayout;
  products: Product[];
  onShelf?: (aisle: number, shelf: number) => void;
  onAisle?: (aisle: number) => void;
  onDestination?: (destination: MapDestination) => void;
  selectedShelf?: ShelfLocation | null;
  selectedAisle?: number | null;
  selectedDestination?: MapDestination | null;
  is3d?: boolean;
  mini?: boolean;
}) {
  const points = products.length ? routePoints(products, layout) : [];
  const routeOrder = products.length ? orderRouteProducts(products, layout) : [];
  const routeArrowId = `store-route-arrow-${useId().replace(/:/g, "")}`;
  const floorGridId = `store-floor-grid-${useId().replace(/:/g, "")}`;

  return (
    <svg
      className={`store-svg ${is3d ? "store-svg-3d" : ""}`}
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
      <rect x="18" y="18" width="864" height="560" rx="18" className="map-store-shell" />
      <rect x="22" y="22" width="856" height="552" rx="16" fill={`url(#${floorGridId})`} />
      <rect x="30" y="29" width="840" height="38" rx="9" className="map-title-band" />
      <text x="49" y="53" className="map-store-title">
        {layout.store.name}
      </text>
      <text x="850" y="52" textAnchor="end" className="map-floor-label">
        GROUND FLOOR · {layout.aisles.length} AISLES
      </text>

      <rect
        x="33"
        y="70"
        width="834"
        height="184"
        rx="12"
        className="map-department-zone fresh-zone"
      />
      <rect
        x="33"
        y="299"
        width="834"
        height="190"
        rx="12"
        className="map-department-zone home-zone"
      />
      <rect x="33" y="258" width="834" height="34" rx="8" className="map-walkway" />
      <text x="400" y="279" className="map-walkway-label">
        MAIN WALKWAY
      </text>
      <rect x="33" y="464" width="834" height="31" rx="8" className="map-walkway" />
      <text x="400" y="484" className="map-walkway-label">
        FRONT WALKWAY
      </text>

      {layout.aisles.map((aisle) => {
        const categoryClass = aisleClass(aisle.id);
        const labelY = aisle.y < 200 ? aisle.y - 27 : aisle.y - 25;
        const aisleIsSelected = selectedAisle === aisle.id;

        return (
          <g key={aisle.id} className={`map-aisle-group ${aisleIsSelected ? "aisle-active" : ""}`}>
            {is3d && (
              <polygon
                points={`${aisle.x - 5},${aisle.y + 144} ${aisle.x + 73},${aisle.y + 144} ${aisle.x + 85},${aisle.y + 156} ${aisle.x + 7},${aisle.y + 156}`}
                className={`map-rack-depth ${categoryClass}`}
              />
            )}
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
            {is3d && (
              <>
                <polygon
                  points={`${shelf.x},${shelf.y + shelf.height} ${shelf.x + shelf.width},${shelf.y + shelf.height} ${shelf.x + shelf.width + 9},${shelf.y + shelf.height + 10} ${shelf.x + 9},${shelf.y + shelf.height + 10}`}
                  className={`map-shelf-depth-front ${categoryClass}`}
                />
                <polygon
                  points={`${shelf.x + shelf.width},${shelf.y} ${shelf.x + shelf.width + 9},${shelf.y + 10} ${shelf.x + shelf.width + 9},${shelf.y + shelf.height + 10} ${shelf.x + shelf.width},${shelf.y + shelf.height}`}
                  className={`map-shelf-depth-side ${categoryClass}`}
                />
              </>
            )}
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
      {layout.aisles.map((aisle) => {
        const labelY = aisle.y < 200 ? aisle.y - 27 : aisle.y - 25;
        return (
          <g
            key={`aisle-selector-${aisle.id}`}
            className={`map-aisle-selector ${selectedAisle === aisle.id ? "active" : ""}`}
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
            aria-pressed={onAisle ? selectedAisle === aisle.id : undefined}
          >
            <rect
              x={aisle.x - 4}
              y={labelY}
              width="76"
              height="18"
              rx="6"
              className={`map-aisle-tag ${aisleClass(aisle.id)}`}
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

      {(selectedDestination || points.length > 1) && (
        <path
          d={(selectedDestination
            ? [
                layout.store.entrance,
                { x: layout.store.entrance.x, y: layout.frontWalkway },
                { x: layout.store.entrance.x + 48, y: layout.frontWalkway },
                ...(selectedDestination.y < layout.middleWalkway
                  ? [
                      { x: layout.store.entrance.x + 48, y: layout.middleWalkway },
                      { x: selectedDestination.x, y: layout.middleWalkway },
                    ]
                  : [{ x: selectedDestination.x, y: layout.frontWalkway }]),
                selectedDestination,
              ]
            : points
          )
            .map((point, index) => `${index ? "L" : "M"}${point.x},${point.y}`)
            .join(" ")}
          className="map-route"
          markerEnd={`url(#${routeArrowId})`}
        />
      )}

      <g className="map-service-zone">
        <rect x="130" y="511" width="106" height="37" rx="8" className="map-baskets-zone" />
        <text x="183" y="534" className="map-service-label">
          BASKETS
        </text>
        {[0, 1, 2, 3].map((index) => {
          const destination = serviceDestinations[index + 4];
          if (!destination) return null;
          return (
            <g
              key={destination.id}
              className={`map-service-point ${selectedDestination?.id === destination.id ? "selected" : ""}`}
              onClick={() => onDestination?.(destination)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onDestination?.(destination);
                }
              }}
              role={onDestination ? "button" : undefined}
              tabIndex={onDestination ? 0 : undefined}
              aria-label={`Navigate to ${destination.label}`}
            >
              {is3d && (
                <polygon
                  points={`${286 + index * 93},549 ${358 + index * 93},549 ${367 + index * 93},558 ${295 + index * 93},558`}
                  className="map-checkout-depth"
                />
              )}
              <rect
                x={286 + index * 93}
                y="510"
                width="72"
                height="39"
                rx="8"
                className="map-checkout"
              />
              <text x={destination.x} y="533" className="map-service-label">
                BILL {String(index + 1).padStart(2, "0")}
              </text>
            </g>
          );
        })}
      </g>
      {serviceDestinations.slice(0, 4).map((destination) => (
        <g
          key={destination.id}
          className={`map-landmark ${selectedDestination?.id === destination.id ? "selected" : ""}`}
          onClick={() => onDestination?.(destination)}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              onDestination?.(destination);
            }
          }}
          role={onDestination ? "button" : undefined}
          tabIndex={onDestination ? 0 : undefined}
          aria-label={`Navigate to ${destination.label}`}
        >
          <rect
            x={destination.x - 20}
            y={destination.y - 15}
            width="40"
            height="30"
            fill="transparent"
            pointerEvents="all"
          />
          <circle cx={destination.x} cy={destination.y} r="13" className="map-landmark-marker" />
          <g
            transform={`translate(${destination.x} ${destination.y})`}
            className="map-landmark-icon"
            aria-hidden="true"
          >
            {destination.id === "bulk-food" && (
              <>
                <path d="M-5 -5h10l-1 10h-8zM-3 -5l1-2h4l1 2" />
                <circle cx="-2" cy="0" r=".65" />
                <circle cx="1" cy="2" r=".65" />
                <circle cx="3" cy="-1" r=".65" />
              </>
            )}
            {destination.id === "toys" && (
              <>
                <path d="M-6 1h5v5h-5zM1-5h5v5H1zM1 2h5v4H1z" />
                <circle cx="-3.5" cy="-3.5" r="1.5" />
              </>
            )}
            {destination.id === "washroom" && (
              <>
                <circle cx="-3" cy="-5" r="1.3" />
                <circle cx="3" cy="-5" r="1.3" />
                <path d="M-3-3v4l-2 4m2-4 2 4m4-8v4l-2 4m2-4 2 4M0-3v6" />
              </>
            )}
            {destination.id === "changing-room" && (
              <path d="M0-6a1.4 1.4 0 1 0 1.4 1.4M1-4.6-5 0h10zM-4 2v3h8V2" />
            )}
          </g>
          {is3d && (
            <>
              <polygon
                points={`${destination.x - 5},${destination.y + 4} ${destination.x + 5},${destination.y + 4} ${destination.x + 8},${destination.y + 8} ${destination.x - 2},${destination.y + 8}`}
                className="map-landmark-depth"
              />
              <polygon
                points={`${destination.x + 5},${destination.y - 5} ${destination.x + 8},${destination.y - 1} ${destination.x + 8},${destination.y + 8} ${destination.x + 5},${destination.y + 4}`}
                className="map-landmark-depth-side"
              />
              <rect
                x={destination.x - 5}
                y={destination.y - 5}
                width="10"
                height="9"
                rx="1"
                className="map-landmark-cube"
              />
            </>
          )}
          <text x={destination.x - 15} y={destination.y + 3} className="map-landmark-label">
            {destination.label}
          </text>
        </g>
      ))}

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
        <circle
          cx={layout.store.entrance.x + 25}
          cy={layout.store.entrance.y}
          r="13"
          className="map-user-halo"
        />
        <circle
          cx={layout.store.entrance.x + 25}
          cy={layout.store.entrance.y}
          r="6"
          className="map-user-core"
        />
        <text
          x={layout.store.entrance.x}
          y={layout.store.entrance.y + 41}
          className="map-terminal-label"
        >
          YOU ARE HERE · ENTRANCE
        </text>
      </g>
      <g
        className="map-exit-marker map-landmark"
        onClick={() => onDestination?.({ id: "exit", label: "Exit", ...layout.store.exit })}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onDestination?.({ id: "exit", label: "Exit", ...layout.store.exit });
          }
        }}
        role={onDestination ? "button" : undefined}
        tabIndex={onDestination ? 0 : undefined}
        aria-label="Navigate to store exit"
      >
        <rect
          x={layout.store.exit.x - 28}
          y={layout.store.exit.y - 14}
          width="56"
          height="62"
          fill="transparent"
          pointerEvents="all"
        />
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
  selectedDestination,
  onDestination,
  onProductSelect,
  focusOnSelection = true,
}: {
  products?: Product[];
  mini?: boolean;
  onShelf?: (aisle: number, shelf: number) => void;
  onAisle?: (aisle: number) => void;
  onDestination?: (destination: MapDestination) => void;
  onProductSelect?: (productId: string) => void;
  selectedShelf?: ShelfLocation | null;
  selectedAisle?: number | null;
  selectedDestination?: MapDestination | null;
  focusOnSelection?: boolean;
}) {
  const { layout, products: catalogProducts } = useNavigator();
  const transform = useRef<ReactZoomPanPinchRef>(null);
  const [fullScreen, setFullScreen] = useState(false);
  const [mapMode, setMapMode] = useState<"2D" | "3D">("2D");
  const [rotation, setRotation] = useState(0);
  const [layer, setLayer] = useState<"standard" | "departments" | "navigation">("standard");
  const [section, setSection] = useState("all");
  const [mapQuery, setMapQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const mapSuggestions = mapQuery.trim()
    ? searchProducts(catalogProducts, mapQuery).slice(0, 5)
    : [];
  useEffect(() => {
    if (!fullScreen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFullScreen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [fullScreen]);
  const selectedShelfAisle = selectedShelf?.aisle;
  const selectedShelfNumber = selectedShelf?.shelf;
  const routeMetrics = getRouteMetrics(products, layout);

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
    <div className={`map-tool ${fullScreen ? "map-tool-fullscreen" : ""}`}>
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
        <div className="map-inline-view-toggle" role="group" aria-label="Map view mode">
          <button
            type="button"
            className={mapMode === "2D" ? "active" : ""}
            aria-pressed={mapMode === "2D"}
            onClick={() => setMapMode("2D")}
          >
            2D
          </button>
          <button
            type="button"
            className={mapMode === "3D" ? "active" : ""}
            aria-pressed={mapMode === "3D"}
            onClick={() => setMapMode("3D")}
          >
            <Box aria-hidden="true" /> 3D
          </button>
        </div>
      </div>
      <div
        className={`map-surface ${fullScreen ? "is-fullscreen" : ""} ${mapMode === "3D" ? "is-3d" : ""}`}
        data-layer={layer}
        data-rotation={rotation}
      >
        {fullScreen && (
          <div className="map-fullscreen-topbar">
            <div className="map-fullscreen-brand">
              <span>
                <Navigation />
              </span>
              <div>
                <strong>DMart Navigator</strong>
                <small>Indoor store map</small>
              </div>
            </div>
            <div className="map-fullscreen-search-wrap">
              <Search aria-hidden="true" />
              <input
                aria-label="Search products in the full-screen map"
                placeholder="Search products or brands"
                value={mapQuery}
                onFocus={() => setShowSuggestions(true)}
                onChange={(event) => {
                  setMapQuery(event.target.value);
                  setShowSuggestions(true);
                }}
              />
              {mapQuery && (
                <button type="button" aria-label="Clear map search" onClick={() => setMapQuery("")}>
                  <X />
                </button>
              )}
              {showSuggestions && mapQuery && (
                <div className="map-fullscreen-suggestions" role="listbox">
                  {mapSuggestions.length ? (
                    mapSuggestions.map((item) => (
                      <button
                        type="button"
                        role="option"
                        key={item.id}
                        onClick={() => {
                          if (onProductSelect) onProductSelect(item.id);
                          else onShelf?.(item.aisle, item.shelf);
                          setMapQuery("");
                          setShowSuggestions(false);
                        }}
                      >
                        <img src={item.image} alt="" />
                        <span>
                          <strong>{item.name}</strong>
                          <small>
                            Aisle {item.aisle} · Shelf {item.shelf}
                          </small>
                        </span>
                      </button>
                    ))
                  ) : (
                    <p>No products found</p>
                  )}
                </div>
              )}
            </div>
            <label className="map-fullscreen-section">
              <span>SECTION</span>
              <select
                aria-label="Select store section"
                value={section}
                onChange={(event) => {
                  setSection(event.target.value);
                  const aisleId = Number(event.target.value);
                  onAisle?.(aisleId || 0);
                }}
              >
                <option value="all">All sections</option>
                {layout.aisles.map((aisle) => (
                  <option value={aisle.id} key={aisle.id}>
                    Aisle {String(aisle.id).padStart(2, "0")} · {aisle.name}
                  </option>
                ))}
              </select>
            </label>
            <div className="map-fullscreen-view-toggle" role="group" aria-label="Map view mode">
              <button
                type="button"
                className={mapMode === "2D" ? "active" : ""}
                onClick={() => setMapMode("2D")}
              >
                2D
              </button>
              <button
                type="button"
                className={mapMode === "3D" ? "active" : ""}
                onClick={() => setMapMode("3D")}
              >
                <Box /> 3D
              </button>
            </div>
            <button
              type="button"
              className="map-fullscreen-control"
              aria-label={`Map layers: ${layer}`}
              title={`Map layers: ${layer}; click to change`}
              onClick={() =>
                setLayer((current) =>
                  current === "standard"
                    ? "departments"
                    : current === "departments"
                      ? "navigation"
                      : "standard",
                )
              }
            >
              <Layers3 />
              <span>
                {layer === "standard" ? "Map" : layer === "departments" ? "Sections" : "Route"}
              </span>
            </button>
            <button
              type="button"
              className="map-fullscreen-control"
              aria-label="Recenter to current location"
              title="Recenter to current location"
              onClick={() => {
                transform.current?.resetTransform(500);
                setRotation(0);
              }}
            >
              <LocateFixed />
              <span>Recenter</span>
            </button>
            <button
              type="button"
              className="map-fullscreen-exit"
              aria-label="Exit full-screen map"
              onClick={() => setFullScreen(false)}
            >
              <X />
              <span>Exit</span>
            </button>
          </div>
        )}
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
              {...(onDestination ? { onDestination } : {})}
              selectedShelf={selectedShelf ?? null}
              selectedAisle={selectedAisle ?? null}
              selectedDestination={selectedDestination ?? null}
              is3d={mapMode === "3D"}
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
            title="Recenter to current location"
            aria-label="Recenter to current location"
            onClick={() => {
              transform.current?.resetTransform(500);
              setRotation(0);
            }}
          >
            <LocateFixed />
          </Button>
          <Button
            variant="outline"
            size="icon"
            title={`Rotate map · ${rotation}°`}
            aria-label="Rotate map"
            onClick={() => setRotation((current) => (current + 90) % 360)}
          >
            <Compass />
          </Button>
          <Button
            variant="outline"
            size="icon"
            title={fullScreen ? "Exit full-screen map" : "Enter full-screen map"}
            aria-label={fullScreen ? "Exit full-screen map" : "Enter full-screen map"}
            onClick={() => setFullScreen((current) => !current)}
          >
            {fullScreen ? <X /> : <Expand />}
          </Button>
        </div>
        {fullScreen && (
          <div className="map-fullscreen-destination">
            <span className="map-fullscreen-destination-icon">
              <Navigation />
            </span>
            <div className="map-fullscreen-destination-copy">
              <small>{products.length ? "ROUTE TO DESTINATION" : "YOUR STORE MAP"}</small>
              <strong>{products.length ? products[0]?.name : layout.store.name}</strong>
              <span>
                {products.length
                  ? `Aisle ${products[0]?.aisle} · Shelf ${products[0]?.shelf}`
                  : `${layout.aisles.length} aisles · Ground floor`}
              </span>
            </div>
            <div className="map-fullscreen-destination-metrics">
              <strong>{routeMetrics.distanceMeters} m</strong>
              <span>≈ {routeMetrics.durationMinutes} min walk</span>
            </div>
            <span className="map-fullscreen-location-chip">
              <i /> You are here · Entrance
            </span>
          </div>
        )}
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

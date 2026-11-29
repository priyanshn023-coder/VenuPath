import { useEffect, useMemo, useRef, useState } from "react";
import {
  TransformWrapper,
  TransformComponent,
  type ReactZoomPanPinchRef,
} from "react-zoom-pan-pinch";
import { Plus, Minus, RotateCcw, Expand, Navigation, Footprints } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  aisles,
  shelves,
  store,
  getLocation,
  frame,
  floor,
  entries,
  exits,
  bulkSections,
  toys,
  otherItems,
  amenities,
  counters,
  sideAisles,
  type Aisle,
  type Rect,
  type Fixture,
} from "@/data/store-layout";
import { routePoints, walkwaySegments } from "@/data/navigation";
import type { Product } from "@/data/products";

/* Palette taken from the DMart Vijay Nagar floor-plan image. The route / selection colours still
   follow the app theme (--primary) so the map matches the rest of the UI. */
const C = {
  frame: "#0e3a2c",
  grid: "#17503c",
  floor: "#f8f7ee",
  ink: "#14352a",
  wall: "#1f5b40",
  aisle: "#cfe9c8",
  aisleLine: "#2f6b4a",
  pink: "#fbc9de",
  pinkLine: "#d6568c",
  pinkDark: "#ec4899",
  yellow: "#fde68a",
  yellowLine: "#c79a1c",
  blue: "#dbe6f8",
  blueLine: "#6f89bb",
  white: "#ffffff",
};
const PRIMARY = "var(--primary, #16a34a)";

const CSS = `
.dm-text{font-family:ui-rounded,"Nunito","Segoe UI",system-ui,sans-serif;font-weight:800;fill:${C.ink};text-anchor:middle;pointer-events:none;letter-spacing:.2px}
.dm-halo{paint-order:stroke;stroke:#eef9ea;stroke-width:4px;stroke-linejoin:round}
.dm-aisle{fill:${C.aisle};stroke:${C.aisleLine};stroke-width:3}
.dm-aisle.on{stroke:${PRIMARY};stroke-width:5}
.dm-div{stroke:${C.aisleLine};stroke-opacity:.35;stroke-width:1.5;stroke-dasharray:3 3;pointer-events:none}
.dm-hit{fill:transparent;outline:none}
.dm-hit.btn{cursor:pointer}
.dm-hit.btn:hover,.dm-hit.btn:focus-visible{fill:rgba(22,163,74,.22)}
.dm-route{fill:none;stroke:${PRIMARY};stroke-width:5;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:9 8;animation:dm-flow 1.1s linear infinite}
.dm-route-casing{fill:none;stroke:#fff;stroke-opacity:.9;stroke-width:10;stroke-linecap:round;stroke-linejoin:round}
.dm-pulse{fill:none;stroke:${PRIMARY};stroke-width:3;transform-box:fill-box;transform-origin:center;animation:dm-pulse 1.8s ease-out infinite}
@keyframes dm-flow{to{stroke-dashoffset:-34}}
@keyframes dm-pulse{from{transform:scale(.6);opacity:.9}to{transform:scale(1.9);opacity:0}}
@media (prefers-reduced-motion:reduce){.dm-route,.dm-pulse{animation:none}}
`;

const pad = (n: number) => String(n).padStart(2, "0");
const cx = (r: Rect) => r.x + r.width / 2;
const cy = (r: Rect) => r.y + r.height / 2;

/* ------------------------------------------------------------------- icons
   Small line icons drawn in a 24 x 24 box, placed with <Icon x y size>. */
function Icon({
  x,
  y,
  size,
  color = C.ink,
  children,
}: {
  x: number;
  y: number;
  size: number;
  color?: string;
  children: React.ReactNode;
}) {
  return (
    <g
      transform={`translate(${x} ${y}) scale(${size / 24})`}
      fill="none"
      stroke={color}
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      pointerEvents="none"
    >
      {children}
    </g>
  );
}
const Sack = () => (
  <>
    <path
      d="M8 3.5h8l-1.6 3.2c3 1.4 4.6 4.3 4.6 8 0 3.2-2 5.3-5.2 5.3H10.2C7 20 5 17.9 5 14.7c0-3.7 1.6-6.6 4.6-8z"
      fill="#fff4f8"
    />
    <path d="M8.5 6.7h7" />
    <circle cx="12" cy="14" r="2.2" />
  </>
);
const Cube = () => (
  <>
    <path d="M12 3l8 4v10l-8 4-8-4V7z" fill="#fff6c7" />
    <path d="M4 7l8 4 8-4M12 11v10M8 5l8 4" />
  </>
);
const Bear = () => (
  <>
    <circle cx="6" cy="6" r="3" fill="#fff4f8" />
    <circle cx="18" cy="6" r="3" fill="#fff4f8" />
    <circle cx="12" cy="13" r="8" fill="#fff4f8" />
    <ellipse cx="12" cy="15.5" rx="3.2" ry="2.4" />
    <circle cx="9" cy="11" r=".6" fill={C.ink} />
    <circle cx="15" cy="11" r=".6" fill={C.ink} />
    <path d="M12 14v1.3" />
  </>
);
const Register = () => (
  <>
    <rect x="8" y="3" width="8" height="5" rx="1" fill="#fff" />
    <path d="M4 12h16l-1.5 8h-13z" fill="#ffe3ee" />
    <path d="M4 12l2-4h12l2 4M8 15.5h.01M12 15.5h.01M16 15.5h.01" />
  </>
);
const Door = () => (
  <>
    <path d="M5 21V3h9l4 2v14l-4 2z" fill="#e6f4ea" />
    <path d="M14 3v18M11.5 12h.01" />
  </>
);
const Hanger = () => (
  <>
    <path
      d="M12 8.5a2.3 2.3 0 1 0-2.3-2.3M12 8.5v2.5L3 18.5c-.8.7-.3 1.5.6 1.5h16.8c.9 0 1.4-.8.6-1.5L12 11"
      fill="#fff"
    />
  </>
);
const Cart = () => (
  <>
    <path d="M2 3.5h3l2.6 11.5h10.8l2.1-8.5H6.2" />
    <circle cx="9.5" cy="19.5" r="1.6" fill="#fff" />
    <circle cx="17" cy="19.5" r="1.6" fill="#fff" />
  </>
);

function Lines({
  lines,
  x,
  y,
  size,
  gap,
}: {
  lines: string[];
  x: number;
  y: number;
  size: number;
  gap: number;
}) {
  return (
    <text className="dm-text" x={x} fontSize={size}>
      {lines.map((l, i) => (
        <tspan key={i} x={x} y={y + i * gap}>
          {l}
        </tspan>
      ))}
    </text>
  );
}
const Arrow = ({ x, y, size = 9 }: { x: number; y: number; size?: number }) => (
  <path
    d={`M${x},${y - size} L${x + size * 1.15},${y} L${x},${y + size} Z`}
    fill={C.wall}
    pointerEvents="none"
  />
);

/* ---------------------------------------------------------------- aisles */
function AisleShape({
  a,
  selected,
  mini,
  onShelf,
  onAisle,
}: {
  a: Aisle;
  selected: Set<number>;
  mini: boolean;
  onShelf?: (aisle: number, shelf: number) => void;
  onAisle?: (aisle: number) => void;
}) {
  const vertical = a.orientation === "vertical";
  const bays = shelves.filter((s) => s.aisle === a.id);
  const active = bays.some((s) => selected.has(s.shelf));
  const press = (shelf: number) => (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onShelf?.(a.id, shelf);
    }
  };
  return (
    <g>
      <title>{`Aisle ${pad(a.id)} · ${a.name}`}</title>
      <rect
        className={`dm-aisle${active ? " on" : ""}`}
        x={a.x}
        y={a.y}
        width={a.width}
        height={a.height}
        rx={vertical ? 14 : 12}
        role={onAisle ? "button" : undefined}
        tabIndex={onAisle ? 0 : undefined}
        aria-label={`Select aisle ${a.id}, ${a.name}`}
        onClick={() => onAisle?.(a.id)}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onAisle?.(a.id);
          }
        }}
      />
      {bays.map(
        (s) =>
          selected.has(s.shelf) && (
            <rect
              key={`on-${s.id}`}
              x={s.x + 3}
              y={s.y + 3}
              width={s.width - 6}
              height={s.height - 6}
              rx={7}
              fill={PRIMARY}
              fillOpacity={0.9}
              pointerEvents="none"
            />
          ),
      )}
      {bays
        .slice(1)
        .map((s) =>
          vertical ? (
            <line
              key={`d-${s.id}`}
              className="dm-div"
              x1={s.x + 6}
              x2={s.x + s.width - 6}
              y1={s.y}
              y2={s.y}
            />
          ) : (
            <line
              key={`d-${s.id}`}
              className="dm-div"
              x1={s.x}
              x2={s.x}
              y1={s.y + 6}
              y2={s.y + s.height - 6}
            />
          ),
        )}
      {!mini &&
        bays.map((s) => (
          <text
            key={`n-${s.id}`}
            className="dm-text"
            fontSize={9}
            opacity={0.55}
            x={vertical ? s.x + 10 : s.x + 9}
            y={vertical ? s.y + s.height / 2 + 3 : s.y + 12}
          >
            {s.shelf}
          </text>
        ))}
      {bays.map((s) => (
        <rect
          key={`h-${s.id}`}
          className={`dm-hit${onShelf ? " btn" : ""}`}
          x={s.x}
          y={s.y}
          width={s.width}
          height={s.height}
          rx={8}
          role={onShelf ? "button" : undefined}
          tabIndex={onShelf ? 0 : undefined}
          aria-label={`Aisle ${a.id} Shelf ${s.shelf}, ${a.name}`}
          onClick={(event) => {
            event.stopPropagation();
            onShelf?.(a.id, s.shelf);
          }}
          onKeyDown={press(s.shelf)}
        />
      ))}
      <text
        className="dm-text dm-halo"
        fontSize={vertical ? 18 : 19}
        x={cx(a)}
        y={cy(a) + 6.5}
        transform={vertical ? `rotate(-90 ${cx(a)} ${cy(a)})` : undefined}
      >{`AISLE ${pad(a.id)}`}</text>
    </g>
  );
}

/* ------------------------------------------------------- other floor blocks */
function Tile({
  r,
  fill,
  stroke,
  rx = 14,
  children,
}: {
  r: Rect;
  fill: string;
  stroke: string;
  rx?: number;
  children?: React.ReactNode;
}) {
  return (
    <g>
      <rect
        x={r.x}
        y={r.y}
        width={r.width}
        height={r.height}
        rx={rx}
        fill={fill}
        stroke={stroke}
        strokeWidth={3}
      />
      {children}
    </g>
  );
}
const BulkFood = ({ f }: { f: Fixture }) => (
  <Tile r={f} fill={C.pink} stroke={C.pinkLine} rx={12}>
    <Icon x={f.x + 12} y={f.y + 20} size={44}>
      <Sack />
    </Icon>
    <Lines lines={f.lines} x={f.x + 117} y={f.y + 38} size={21} gap={23} />
    <title>{f.lines.join(" ")}</title>
  </Tile>
);
const OtherItems = ({ f }: { f: Fixture }) => (
  <Tile r={f} fill={C.yellow} stroke={C.yellowLine} rx={10}>
    <Icon x={cx(f) - 15} y={f.y + 10} size={30}>
      <Cube />
    </Icon>
    <Lines lines={f.lines.slice(0, 2)} x={cx(f)} y={f.y + 58} size={16} gap={20} />
    <text className="dm-text" x={cx(f)} y={f.y + 58 + 44} fontSize={21}>
      {f.lines[2]}
    </text>
    <title>{`Other items ${f.lines[2]}`}</title>
  </Tile>
);
function Washroom({ f }: { f: Fixture }) {
  const mx = cx(f) - 20,
    wx = cx(f) + 20,
    top = f.y + 66;
  return (
    <Tile r={f} fill={C.blue} stroke={C.blueLine} rx={26}>
      <g fill={C.ink} pointerEvents="none">
        <circle cx={mx} cy={top} r={6} />
        <rect x={mx - 8} y={top + 10} width={16} height={26} rx={5} />
        <rect x={mx - 6} y={top + 36} width={5} height={18} rx={2} />
        <rect x={mx + 1} y={top + 36} width={5} height={18} rx={2} />
        <circle cx={wx} cy={top} r={6} />
        <path d={`M${wx},${top + 10} h0 l11,30 h-22 z`} />
        <rect x={wx - 5} y={top + 38} width={4} height={16} rx={2} />
        <rect x={wx + 1} y={top + 38} width={4} height={16} rx={2} />
      </g>
      <line x1={cx(f)} x2={cx(f)} y1={top - 8} y2={top + 56} stroke={C.ink} strokeWidth={2} />
      <Lines lines={f.lines} x={cx(f)} y={f.y + 156} size={17} gap={19} />
      <title>Washroom</title>
    </Tile>
  );
}
const ChangingRoom = ({ f }: { f: Fixture }) => (
  <Tile r={f} fill={C.blue} stroke={C.blueLine} rx={18}>
    <Icon x={cx(f) - 15} y={f.y + 13} size={30}>
      <Hanger />
    </Icon>
    <Lines lines={f.lines} x={cx(f)} y={f.y + 61} size={16} gap={19} />
    <title>Changing room</title>
  </Tile>
);

function SideAisle({ s }: { s: (typeof sideAisles)[number] }) {
  const vertical = s.orientation === "vertical";
  const mx = cx(s),
    my = cy(s);
  return (
    <g>
      <rect
        x={s.x}
        y={s.y}
        width={s.width}
        height={s.height}
        rx={Math.min(s.width, s.height) / 2}
        fill={C.wall}
      />
      {vertical ? (
        <text
          className="dm-text"
          fill="#fff"
          style={{ fill: "#fff" }}
          fontSize={19}
          x={mx}
          y={my + 7}
          transform={`rotate(-90 ${mx} ${my})`}
        >
          {s.label}
        </text>
      ) : s.width > 600 ? (
        <>
          <line
            x1={mx - 200}
            x2={mx - 100}
            y1={my}
            y2={my}
            stroke="#fff"
            strokeOpacity={0.8}
            strokeWidth={2}
          />
          <line
            x1={mx + 100}
            x2={mx + 200}
            y1={my}
            y2={my}
            stroke="#fff"
            strokeOpacity={0.8}
            strokeWidth={2}
          />
          <text className="dm-text" style={{ fill: "#fff" }} fontSize={23} x={mx} y={my + 8}>
            {s.label}
          </text>
        </>
      ) : (
        <text className="dm-text" style={{ fill: "#fff" }} fontSize={21} x={mx} y={my + 7}>
          {s.label}
        </text>
      )}
      <title>{s.label}</title>
    </g>
  );
}

function CounterBlock({ c }: { c: (typeof counters)[number] }) {
  return (
    <Tile r={c} fill="#ffe3ee" stroke={C.pinkLine} rx={16}>
      <Icon x={c.x + 14} y={c.y + 7} size={30}>
        <Register />
      </Icon>
      <text
        className="dm-text"
        style={{ textAnchor: "start" }}
        fontSize={14.5}
        x={c.x + 52}
        y={c.y + 29}
      >
        {c.label}
      </text>
      {Array.from({ length: c.registers }, (_, i) => {
        const x = c.x + 16 + i * 42;
        return (
          <g key={i} pointerEvents="none">
            <rect
              x={x}
              y={c.y + 44}
              width={34}
              height={34}
              rx={6}
              fill={C.pinkDark}
              stroke="#be185d"
              strokeWidth={2}
            />
            <rect x={x + 5} y={c.y + 49} width={24} height={9} rx={2} fill="#fbcfe8" />
            <path
              d={`M${x + 8},${c.y + 67} h18`}
              stroke="#fbcfe8"
              strokeWidth={3}
              strokeLinecap="round"
            />
          </g>
        );
      })}
      <title>{`${c.label} · billing`}</title>
    </Tile>
  );
}

function DoorTile({ d, entry }: { d: (typeof entries)[number]; entry?: boolean }) {
  return (
    <Tile r={d} fill="#f2f9ec" stroke={C.wall} rx={entry ? 16 : 12}>
      {entry && (
        <Icon x={d.x + 14} y={cy(d) - 15} size={30}>
          <Door />
        </Icon>
      )}
      <text
        className="dm-text"
        style={{ textAnchor: "start" }}
        fontSize={entry ? 17.5 : 13.5}
        x={entry ? d.x + 48 : d.x + 8}
        y={cy(d) + (entry ? 7 : 5.5)}
      >
        {d.label}
      </text>
      <Arrow x={d.x + d.width - (entry ? 17 : 15)} y={cy(d)} size={entry ? 8 : 6} />
      <title>{entry ? "Store entry" : d.label}</title>
    </Tile>
  );
}

/* --------------------------------------------------------------- floor plan */
function Floorplan({
  products,
  onShelf,
  onAisle,
  selectedShelf,
  selectedAisle,
  mini = false,
  showWalkways = false,
}: {
  products: Product[];
  onShelf?: (aisle: number, shelf: number) => void;
  onAisle?: (aisle: number) => void;
  selectedShelf?: { aisle: number; shelf: number } | null;
  selectedAisle?: number | null;
  mini?: boolean;
  showWalkways?: boolean;
}) {
  const points = products.length ? routePoints(products) : [];
  const walkways = useMemo(() => (showWalkways ? walkwaySegments() : []), [showWalkways]);
  const selectedByAisle = useMemo(() => {
    const m = new Map<number, Set<number>>();
    for (const p of products) m.set(p.aisle, (m.get(p.aisle) ?? new Set<number>()).add(p.shelf));
    if (selectedShelf) {
      m.set(
        selectedShelf.aisle,
        (m.get(selectedShelf.aisle) ?? new Set<number>()).add(selectedShelf.shelf),
      );
    }
    if (selectedAisle) {
      m.set(
        selectedAisle,
        new Set(shelves.filter((s) => s.aisle === selectedAisle).map((s) => s.shelf)),
      );
    }
    return m;
  }, [products, selectedAisle, selectedShelf]);
  const none = useMemo(() => new Set<number>(), []);

  return (
    <svg
      className="store-svg"
      viewBox={`0 0 ${store.width} ${store.height}`}
      role="img"
      aria-label="Interactive DMart Vijay Nagar floor plan with 28 aisles, bulk food, other items, checkout counters and product locations"
    >
      <style>{CSS}</style>
      <defs>
        <pattern id="dm-grid" width="36" height="36" patternUnits="userSpaceOnUse">
          <path d="M36 0H0V36" fill="none" stroke={C.grid} strokeWidth="1" />
        </pattern>
      </defs>

      {/* frame + header */}
      <rect x={0} y={0} width={store.width} height={store.height} fill={C.frame} />
      <rect x={0} y={0} width={store.width} height={store.height} fill="url(#dm-grid)" />
      <rect
        x={frame.x}
        y={frame.y}
        width={frame.width}
        height={frame.height}
        rx={48}
        fill="none"
        stroke="#e8efe4"
        strokeWidth={3}
      />
      <Icon x={76} y={32} size={50} color="#fff">
        <Cart />
      </Icon>
      <text
        x={143}
        y={66}
        fontSize={33}
        fontWeight={800}
        fill="#fff"
        fontFamily='ui-rounded,"Nunito","Segoe UI",system-ui,sans-serif'
      >
        {store.name}
      </text>
      <text
        x={1598}
        y={63}
        fontSize={17}
        fontWeight={700}
        fill="#cfe3d3"
        textAnchor="end"
        letterSpacing={2.5}
        fontFamily='ui-rounded,"Nunito","Segoe UI",system-ui,sans-serif'
      >
        GROUND FLOOR • STORE LAYOUT
      </text>

      {/* floor */}
      <rect
        x={floor.x}
        y={floor.y}
        width={floor.width}
        height={floor.height}
        rx={26}
        fill={C.floor}
      />

      {showWalkways && (
        <g
          pointerEvents="none"
          stroke={C.aisleLine}
          strokeOpacity={0.16}
          strokeWidth={14}
          strokeLinecap="round"
        >
          {walkways.map((w, i) => (
            <line key={i} x1={w.x1} y1={w.y1} x2={w.x2} y2={w.y2} />
          ))}
        </g>
      )}

      {sideAisles.map((s) => (
        <SideAisle key={s.id} s={s} />
      ))}
      {entries.map((d) => (
        <DoorTile key={d.id} d={d} entry />
      ))}
      {bulkSections.map((f) => (
        <BulkFood key={f.id} f={f} />
      ))}
      <Tile r={toys} fill={C.pink} stroke={C.pinkLine} rx={34}>
        <Icon x={cx(toys) - 28} y={toys.y + 36} size={56}>
          <Bear />
        </Icon>
        <Lines lines={toys.lines} x={cx(toys)} y={toys.y + 120} size={21} gap={25} />
        <title>Toys section</title>
      </Tile>
      {otherItems.map((f) => (
        <OtherItems key={f.id} f={f} />
      ))}
      {amenities.map((f) =>
        f.kind === "washroom" ? <Washroom key={f.id} f={f} /> : <ChangingRoom key={f.id} f={f} />,
      )}
      {aisles.map((a) => (
        <AisleShape
          key={a.id}
          a={a}
          selected={selectedByAisle.get(a.id) ?? none}
          mini={mini}
          {...(onShelf ? { onShelf } : {})}
          {...(onAisle ? { onAisle } : {})}
        />
      ))}
      {counters.map((c) => (
        <CounterBlock key={c.id} c={c} />
      ))}
      {exits.map((d) => (
        <DoorTile key={d.id} d={d} />
      ))}

      {/* walking route */}
      {points.length > 1 && (
        <>
          <path
            d={points.map((p, i) => `${i ? "L" : "M"}${p.x},${p.y}`).join(" ")}
            className="dm-route-casing"
          />
          <path
            d={points.map((p, i) => `${i ? "L" : "M"}${p.x},${p.y}`).join(" ")}
            className="dm-route"
          />
        </>
      )}

      {/* you are here */}
      <circle className="dm-pulse" cx={store.entrance.x} cy={store.entrance.y} r={13} />
      <circle
        cx={store.entrance.x}
        cy={store.entrance.y}
        r={11}
        fill="#f59e0b"
        stroke="#fff"
        strokeWidth={3.5}
      >
        <title>Start here – store entrance</title>
      </circle>

      {/* product markers */}
      {products.map((p, i) => {
        const l = getLocation(p.aisle, p.shelf);
        return (
          <g key={p.id}>
            <circle cx={l.x} cy={l.y} r={14} fill={PRIMARY} stroke="#fff" strokeWidth={3.5} />
            <text
              className="dm-text"
              style={{ fill: "var(--primary-foreground, #fff)" }}
              x={l.x}
              y={l.y + 4.5}
              fontSize={13}
            >
              {i + 1}
            </text>
            <title>{`${p.name} — Aisle ${p.aisle}, Shelf ${p.shelf}`}</title>
          </g>
        );
      })}
    </svg>
  );
}

/* --------------------------------------------------------------- map widget */
export function StoreMap({
  products = [],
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
  const [showWalkways, setShowWalkways] = useState(false);

  // With exactly one product, zoom in on its shelf.
  useEffect(() => {
    if (mini || products.length !== 1) return;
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
      transform.current?.setTransform(
        width / 2 - (left + location.x * fit) * scale,
        height / 2 - (top + location.y * fit) * scale,
        scale,
        400,
      );
    }, 150);
    return () => clearTimeout(timer);
  }, [products, mini]);

  if (mini) {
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

  const legend: [string, string][] = [
    [C.aisle, "Aisles 01–28"],
    [C.pink, "Bulk food & toys"],
    [C.yellow, "Other items"],
    [C.blue, "Washroom & changing"],
    [C.pinkDark, "Billing counters"],
    ["var(--primary, #16a34a)", "Selected shelf"],
    ["#f59e0b", "Entrance"],
  ];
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
        <TransformWrapper
          ref={transform}
          initialScale={1}
          minScale={0.7}
          maxScale={4}
          centerOnInit
          wheel={{ step: 0.04 }}
        >
          <TransformComponent>
            <Floorplan
              products={products}
              showWalkways={showWalkways}
              {...(onShelf ? { onShelf } : {})}
              {...(onAisle ? { onAisle } : {})}
              selectedShelf={selectedShelf ?? null}
              selectedAisle={selectedAisle ?? null}
            />
          </TransformComponent>
        </TransformWrapper>
        <div className="map-controls">
          <Button
            variant="outline"
            size="icon"
            title="Zoom in"
            aria-label="Zoom in"
            onClick={() => transform.current?.zoomIn(0.3)}
          >
            <Plus />
          </Button>
          <Button
            variant="outline"
            size="icon"
            title="Zoom out"
            aria-label="Zoom out"
            onClick={() => transform.current?.zoomOut(0.3)}
          >
            <Minus />
          </Button>
          <Button
            variant="outline"
            size="icon"
            title="Reset view"
            aria-label="Reset view"
            onClick={() => transform.current?.resetTransform()}
          >
            <RotateCcw />
          </Button>
          <Button
            variant="outline"
            size="icon"
            title="Fit map"
            aria-label="Fit map"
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
        {legend.map(([color, label]) => (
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
}

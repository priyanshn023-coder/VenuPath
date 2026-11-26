import { useEffect, useRef } from 'react';
import { TransformWrapper, TransformComponent, type ReactZoomPanPinchRef } from 'react-zoom-pan-pinch';
import { Plus, Minus, RotateCcw, Expand, Navigation } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { aisles, shelves, store, getLocation } from '@/data/store-layout';
import { routePoints } from '@/data/navigation';
import type { Product } from '@/data/products';
function Floorplan({products,onShelf,mini=false}: {products:Product[];onShelf?:(aisle:number,shelf:number)=>void;mini?:boolean}) {
  const points = products.length ? routePoints(products) : [];
  return <svg className="store-svg" viewBox="0 0 800 610" role="img" aria-label="Interactive DMart floor plan with 12 aisles and product locations">
    <rect x="20" y="25" width="760" height="550" rx="9" fill="var(--card)" stroke="var(--border)" strokeWidth="3"/>
    <text x="400" y="62" className="map-aisle-label" fontSize="15">DMart Demo Store</text>
    {aisles.map(a => <g key={a.id}><text x={a.x+34} y={a.y-23} className="map-aisle-label">Aisle {String(a.id).padStart(2,'0')}</text><text x={a.x+34} y={a.y-9} className="map-label" style={{fontSize:7}}>{a.name}</text></g>)}
    {shelves.map(s => { const selected=products.some(p => p.aisle === s.aisle && p.shelf === s.shelf); return <g key={s.id} onClick={() => onShelf?.(s.aisle,s.shelf)} role={onShelf ? 'button' : undefined} tabIndex={onShelf ? 0 : undefined} aria-label={`Aisle ${s.aisle} Shelf ${s.shelf}`} onKeyDown={e => {if (e.key === 'Enter') onShelf?.(s.aisle,s.shelf);}}><rect x={s.x} y={s.y} width={s.width} height={s.height} rx="3" className={`map-shelf ${s.aisle === 1 || s.aisle === 3 ? 'fresh' : s.aisle === 7 ? 'frozen' : s.aisle >= 8 && s.aisle <= 10 ? 'care' : ''} ${selected ? 'selected' : ''}`}/>{!mini && <text x={s.x+34} y={s.y+22} className="map-label" fill={selected ? 'var(--primary-foreground)' : undefined}>S{s.shelf}</text>}</g>; })}
    <text x="400" y="279" className="map-label" fontSize="9">MAIN WALKWAY</text>
    {[0,1,2,3].map(i => <g key={i}><rect x={285+i*93} y="513" width="70" height="35" rx="4" fill="var(--muted)" stroke="var(--border)"/><text x={320+i*93} y="534" className="map-label">Billing {i+1}</text></g>)}
    <rect x="140" y="515" width="96" height="34" rx="4" fill="var(--map-grocery)"/><text x="188" y="536" className="map-label">Baskets</text>
    <path d={points.map((p,i) => `${i ? 'L' : 'M'}${p.x},${p.y}`).join(' ')} className="map-route"/>
    <circle cx={store.entrance.x} cy={store.entrance.y} r="12" fill="var(--secondary)" stroke="var(--card)" strokeWidth="3"/>
    <text x={store.entrance.x} y="591" className="map-aisle-label">↓ ENTRANCE</text><text x={store.exit.x} y="591" className="map-aisle-label">EXIT ↑</text>
    <circle cx={store.exit.x} cy={store.exit.y} r="7" fill="var(--muted-foreground)"/>
    {products.map((p,i) => {const l=getLocation(p.aisle,p.shelf);return <g key={p.id}><circle cx={l.x} cy={l.y} r="13" className="map-marker"/><text x={l.x} y={l.y+4} className="map-number">{i+1}</text><title>{`${p.name} — Aisle ${p.aisle}, Shelf ${p.shelf}`}</title></g>;})}
  </svg>;
}
export function StoreMap({ products=[],mini=false,onShelf }: { products?:Product[];mini?:boolean;onShelf?:(aisle:number,shelf:number)=>void }) {
  const transform=useRef<ReactZoomPanPinchRef>(null);
  useEffect(() => { if (mini || products.length !== 1) return; const p=products[0]; if (!p) return; const timer=setTimeout(() => { const location=getLocation(p.aisle,p.shelf); const wrapper=transform.current?.instance.wrapperComponent; if (!wrapper) return; const width=wrapper.clientWidth; const height=wrapper.clientHeight; const fit=Math.min(width/800,height/610); const scale=1.35; const left=(width-800*fit)/2; const top=(height-610*fit)/2; transform.current?.setTransform(width/2-(left+location.x*fit)*scale,height/2-(top+location.y*fit)*scale,scale,400); },150); return () => clearTimeout(timer); },[products,mini]);
  if(mini) return <Floorplan products={products} mini/>;
  return <div className="map-tool"><div className="map-topbar"><span className="flex items-center gap-2 font-semibold"><Navigation size={15} className="text-primary"/>Store floor plan</span><span className="text-[10px] text-muted-foreground">Ground floor · 12 aisles</span></div><div className="map-surface"><TransformWrapper ref={transform} initialScale={1} minScale={.7} maxScale={3} centerOnInit wheel={{step:.04}}><TransformComponent><Floorplan products={products} {...(onShelf ? {onShelf} : {})}/></TransformComponent></TransformWrapper><div className="map-controls"><Button variant="outline" size="icon" title="Zoom in" aria-label="Zoom in" onClick={() => transform.current?.zoomIn(.2)}><Plus/></Button><Button variant="outline" size="icon" title="Zoom out" aria-label="Zoom out" onClick={() => transform.current?.zoomOut(.2)}><Minus/></Button><Button variant="outline" size="icon" title="Reset view" aria-label="Reset view" onClick={() => transform.current?.resetTransform()}><RotateCcw/></Button><Button variant="outline" size="icon" title="Fit map" aria-label="Fit map" onClick={() => transform.current?.centerView(1)}><Expand/></Button></div></div><div className="map-legend"><span><i className="bg-map-fresh"/>Fresh & dairy</span><span><i className="bg-map-grocery"/>Grocery</span><span><i className="bg-map-care"/>Home & personal care</span><span><i className="bg-map-frozen"/>Frozen</span><span><i className="bg-primary"/>Selected shelf</span><span><i className="bg-secondary"/>Entrance</span></div></div>;
}
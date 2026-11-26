import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { initialProducts, type Product } from '@/data/products';
import { initialCategories, type Category } from '@/data/categories';
import { addListItem, updateQuantity, type ListItem } from '@/services/mock-data';
import { getLocation } from '@/data/store-layout';
import { toast } from 'sonner';
interface NavigatorState {
  products: Product[]; categories: Category[]; list: ListItem[]; user: string;
  addToList: (id: string) => void; removeFromList: (id: string) => void;
  setQuantity: (id: string, quantity: number) => void; toggleCompleted: (id: string) => void;
  saveProduct: (p: Product) => void; deleteProduct: (id: string) => void;
  saveCategory: (c: Category) => void; deleteCategory: (id: string) => void;
  setUser: (name: string, remember?: boolean) => void;
}
const NavigatorContext = createContext<NavigatorState | null>(null);
export function NavigatorProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState(initialProducts);
  const [categories, setCategories] = useState(initialCategories);
  const [list, setList] = useState<ListItem[]>([]);
  const [user,setUser] = useState('');
  const [rememberUser,setRememberUser] = useState(true);
  const [ready,setReady] = useState(false);
  useEffect(() => { try { const raw = localStorage.getItem('dmart-shopping-list'); if (raw) { const data: unknown = JSON.parse(raw); if (Array.isArray(data)) setList(data.filter((i): i is ListItem => typeof i === 'object' && i !== null && 'productId' in i && typeof i.productId === 'string' && 'quantity' in i && typeof i.quantity === 'number' && i.quantity >= 1 && 'completed' in i && typeof i.completed === 'boolean')); } setUser(localStorage.getItem('dmart-demo-user') ?? ''); } catch { /* A corrupt demo list starts empty. */ } setReady(true); },[]);
  useEffect(() => { if (ready) { localStorage.setItem('dmart-shopping-list',JSON.stringify(list)); if (rememberUser) localStorage.setItem('dmart-demo-user',user); else localStorage.removeItem('dmart-demo-user'); } },[list,user,ready,rememberUser]);
  const value: NavigatorState = { products,categories,list,user,setUser: (name,remember=true) => {setRememberUser(remember);setUser(name);},
    addToList: id => { setList(items => addListItem(items,id)); toast.success('Added to your shopping list'); },
    removeFromList: id => setList(items => items.filter(i => i.productId !== id)),
    setQuantity: (id,q) => setList(items => updateQuantity(items,id,q)),
    toggleCompleted: id => setList(items => items.map(i => i.productId === id ? {...i,completed: !i.completed} : i)),
    saveProduct: p => setProducts(items => { const product = {...p, coordinates: getLocation(p.aisle,p.shelf)}; return items.some(i => i.id === p.id) ? items.map(i => i.id === p.id ? product : i) : [...items,product]; }),
    deleteProduct: id => { setProducts(items => items.filter(i => i.id !== id)); setList(items => items.filter(i => i.productId !== id)); },
    saveCategory: c => setCategories(items => items.some(i => i.id === c.id) ? items.map(i => i.id === c.id ? c : i) : [...items,c]),
    deleteCategory: id => { if (products.some(p => p.category === id)) { toast.error('Reassign products before deleting this category'); return; } setCategories(items => items.filter(i => i.id !== id)); },
  };
  return <NavigatorContext.Provider value={value}>{children}</NavigatorContext.Provider>;
}
export function useNavigator() { const context = useContext(NavigatorContext); if (!context) throw new Error('Navigator provider is missing'); return context; }
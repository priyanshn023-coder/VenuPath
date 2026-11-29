import milk from "@/assets/milk.webp";
import flour from "@/assets/flour.webp";
import noodles from "@/assets/noodles.webp";
import oil from "@/assets/oil.webp";
import biscuits from "@/assets/biscuits.webp";
import produce from "@/assets/produce.webp";
import juice from "@/assets/juice.webp";
import toothpaste from "@/assets/toothpaste.webp";
import detergent from "@/assets/detergent.webp";
import bread from "@/assets/bread.webp";
import { getLocation } from "./store-layout";
export const images: Record<string, string> = {
  milk,
  flour,
  noodles,
  oil,
  biscuits,
  produce,
  juice,
  toothpaste,
  detergent,
  bread,
};
export interface Product {
  id: string;
  name: string;
  brand: string;
  category: string;
  price: number;
  size: string;
  aisle: number;
  shelf: number;
  imageKey: string;
  imagePath?: string | null;
  image: string;
  description: string;
  isActive: boolean;
  available: boolean;
  stockQuantity: number | null;
  coordinates: { x: number; y: number };
}
type ProductSeed = [string, string, string, number, string, number, number, string];
const seeds: ProductSeed[] = [
  ["Amul Taaza Milk", "Amul", "dairy", 28, "500 ml", 3, 2, "milk"],
  ["Aashirvaad Shudh Chakki Atta", "Aashirvaad", "grocery", 245, "5 kg", 5, 1, "flour"],
  ["Maggi 2-Minute Noodles", "Maggi", "snacks", 14, "70 g", 2, 3, "noodles"],
  ["Fortune Sunlite Oil", "Fortune", "grocery", 145, "1 L", 5, 3, "oil"],
  ["Parle-G Original Biscuits", "Parle", "snacks", 10, "100 g", 2, 2, "biscuits"],
  ["Tata Salt", "Tata", "grocery", 28, "1 kg", 5, 2, "flour"],
  ["Colgate Strong Teeth", "Colgate", "personal", 115, "200 g", 8, 1, "toothpaste"],
  ["Surf Excel Easy Wash", "Surf Excel", "home", 135, "1 kg", 9, 2, "detergent"],
  ["Fresh Red Apples", "Fresh", "produce", 150, "1 kg", 1, 1, "produce"],
  ["Britannia Daily Bread", "Britannia", "bakery", 45, "400 g", 6, 1, "bread"],
  ["Amul Butter", "Amul", "dairy", 60, "100 g", 3, 1, "milk"],
  ["Amul Masti Dahi", "Amul", "dairy", 35, "400 g", 3, 3, "milk"],
  ["Mother Dairy Paneer", "Mother Dairy", "dairy", 95, "200 g", 3, 4, "milk"],
  ["Amul Cheese Slices", "Amul", "dairy", 140, "200 g", 3, 2, "milk"],
  ["Nestle A+ Milk", "Nestle", "dairy", 78, "1 L", 3, 1, "milk"],
  ["Real Mixed Fruit Juice", "Dabur", "beverages", 110, "1 L", 4, 1, "juice"],
  ["Tropicana Orange Juice", "Tropicana", "beverages", 120, "1 L", 4, 2, "juice"],
  ["Coca-Cola", "Coca-Cola", "beverages", 40, "750 ml", 4, 3, "juice"],
  ["Bisleri Mineral Water", "Bisleri", "beverages", 20, "1 L", 4, 4, "juice"],
  ["Red Label Tea", "Brooke Bond", "beverages", 155, "250 g", 4, 1, "juice"],
  ["Nescafe Classic Coffee", "Nescafe", "beverages", 170, "50 g", 4, 2, "juice"],
  ["Lays Classic Salted", "Lays", "snacks", 20, "50 g", 2, 1, "biscuits"],
  ["Kurkure Masala Munch", "Kurkure", "snacks", 20, "80 g", 2, 2, "noodles"],
  ["Britannia Good Day", "Britannia", "snacks", 35, "200 g", 2, 4, "biscuits"],
  ["Sunfeast Dark Fantasy", "Sunfeast", "snacks", 40, "75 g", 2, 3, "biscuits"],
  ["Haldirams Aloo Bhujia", "Haldirams", "snacks", 55, "200 g", 2, 4, "noodles"],
  ["Fresh Bananas", "Fresh", "produce", 50, "6 pcs", 1, 2, "produce"],
  ["Fresh Tomatoes", "Fresh", "produce", 35, "1 kg", 1, 3, "produce"],
  ["Fresh Potatoes", "Fresh", "produce", 30, "1 kg", 1, 4, "produce"],
  ["Fresh Onions", "Fresh", "produce", 40, "1 kg", 1, 2, "produce"],
  ["Fresh Carrots", "Fresh", "produce", 65, "500 g", 1, 3, "produce"],
  ["India Gate Basmati Rice", "India Gate", "grocery", 185, "1 kg", 11, 1, "flour"],
  ["Tata Sampann Toor Dal", "Tata", "grocery", 165, "1 kg", 11, 2, "flour"],
  ["Organic Tattva Moong Dal", "Organic Tattva", "grocery", 145, "1 kg", 11, 3, "flour"],
  ["Madhur Sugar", "Madhur", "grocery", 55, "1 kg", 5, 4, "flour"],
  ["Saffola Gold Oil", "Saffola", "grocery", 175, "1 L", 5, 3, "oil"],
  ["Everest Turmeric Powder", "Everest", "grocery", 38, "100 g", 12, 1, "flour"],
  ["MDH Garam Masala", "MDH", "grocery", 80, "100 g", 12, 2, "flour"],
  ["Kissan Tomato Ketchup", "Kissan", "grocery", 110, "500 g", 12, 3, "juice"],
  ["Dove Beauty Bar", "Dove", "personal", 60, "100 g", 8, 2, "toothpaste"],
  ["Dettol Original Soap", "Dettol", "personal", 38, "125 g", 8, 3, "toothpaste"],
  ["Head & Shoulders Shampoo", "Head & Shoulders", "personal", 195, "180 ml", 8, 4, "toothpaste"],
  ["Ponds Face Wash", "Ponds", "personal", 120, "100 g", 8, 1, "toothpaste"],
  ["Pepsodent Germi Check", "Pepsodent", "personal", 90, "150 g", 8, 2, "toothpaste"],
  ["Vim Dishwash Liquid", "Vim", "home", 105, "500 ml", 9, 1, "detergent"],
  ["Harpic Toilet Cleaner", "Harpic", "home", 110, "500 ml", 9, 3, "detergent"],
  ["Lizol Floor Cleaner", "Lizol", "home", 125, "500 ml", 9, 4, "detergent"],
  ["Ariel Matic Detergent", "Ariel", "home", 240, "1 kg", 9, 2, "detergent"],
  ["Britannia Brown Bread", "Britannia", "bakery", 50, "400 g", 6, 2, "bread"],
  ["Modern Sweet Buns", "Modern", "bakery", 35, "4 pcs", 6, 3, "bread"],
  ["Britannia Fruit Cake", "Britannia", "bakery", 55, "150 g", 6, 4, "bread"],
  ["McCain French Fries", "McCain", "frozen", 125, "420 g", 7, 1, "produce"],
  ["Safal Green Peas", "Safal", "frozen", 85, "500 g", 7, 2, "produce"],
  ["Amul Vanilla Ice Cream", "Amul", "frozen", 220, "1 L", 7, 3, "milk"],
  ["ITC Chicken Nuggets", "ITC", "frozen", 220, "500 g", 7, 4, "produce"],
  ["Scotch-Brite Scrub Pad", "Scotch-Brite", "household", 30, "3 pcs", 10, 1, "detergent"],
  ["Milton Water Bottle", "Milton", "household", 180, "1 L", 10, 2, "juice"],
  ["Gala Cleaning Brush", "Gala", "household", 95, "1 pc", 10, 3, "detergent"],
  ["Prestige Fry Pan", "Prestige", "household", 650, "24 cm", 10, 4, "oil"],
  ["Catch Black Pepper", "Catch", "grocery", 75, "100 g", 12, 4, "flour"],
];
export const initialProducts: Product[] = seeds.map((s, i) => ({
  id: `p${i + 1}`,
  name: s[0],
  brand: s[1],
  category: s[2],
  price: s[3],
  size: s[4],
  aisle: s[5],
  shelf: s[6],
  imageKey: s[7],
  image: images[s[7]] ?? milk,
  description: `${s[0]} is an everyday essential from ${s[1]}. Check the store catalogue for current pricing, availability, and location. Product imagery is illustrative.`,
  isActive: true,
  available: i !== 53,
  stockQuantity: null,
  coordinates: getLocation(s[5], s[6]),
}));

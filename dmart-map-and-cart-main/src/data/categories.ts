export interface Category {
  id: string;
  name: string;
  icon: string;
  aisle: number;
  image: string;
}
export const initialCategories: Category[] = [
  { id: "grocery", name: "Grocery", icon: "Wheat", aisle: 5, image: "flour" },
  { id: "produce", name: "Fruits & Vegetables", icon: "Apple", aisle: 1, image: "produce" },
  { id: "dairy", name: "Dairy Products", icon: "Milk", aisle: 3, image: "milk" },
  { id: "beverages", name: "Beverages", icon: "CupSoda", aisle: 4, image: "juice" },
  { id: "snacks", name: "Snacks", icon: "Cookie", aisle: 2, image: "biscuits" },
  { id: "personal", name: "Personal Care", icon: "Sparkles", aisle: 8, image: "toothpaste" },
  { id: "home", name: "Home Care", icon: "SprayCan", aisle: 9, image: "detergent" },
  { id: "bakery", name: "Bakery", icon: "Croissant", aisle: 6, image: "bread" },
  { id: "household", name: "Household Items", icon: "CookingPot", aisle: 10, image: "detergent" },
  { id: "frozen", name: "Frozen Foods", icon: "Snowflake", aisle: 7, image: "produce" },
];

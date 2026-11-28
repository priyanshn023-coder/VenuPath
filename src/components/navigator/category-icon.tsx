import {
  Wheat,
  Apple,
  Milk,
  CupSoda,
  Cookie,
  Sparkles,
  SprayCan,
  Croissant,
  CookingPot,
  Snowflake,
} from "lucide-react";
export function CategoryIcon({ name }: { name: string }) {
  const icons = {
    Wheat,
    Apple,
    Milk,
    CupSoda,
    Cookie,
    Sparkles,
    SprayCan,
    Croissant,
    CookingPot,
    Snowflake,
  };
  const Icon = icons[name as keyof typeof icons] ?? Wheat;
  return <Icon />;
}

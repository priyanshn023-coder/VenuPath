import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { useNavigator } from "@/context/navigator-context";
import { images } from "@/data/products";
import { Breadcrumb } from "./breadcrumb";
import { CategoryIcon } from "./category-icon";

export function CategoriesView() {
  const { categories, products } = useNavigator();
  return (
    <>
      <Breadcrumb label="Categories" />
      <div className="title-row">
        <div>
          <h1 className="page-title">Explore our categories</h1>
          <p className="page-subtitle">From pantry staples to your daily favourites.</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
        {categories.map((c) => {
          const categoryProducts = products.filter(
            (product) => product.isActive && product.category === c.id,
          );
          const categoryImage =
            categoryProducts.find((product) => product.imagePath)?.image ??
            categoryProducts[0]?.image ??
            images[c.image];
          return (
            <Link
              key={c.id}
              to="/search"
              search={{ c: c.id }}
              className="flex flex-col items-center rounded-lg border bg-card p-7 text-center transition-colors hover:bg-accent"
            >
              <img
                src={categoryImage}
                alt=""
                width={381}
                height={381}
                loading="lazy"
                decoding="async"
                className="mb-4 h-24 w-24 rounded-lg object-cover"
              />
              <span className="mb-4 text-primary">
                <CategoryIcon name={c.icon} />
              </span>
              <h2 className="text-sm font-semibold">{c.name}</h2>
              <p className="mt-2 text-[11px] text-muted-foreground">
                {categoryProducts.length} products
                <ChevronRight size={12} className="ml-1 inline" />
              </p>
            </Link>
          );
        })}
      </div>
    </>
  );
}

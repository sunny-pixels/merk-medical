import type { CategoryId, Medicine } from "@/types/medicine";

export const SORT_OPTIONS = [
  { value: "relevance", label: "Relevance" },
  { value: "price-asc", label: "Rate: low to high" },
  { value: "price-desc", label: "Rate: high to low" },
  { value: "discount", label: "Highest discount" },
  { value: "name", label: "Name: A to Z" },
] as const;
export type SortValue = (typeof SORT_OPTIONS)[number]["value"];

export const PRICE_BUCKETS = [
  { id: "u25", label: "Under ₹25", test: (r: number) => r < 25 },
  { id: "25-75", label: "₹25 – ₹75", test: (r: number) => r >= 25 && r < 75 },
  { id: "75-150", label: "₹75 – ₹150", test: (r: number) => r >= 75 && r < 150 },
  { id: "150", label: "₹150 & above", test: (r: number) => r >= 150 },
] as const;

export interface CatalogueFilters {
  categories: CategoryId[];
  manufacturers: string[];
  inStockOnly: boolean;
  price: string | null;
  sort: SortValue;
  view: "grid" | "list";
}

export function applyFilters(list: Medicine[], f: CatalogueFilters, skip?: "categories" | "manufacturers"): Medicine[] {
  const bucket = PRICE_BUCKETS.find((b) => b.id === f.price);
  return list.filter(
    (m) =>
      (skip === "categories" || !f.categories.length || f.categories.includes(m.category)) &&
      (skip === "manufacturers" || !f.manufacturers.length || f.manufacturers.includes(m.manufacturer)) &&
      (!f.inStockOnly || m.stock !== "out_of_stock") &&
      (!bucket || bucket.test(m.rate)),
  );
}

"use client";

import { useRouter, useSearchParams } from "next/navigation";

interface FilterBarProps {
  type: "housing" | "item";
}

const housingCategories = [
  { value: "", label: "All" },
  { value: "sublease", label: "Sublease" },
  { value: "lease-transfer", label: "Lease Transfer" },
  { value: "roommate-search", label: "Roommate Search" },
];

const itemCategories = [
  { value: "", label: "All" },
  { value: "furniture", label: "Furniture" },
  { value: "electronics", label: "Electronics" },
  { value: "clothing", label: "Clothing" },
  { value: "kitchen", label: "Kitchen" },
  { value: "books", label: "Books" },
  { value: "free-stuff", label: "Free Stuff" },
  { value: "other", label: "Other" },
];

export function FilterBar({ type }: FilterBarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeCategory = searchParams.get("category") ?? "";

  const categories = type === "housing" ? housingCategories : itemCategories;

  const setCategory = (category: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (category) {
      params.set("category", category);
    } else {
      params.delete("category");
    }
    router.push(`?${params.toString()}`, { scroll: false });
  };

  return (
    <div className="px-space-7 py-space-5 border-b border-border-subtle">
      {/* Category tabs */}
      <div className="flex gap-space-6 border-b border-border-subtle mb-space-4">
        {categories.map((cat) => (
          <button
            key={cat.value}
            onClick={() => setCategory(cat.value)}
            className={`text-caption uppercase tracking-[1px] pb-space-3 -mb-px transition-colors ${
              activeCategory === cat.value
                ? "text-accent-cardinal border-b-2 border-accent-cardinal"
                : "text-text-tertiary hover:text-text-primary"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>
    </div>
  );
}

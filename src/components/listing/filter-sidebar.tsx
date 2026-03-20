"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { PriceRangeSlider } from "./price-range-slider";

// ---------------------------------------------------------------------------
// Types & Constants
// ---------------------------------------------------------------------------

interface FilterSidebarProps {
  type: "housing" | "item";
  prices?: number[];
}

const sortOptions = [
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
];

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

const spotTypes = [
  { value: "private", label: "Private" },
  { value: "shared", label: "Shared" },
  { value: "hall", label: "Hall" },
];

const genderOptions = [
  { value: "", label: "Any" },
  { value: "female", label: "Female" },
  { value: "male", label: "Male" },
];

const dietaryOptions = [
  { value: "", label: "Any" },
  { value: "vegetarian", label: "Vegetarian" },
  { value: "non-vegetarian", label: "Non-vegetarian" },
];

const conditionOptions = [
  { value: "new", label: "New" },
  { value: "like-new", label: "Like New" },
  { value: "good", label: "Good" },
  { value: "fair", label: "Fair" },
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Parse a comma-separated param into a Set */
function parseMulti(value: string | null): Set<string> {
  if (!value) return new Set();
  return new Set(value.split(",").filter(Boolean));
}

/** Count how many non-default filters are active */
function countActiveFilters(params: URLSearchParams, type: "housing" | "item"): number {
  let count = 0;
  if (params.get("sort") && params.get("sort") !== "newest") count++;
  if (params.get("category")) count++;
  if (params.get("priceMin")) count++;
  if (params.get("priceMax")) count++;
  if (type === "housing") {
    if (params.get("spotType")) count++;
    if (params.get("gender")) count++;
    if (params.get("dietary")) count++;
    if (params.get("furnished") === "true") count++;
    if (params.get("utilities") === "true") count++;
    if (params.get("parking") === "true") count++;
  }
  if (type === "item") {
    if (params.get("condition")) count++;
    if (params.get("free") === "true") count++;
  }
  return count;
}

// ---------------------------------------------------------------------------
// FilterSidebar (exported)
// ---------------------------------------------------------------------------

export function FilterSidebar({ type, prices = [] }: FilterSidebarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mobileOpen, setMobileOpen] = useState(false);

  const categories = type === "housing" ? housingCategories : itemCategories;

  // ---- Read current state from URL ----
  const activeSort = searchParams.get("sort") ?? "newest";
  const activeCategory = searchParams.get("category") ?? "";
  const priceMin = searchParams.get("priceMin") ?? "";
  const priceMax = searchParams.get("priceMax") ?? "";
  // housing-specific
  const activeSpotTypes = parseMulti(searchParams.get("spotType"));
  const activeGender = searchParams.get("gender") ?? "";
  const activeDietary = searchParams.get("dietary") ?? "";
  const activeFurnished = searchParams.get("furnished") === "true";
  const activeUtilities = searchParams.get("utilities") === "true";
  const activeParking = searchParams.get("parking") === "true";
  // item-specific
  const activeConditions = parseMulti(searchParams.get("condition"));
  const activeFree = searchParams.get("free") === "true";

  const activeCount = countActiveFilters(searchParams, type);

  // ---- Push URL helper ----
  const pushParams = useCallback(
    (mutate: (p: URLSearchParams) => void) => {
      const params = new URLSearchParams(searchParams.toString());
      mutate(params);
      router.push(`?${params.toString()}`, { scroll: false });
    },
    [router, searchParams]
  );

  // ---- Setters ----
  const setSort = (v: string) =>
    pushParams((p) => {
      if (v === "newest") p.delete("sort");
      else p.set("sort", v);
    });

  const setCategory = (v: string) =>
    pushParams((p) => {
      if (v) p.set("category", v);
      else p.delete("category");
    });

  const setPriceMin = (v: string) =>
    pushParams((p) => {
      if (v) p.set("priceMin", v);
      else p.delete("priceMin");
    });

  const setPriceMax = (v: string) =>
    pushParams((p) => {
      if (v) p.set("priceMax", v);
      else p.delete("priceMax");
    });

  const toggleMulti = (key: string, value: string, current: Set<string>) =>
    pushParams((p) => {
      const next = new Set(current);
      if (next.has(value)) next.delete(value);
      else next.add(value);
      if (next.size === 0) p.delete(key);
      else p.set(key, Array.from(next).join(","));
    });

  const setRadio = (key: string, value: string) =>
    pushParams((p) => {
      if (value) p.set(key, value);
      else p.delete(key);
    });

  const toggleBool = (key: string, current: boolean) =>
    pushParams((p) => {
      if (current) p.delete(key);
      else p.set(key, "true");
    });

  const clearAll = () => {
    router.push("?", { scroll: false });
    setMobileOpen(false);
  };

  // Lock body scroll when mobile panel is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  // ------------------------------------------------------------------
  // Reusable sub-components (local to this file)
  // ------------------------------------------------------------------

  const SectionLabel = ({ children }: { children: React.ReactNode }) => (
    <h3 className="text-caption uppercase tracking-[1.5px] text-text-tertiary mb-space-3">
      {children}
    </h3>
  );

  const Divider = () => <hr className="border-border-subtle my-space-5" />;

  // ------------------------------------------------------------------
  // Filter panel content (shared between desktop sidebar & mobile panel)
  // ------------------------------------------------------------------

  const filterContent = (
    <div className="flex flex-col gap-0">
      {/* Sort By */}
      <div>
        <SectionLabel>Sort By</SectionLabel>
        <div className="flex flex-col gap-space-2">
          {sortOptions.map((opt) => (
            <label key={opt.value} className="flex items-center gap-space-2 cursor-pointer">
              <input
                type="radio"
                name="sort"
                checked={activeSort === opt.value}
                onChange={() => setSort(opt.value)}
                className="accent-accent-cardinal w-[14px] h-[14px]"
              />
              <span className="text-small text-text-primary">{opt.label}</span>
            </label>
          ))}
        </div>
      </div>

      <Divider />

      {/* Category */}
      <div>
        <SectionLabel>Category</SectionLabel>
        <div className="flex flex-wrap gap-space-2">
          {categories.map((cat) => (
            <button
              key={cat.value}
              onClick={() => setCategory(cat.value)}
              className={`text-caption uppercase tracking-[1px] px-space-3 py-space-2 border transition-colors ${
                activeCategory === cat.value
                  ? "bg-accent-cardinal text-text-inverse border-accent-cardinal"
                  : "text-text-secondary border-border-default hover:border-border-strong"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      <Divider />

      {/* Price Range */}
      <div>
        <SectionLabel>Price Range</SectionLabel>
        {prices.length > 1 ? (
          <PriceRangeSlider
            prices={prices}
            min={priceMin ? Number(priceMin) : 0}
            max={priceMax ? Number(priceMax) : 0}
            onMinChange={setPriceMin}
            onMaxChange={setPriceMax}
          />
        ) : (
          <div className="flex gap-space-2 items-center">
            <input
              type="number"
              min={0}
              placeholder="Min"
              value={priceMin}
              onChange={(e) => setPriceMin(e.target.value)}
              className="w-full font-body text-body bg-surface-primary border border-border-default rounded-md px-space-3 py-space-2 text-text-primary placeholder:text-text-tertiary outline-none transition-colors focus:border-accent-cardinal"
            />
            <span className="text-text-tertiary text-small">&ndash;</span>
            <input
              type="number"
              min={0}
              placeholder="Max"
              value={priceMax}
              onChange={(e) => setPriceMax(e.target.value)}
              className="w-full font-body text-body bg-surface-primary border border-border-default rounded-md px-space-3 py-space-2 text-text-primary placeholder:text-text-tertiary outline-none transition-colors focus:border-accent-cardinal"
            />
          </div>
        )}
      </div>

      <Divider />

      {/* Housing-specific filters */}
      {type === "housing" && (
        <>
          {/* Room Type */}
          <div>
            <SectionLabel>Room Type</SectionLabel>
            <div className="flex flex-col gap-space-2">
              {spotTypes.map((opt) => (
                <label key={opt.value} className="flex items-center gap-space-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={activeSpotTypes.has(opt.value)}
                    onChange={() => toggleMulti("spotType", opt.value, activeSpotTypes)}
                    className="accent-accent-cardinal w-[14px] h-[14px]"
                  />
                  <span className="text-small text-text-primary">{opt.label}</span>
                </label>
              ))}
            </div>
          </div>

          <Divider />

          {/* Gender */}
          <div>
            <SectionLabel>Gender Preference</SectionLabel>
            <div className="flex flex-col gap-space-2">
              {genderOptions.map((opt) => (
                <label key={opt.value} className="flex items-center gap-space-2 cursor-pointer">
                  <input
                    type="radio"
                    name="gender"
                    checked={activeGender === opt.value}
                    onChange={() => setRadio("gender", opt.value)}
                    className="accent-accent-cardinal w-[14px] h-[14px]"
                  />
                  <span className="text-small text-text-primary">{opt.label}</span>
                </label>
              ))}
            </div>
          </div>

          <Divider />

          {/* Dietary */}
          <div>
            <SectionLabel>Dietary Preference</SectionLabel>
            <div className="flex flex-col gap-space-2">
              {dietaryOptions.map((opt) => (
                <label key={opt.value} className="flex items-center gap-space-2 cursor-pointer">
                  <input
                    type="radio"
                    name="dietary"
                    checked={activeDietary === opt.value}
                    onChange={() => setRadio("dietary", opt.value)}
                    className="accent-accent-cardinal w-[14px] h-[14px]"
                  />
                  <span className="text-small text-text-primary">{opt.label}</span>
                </label>
              ))}
            </div>
          </div>

          <Divider />

          {/* Toggle filters */}
          <div className="flex flex-col gap-space-3">
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-small text-text-primary">Furnished</span>
              <input
                type="checkbox"
                checked={activeFurnished}
                onChange={() => toggleBool("furnished", activeFurnished)}
                className="accent-accent-cardinal w-[14px] h-[14px]"
              />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-small text-text-primary">Utilities Included</span>
              <input
                type="checkbox"
                checked={activeUtilities}
                onChange={() => toggleBool("utilities", activeUtilities)}
                className="accent-accent-cardinal w-[14px] h-[14px]"
              />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-small text-text-primary">Parking Available</span>
              <input
                type="checkbox"
                checked={activeParking}
                onChange={() => toggleBool("parking", activeParking)}
                className="accent-accent-cardinal w-[14px] h-[14px]"
              />
            </label>
          </div>
        </>
      )}

      {/* Item-specific filters */}
      {type === "item" && (
        <>
          {/* Condition */}
          <div>
            <SectionLabel>Condition</SectionLabel>
            <div className="flex flex-col gap-space-2">
              {conditionOptions.map((opt) => (
                <label key={opt.value} className="flex items-center gap-space-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={activeConditions.has(opt.value)}
                    onChange={() => toggleMulti("condition", opt.value, activeConditions)}
                    className="accent-accent-cardinal w-[14px] h-[14px]"
                  />
                  <span className="text-small text-text-primary">{opt.label}</span>
                </label>
              ))}
            </div>
          </div>

          <Divider />

          {/* Free Items Only */}
          <label className="flex items-center justify-between cursor-pointer">
            <span className="text-small text-text-primary">Free Items Only</span>
            <input
              type="checkbox"
              checked={activeFree}
              onChange={() => toggleBool("free", activeFree)}
              className="accent-accent-cardinal w-[14px] h-[14px]"
            />
          </label>
        </>
      )}

      {/* Clear All */}
      {activeCount > 0 && (
        <>
          <Divider />
          <button
            onClick={clearAll}
            className="text-accent-cardinal text-small underline underline-offset-4 text-left cursor-pointer"
          >
            Clear All Filters
          </button>
        </>
      )}
    </div>
  );

  // ------------------------------------------------------------------
  // Render
  // ------------------------------------------------------------------

  return (
    <>
      {/* ==================== Mobile trigger button ==================== */}
      <div className="tablet:hidden px-space-7 py-space-4 border-b border-border-subtle">
        <button
          onClick={() => setMobileOpen(true)}
          className="flex items-center gap-space-2 text-caption uppercase tracking-[1.5px] text-text-primary border border-border-default px-space-4 py-space-2 cursor-pointer"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="4" y1="6" x2="20" y2="6" />
            <line x1="4" y1="12" x2="16" y2="12" />
            <line x1="4" y1="18" x2="12" y2="18" />
          </svg>
          Filters
          {activeCount > 0 && (
            <span className="bg-accent-cardinal text-text-inverse text-[9px] leading-none font-medium px-[6px] py-[3px] rounded-full min-w-[18px] text-center">
              {activeCount}
            </span>
          )}
        </button>
      </div>

      {/* ==================== Mobile slide-in panel ==================== */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 tablet:hidden">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-surface-overlay"
            onClick={() => setMobileOpen(false)}
          />

          {/* Panel */}
          <div className="absolute inset-y-0 left-0 w-[300px] max-w-[85vw] bg-surface-primary shadow-lg flex flex-col animate-slide-in">
            {/* Panel header */}
            <div className="flex items-center justify-between px-space-5 py-space-4 border-b border-border-subtle">
              <span className="text-caption uppercase tracking-[1.5px] text-text-tertiary">
                Filters
              </span>
              <button
                onClick={() => setMobileOpen(false)}
                className="text-text-secondary text-body cursor-pointer p-space-1"
                aria-label="Close filters"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            {/* Scrollable filter content */}
            <div className="flex-1 overflow-y-auto px-space-5 py-space-5">
              {filterContent}
            </div>

            {/* Apply button */}
            <div className="px-space-5 py-space-4 border-t border-border-subtle">
              <button
                onClick={() => setMobileOpen(false)}
                className="w-full bg-accent-cardinal text-text-inverse font-body text-caption uppercase tracking-[1.5px] px-space-5 py-space-3 transition-colors hover:bg-accent-cardinal-hover cursor-pointer"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== Desktop sidebar ==================== */}
      <aside className="hidden tablet:block w-[280px] shrink-0 sticky top-0 self-start max-h-screen overflow-y-auto border-r border-border-subtle bg-surface-elevated px-space-5 py-space-5">
        {filterContent}
      </aside>
    </>
  );
}

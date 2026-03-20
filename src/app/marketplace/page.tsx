import { Suspense } from "react";
import { getActiveListings, getAllPrices } from "@/lib/actions/listing-actions";
import type { ListingFilters } from "@/lib/actions/listing-actions";
import { ListingGrid } from "@/components/listing/listing-grid";
import { FilterSidebar } from "@/components/listing/filter-sidebar";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface MarketplaceProps {
  searchParams: Promise<ListingFilters>;
}

export default async function MarketplacePage({ searchParams }: MarketplaceProps) {
  const params = await searchParams;
  const [listings, prices] = await Promise.all([
    getActiveListings("item", params),
    getAllPrices("item"),
  ]);

  return (
    <div>
      <div className="px-space-7 pt-space-8">
        <h1 className="font-display text-[40px] leading-[1.05]">Marketplace</h1>
        <p className="text-body text-text-secondary mt-space-2">
          Furniture, electronics, and more from Lorenzo residents
        </p>
        <p className="text-caption text-text-tertiary tracking-[1px] mt-space-1">
          {listings.length} active listing{listings.length !== 1 ? "s" : ""}
        </p>
      </div>

      {/* Mobile filter trigger */}
      <Suspense fallback={null}>
        <div className="tablet:hidden">
          <FilterSidebar type="item" prices={prices} />
        </div>
      </Suspense>

      {/* Desktop: sidebar + grid layout */}
      <div className="flex">
        {/* Desktop sidebar */}
        <Suspense fallback={null}>
          <div className="hidden tablet:block">
            <FilterSidebar type="item" prices={prices} />
          </div>
        </Suspense>

        {/* Main content */}
        <div className="flex-1 min-w-0">
          {listings.length > 0 ? (
            <ListingGrid listings={listings} />
          ) : (
            <EmptyState
              title="No items listed"
              description="Try broadening your search or check back later."
              action={
                <Link href="/marketplace">
                  <Button variant="secondary">Clear filters</Button>
                </Link>
              }
            />
          )}
        </div>
      </div>
    </div>
  );
}

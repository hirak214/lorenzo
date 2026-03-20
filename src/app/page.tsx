import { Suspense } from "react";
import { getActiveListings, getAllPrices } from "@/lib/actions/listing-actions";
import type { ListingFilters } from "@/lib/actions/listing-actions";
import { ListingGrid } from "@/components/listing/listing-grid";
import { FilterSidebar } from "@/components/listing/filter-sidebar";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface HomeProps {
  searchParams: Promise<ListingFilters>;
}

export default async function Home({ searchParams }: HomeProps) {
  const params = await searchParams;
  const [listings, prices] = await Promise.all([
    getActiveListings("housing", params),
    getAllPrices("housing"),
  ]);

  return (
    <div>
      {/* Page header */}
      <div className="px-space-7 pt-space-8">
        <h1 className="font-display text-[40px] leading-[1.05] text-text-primary">
          Housing
        </h1>
        <p className="text-body text-text-secondary mt-space-2">
          Find your next home at Lorenzo
        </p>
        <p className="text-caption text-text-tertiary tracking-[1px] mt-space-1">
          {listings.length} active listing{listings.length !== 1 ? "s" : ""}
        </p>
      </div>

      {/* Mobile filter trigger (rendered inside FilterSidebar) */}
      <Suspense fallback={null}>
        <div className="tablet:hidden">
          <FilterSidebar type="housing" prices={prices} />
        </div>
      </Suspense>

      {/* Desktop: sidebar + grid layout */}
      <div className="flex">
        {/* Desktop sidebar */}
        <Suspense fallback={null}>
          <div className="hidden tablet:block">
            <FilterSidebar type="housing" prices={prices} />
          </div>
        </Suspense>

        {/* Main content */}
        <div className="flex-1 min-w-0">
          {listings.length > 0 ? (
            <ListingGrid listings={listings} />
          ) : (
            <EmptyState
              title="No listings found"
              description="Try broadening your search or check back later for new listings."
              action={
                <Link href="/">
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

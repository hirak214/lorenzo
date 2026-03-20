import { Suspense } from "react";
import { getActiveListings } from "@/lib/actions/listing-actions";
import { ListingGrid } from "@/components/listing/listing-grid";
import { FilterBar } from "@/components/listing/filter-bar";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface HomeProps {
  searchParams: Promise<{ category?: string }>;
}

export default async function Home({ searchParams }: HomeProps) {
  const params = await searchParams;
  const listings = await getActiveListings("housing", params.category);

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

      {/* Filters */}
      <Suspense fallback={null}>
        <FilterBar type="housing" />
      </Suspense>

      {/* Results */}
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
  );
}

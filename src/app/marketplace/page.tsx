import { Suspense } from "react";
import { getActiveListings } from "@/lib/actions/listing-actions";
import { ListingGrid } from "@/components/listing/listing-grid";
import { FilterBar } from "@/components/listing/filter-bar";
import { EmptyState } from "@/components/ui/empty-state";

interface MarketplaceProps {
  searchParams: Promise<{ category?: string }>;
}

export default async function MarketplacePage({ searchParams }: MarketplaceProps) {
  const params = await searchParams;
  const listings = await getActiveListings("item", params.category);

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

      <Suspense fallback={null}>
        <FilterBar type="item" />
      </Suspense>

      {listings.length > 0 ? (
        <ListingGrid listings={listings} />
      ) : (
        <EmptyState
          title="No items listed"
          description="Check back later or be the first to list something."
        />
      )}
    </div>
  );
}

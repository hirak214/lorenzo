import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";
import { getSavedListings } from "@/lib/actions/user-actions";
import { ListingGrid } from "@/components/listing/listing-grid";
import { EmptyState } from "@/components/ui/empty-state";

export default async function SavedPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/auth/signin");

  const listings = await getSavedListings();

  return (
    <div>
      <div className="px-space-7 pt-space-8">
        <h1 className="font-display text-[40px] leading-[1.05]">Saved</h1>
        <p className="text-body text-text-secondary mt-space-2">
          Listings you&apos;ve saved for later
        </p>
      </div>

      {listings.length > 0 ? (
        <ListingGrid listings={listings} />
      ) : (
        <EmptyState
          title="Nothing saved yet"
          description="Browse housing or marketplace listings and save the ones you like."
        />
      )}
    </div>
  );
}

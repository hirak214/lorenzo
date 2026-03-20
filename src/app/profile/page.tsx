import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";
import { getUserListings } from "@/lib/actions/user-actions";
import { connectDB } from "@/lib/db/connect";
import { User } from "@/lib/db/models/user";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ListingCard } from "@/components/listing/listing-card";
import Link from "next/link";

export default async function ProfilePage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) redirect("/auth/signin");

  await connectDB();
  const user = await User.findOne({ email: session.user.email }).lean();
  if (!user) redirect("/auth/signin");

  const listings = await getUserListings((user as any)._id.toString());

  return (
    <div className="px-space-7 py-space-8">
      {/* Profile header */}
      <div className="flex items-start gap-space-5 mb-space-8">
        <Avatar name={(user as any).name} image={(user as any).image} size="lg" />
        <div>
          <h1 className="font-display text-h2">{(user as any).name}</h1>
          <p className="text-small text-text-secondary">{(user as any).email}</p>
          {(user as any).unitNumber && (
            <p className="text-caption uppercase tracking-[1px] text-text-tertiary mt-space-1">
              Unit {(user as any).unitNumber}
              {(user as any).floor && ` · Floor ${(user as any).floor}`}
            </p>
          )}
          {(user as any).role === "resident" && (
            <Badge variant="success" className="mt-space-2">
              Verified Resident
            </Badge>
          )}
        </div>
      </div>

      {/* My listings */}
      <h2 className="font-display text-h3 mb-space-4">My Listings</h2>
      {listings.length > 0 ? (
        <div className="grid grid-cols-1 tablet:grid-cols-2 desktop:grid-cols-3 gap-space-5">
          {listings.map((listing: any) => (
            <div key={listing._id} className="relative">
              <ListingCard listing={{ ...listing, author: user }} />
              <div className="flex gap-space-2 mt-space-2">
                <Link
                  href={`/new?edit=${listing._id}`}
                  className="text-caption text-text-secondary underline underline-offset-3"
                >
                  Edit
                </Link>
                {listing.status === "active" && (
                  <span className="text-caption text-semantic-success">● Active</span>
                )}
                {listing.status === "sold" && (
                  <span className="text-caption text-text-tertiary">Sold</span>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-body text-text-secondary">No listings yet.</p>
      )}
    </div>
  );
}

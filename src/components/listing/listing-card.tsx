"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { formatBedBath, formatPrice } from "@/lib/utils";
import type { IListing } from "@/lib/db/models/listing";
import type { IUser } from "@/lib/db/models/user";

interface ListingCardProps {
  listing: IListing & { author: IUser | null };
}

const categoryBadgeVariants: Record<string, { variant: "cardinal" | "brass" | "default"; label: string }> = {
  sublease: { variant: "cardinal", label: "Sublease" },
  "lease-transfer": { variant: "brass", label: "Lease Transfer" },
  "roommate-search": { variant: "default", label: "Roommate" },
};

export function ListingCard({ listing }: ListingCardProps) {
  const isHousing = listing.type === "housing" && listing.housing;
  const isItem = listing.type === "item" && listing.item;

  const price = isHousing
    ? formatPrice(listing.housing!.rent)
    : isItem
    ? listing.item!.price === 0
      ? "Free"
      : formatPrice(listing.item!.price)
    : "";

  const priceUnit = isHousing ? "/mo" : "";

  const categoryInfo = isHousing
    ? categoryBadgeVariants[listing.housing!.category] ?? { variant: "default" as const, label: listing.housing!.category }
    : null;

  return (
    <Link href={`/listing/${listing._id}`} className="block">
      <article className="border border-border-subtle rounded-lg overflow-hidden transition-all duration-200 hover:shadow-md hover:-translate-y-[2px] bg-surface-primary">
        {/* Image */}
        <div className="h-[200px] bg-surface-elevated relative overflow-hidden">
          {listing.images[0] ? (
            <img
              src={listing.images[0]}
              alt={`${listing.title} photo`}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-small font-medium text-text-secondary">
              No Photo
            </div>
          )}
          {categoryInfo && (
            <div className="absolute bottom-3 left-3">
              <Badge variant={categoryInfo.variant}>{categoryInfo.label}</Badge>
            </div>
          )}
          {isItem && listing.item!.price === 0 && (
            <div className="absolute bottom-3 left-3">
              <Badge variant="success">Free</Badge>
            </div>
          )}
        </div>

        {/* Body */}
        <div className="p-space-4 pb-space-5">
          <div className="flex justify-between items-start mb-space-2">
            <h3 className="font-semibold text-[18px] leading-tight">
              {listing.title}
            </h3>
            <div className="text-[18px] font-medium text-accent-cardinal whitespace-nowrap ml-space-3">
              {price}
              {priceUnit && (
                <span className="text-caption text-text-tertiary font-normal">
                  {priceUnit}
                </span>
              )}
            </div>
          </div>

          {/* Meta */}
          <div className="text-small text-text-secondary mb-space-3">
            {isHousing && (
              <>
                {formatBedBath(listing.housing!.bedrooms, listing.housing!.bathrooms)}
                {" · Floor "}
                {listing.housing!.floor}
                {listing.housing!.gender !== "any" &&
                  ` · ${listing.housing!.gender.charAt(0).toUpperCase() + listing.housing!.gender.slice(1)} only`}
              </>
            )}
            {isItem && (
              <>
                {listing.item!.condition && `${listing.item!.condition.charAt(0).toUpperCase() + listing.item!.condition.slice(1)}`}
                {listing.item!.pickupFloor && ` · Floor ${listing.item!.pickupFloor}`}
              </>
            )}
          </div>

          {/* Tags */}
          {isHousing && (
            <div className="flex gap-space-2 flex-wrap mb-space-3">
              {listing.housing!.furnished && <Badge>Furnished</Badge>}
              {listing.housing!.utilitiesIncluded && <Badge>Utils Incl.</Badge>}
              {listing.housing!.negotiable && <Badge variant="outline">Negotiable</Badge>}
            </div>
          )}

          {/* Seller strip */}
          {listing.author ? (
            <div className="flex items-center gap-space-2 pt-space-3 border-t border-border-subtle">
              <Avatar name={listing.author.name} image={listing.author.image} size="sm" />
              <span className="text-caption text-text-secondary">
                {listing.author.name}
                {listing.author.unitNumber && ` · Unit ${listing.author.unitNumber}`}
              </span>
              {listing.author.role === "resident" && (
                <span className="text-[8px] text-semantic-success ml-auto">
                  ● Verified
                </span>
              )}
            </div>
          ) : listing.originalPosterName ? (
            <div className="flex items-center gap-space-2 pt-space-3 border-t border-border-subtle">
              <span className="text-caption text-text-secondary">
                Posted by {listing.originalPosterName}
              </span>
              <Badge variant="brass" className="ml-auto text-[8px]">Unclaimed</Badge>
            </div>
          ) : null}
        </div>
      </article>
    </Link>
  );
}

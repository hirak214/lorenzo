import { notFound } from "next/navigation";
import { getListingById, countAuthorListings } from "@/lib/actions/listing-actions";
import { PhotoGallery } from "@/components/listing/photo-gallery";
import { SellerCard } from "@/components/listing/seller-card";
import { WhatsAppButton } from "@/components/listing/whatsapp-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatPrice, formatBedBath, formatDate } from "@/lib/utils";
import { AMENITY_LABELS, CONDITION_LABELS } from "@/lib/constants";
import Link from "next/link";

interface ListingPageProps {
  params: Promise<{ id: string }>;
}

export default async function ListingPage({ params }: ListingPageProps) {
  const { id } = await params;
  const listing = await getListingById(id);
  if (!listing) notFound();

  const isHousing = listing.type === "housing" && listing.housing;
  const isItem = listing.type === "item" && listing.item;

  // Count author's active listings
  let activeListingsCount = 0;
  if (listing.author) {
    activeListingsCount = await countAuthorListings(listing.author._id);
  }

  return (
    <div>
      {/* Breadcrumb */}
      <div className="px-space-7 py-space-4 text-caption text-text-tertiary tracking-[0.5px]">
        <Link href={isHousing ? "/" : "/marketplace"} className="hover:text-text-primary transition-colors">
          {isHousing ? "Housing" : "Marketplace"}
        </Link>
        <span className="mx-space-2">&rarr;</span>
        {listing.title}
      </div>

      {/* Photo gallery */}
      <div className="px-space-7">
        <PhotoGallery images={listing.images} title={listing.title} />
      </div>

      {/* Content */}
      <div className="px-space-7 grid grid-cols-1 desktop:grid-cols-[1fr_380px]">
        {/* Left: Details */}
        <div className="py-space-7 desktop:pr-space-8 desktop:border-r desktop:border-border-subtle">
          {/* Badges */}
          <div className="flex gap-space-2 mb-space-4 flex-wrap">
            {isHousing && (
              <>
                <Badge>{listing.housing!.category.replace("-", " ")}</Badge>
                {listing.housing!.furnished && <Badge variant="success">Furnished</Badge>}
                {listing.housing!.utilitiesIncluded && <Badge variant="brass">Utilities Included</Badge>}
              </>
            )}
            {isItem && listing.item!.condition && (
              <Badge>{CONDITION_LABELS[listing.item!.condition]}</Badge>
            )}
          </div>

          {/* Title */}
          <h1 className="font-display text-h1 mb-space-2">{listing.title}</h1>
          <p className="text-body text-text-secondary mb-space-5">
            {isHousing && (
              <>
                {formatBedBath(listing.housing!.bedrooms, listing.housing!.bathrooms)}
                {" · Floor "}
                {listing.housing!.floor}
              </>
            )}
            {isItem && listing.item!.pickupFloor && `Pickup: Floor ${listing.item!.pickupFloor}`}
          </p>

          {/* Price */}
          <div className="flex items-baseline gap-space-4 mb-space-6 pb-space-6 border-b border-border-subtle">
            <span className="text-[32px] font-medium text-accent-cardinal">
              {isHousing
                ? formatPrice(listing.housing!.rent)
                : listing.item!.price === 0
                ? "Free"
                : formatPrice(listing.item!.price)}
              {isHousing && (
                <span className="text-body text-text-tertiary font-normal">/month</span>
              )}
            </span>
            {isHousing && listing.housing!.negotiable && (
              <Badge variant="success">Negotiable</Badge>
            )}
          </div>

          {/* Housing detail grid */}
          {isHousing && (
            <div className="grid grid-cols-2 gap-0 mb-space-6">
              {[
                { label: "Room Type", value: listing.housing!.spotType },
                { label: "Layout", value: formatBedBath(listing.housing!.bedrooms, listing.housing!.bathrooms) },
                { label: "Gender", value: listing.housing!.gender === "any" ? "Any" : `${listing.housing!.gender.charAt(0).toUpperCase() + listing.housing!.gender.slice(1)} only` },
                { label: "Dietary", value: listing.housing!.dietary === "any" ? "Any" : listing.housing!.dietary },
                ...(listing.housing!.startDate ? [{ label: "Move-in", value: formatDate(listing.housing!.startDate) }] : []),
                ...(listing.housing!.endDate ? [{ label: "Move-out", value: formatDate(listing.housing!.endDate) }] : []),
                { label: "Floor", value: `${listing.housing!.floor}` },
                { label: "Parking", value: listing.housing!.parking?.available ? `${listing.housing!.parking.type}${listing.housing!.parking.level ? ` · ${listing.housing!.parking.level}` : ""}` : "None" },
              ].map((field, i) => (
                <div
                  key={field.label}
                  className={`py-space-4 border-b border-border-subtle ${
                    i % 2 === 0 ? "pr-space-5" : "pl-space-5 border-l border-border-subtle"
                  }`}
                >
                  <div className="text-caption uppercase tracking-[1.5px] text-text-tertiary mb-space-2">
                    {field.label}
                  </div>
                  <div className="text-body font-medium capitalize">{field.value}</div>
                </div>
              ))}
            </div>
          )}

          {/* Description */}
          {listing.description && (
            <>
              <h2 className="font-display text-h3 mb-space-4 mt-space-6">
                About this listing
              </h2>
              <p className="text-body text-text-secondary leading-[1.8] max-w-[600px] whitespace-pre-line">
                {listing.description}
              </p>
            </>
          )}

          {/* Amenities */}
          {isHousing && listing.housing!.amenities?.length > 0 && (
            <>
              <h2 className="font-display text-h3 mb-space-4 mt-space-6">
                Building Amenities
              </h2>
              <div className="grid grid-cols-2 gap-space-2">
                {listing.housing!.amenities.map((a: string) => (
                  <div key={a} className="flex items-center gap-space-2 text-small text-text-secondary py-space-2">
                    <div className="w-1 h-1 bg-accent-brass flex-shrink-0" />
                    {AMENITY_LABELS[a as keyof typeof AMENITY_LABELS] ?? a}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Right: Sidebar */}
        <div className="py-space-7 desktop:pl-space-7">
          {/* Seller card */}
          {listing.author ? (
            <SellerCard
              author={listing.author}
              listingCreatedAt={listing.createdAt}
              activeListingsCount={activeListingsCount}
            />
          ) : listing.originalPosterName ? (
            <div className="bg-surface-elevated p-space-5">
              <div className="flex items-center gap-space-3 mb-space-4">
                <div className="w-10 h-10 bg-surface-sunken flex items-center justify-center text-body font-medium text-text-secondary">
                  {listing.originalPosterName.charAt(0).toUpperCase()}
                </div>
                <div>
                  <div className="text-h4 font-medium">{listing.originalPosterName}</div>
                  <Badge variant="brass" className="mt-space-1">Unclaimed</Badge>
                </div>
              </div>
              <p className="text-small text-text-secondary leading-[1.6]">
                This listing was imported from the WhatsApp group and hasn&apos;t been claimed yet.
              </p>
            </div>
          ) : null}

          {/* CTA */}
          <div className="mt-space-5">
            {listing.author?.phone ? (
              <WhatsAppButton
                phone={listing.author.phone}
                name={listing.author.name}
                title={listing.title}
                listingId={listing._id}
              />
            ) : (
              <Button variant="secondary" className="w-full" disabled>
                No contact info available
              </Button>
            )}
            <Button variant="secondary" className="w-full mt-space-2">
              ♡ Save Listing
            </Button>
          </div>

          {/* Safety note */}
          <div className="mt-space-5 p-space-4 bg-[rgba(58,107,74,0.06)] border-l-2 border-semantic-success">
            <div className="text-caption font-medium mb-[3px]">
              Community Marketplace
            </div>
            <div className="text-small text-text-secondary leading-[1.6]">
              All listings are posted by verified Lorenzo residents. Meet in
              common areas for exchanges. Never send money before seeing the
              item or apartment in person.
            </div>
          </div>

          {/* Listing meta */}
          <div className="mt-space-5 pt-space-4 border-t border-border-subtle text-caption text-text-tertiary flex flex-col gap-space-2">
            <div>Posted {formatDate(listing.createdAt)}</div>
            <div>Listing ID: {listing._id}</div>
            <button className="text-accent-cardinal text-left mt-space-1">
              Report this listing
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

import { notFound } from "next/navigation";
import { getListingById, countAuthorListings } from "@/lib/db/queries";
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

  const h = listing.type === "housing" ? listing.housing : null;
  const it = listing.type === "item" ? listing.item : null;

  // Count author's active listings
  let activeListingsCount = 0;
  if (listing.author) {
    activeListingsCount = await countAuthorListings(listing.author._id);
  }

  // Build detail grid rows — only include fields that have values
  const detailFields: { label: string; value: string }[] = [];
  if (h) {
    if (h.spotType) detailFields.push({ label: "Room Type", value: h.spotType });
    if (h.bedrooms && h.bathrooms) detailFields.push({ label: "Layout", value: formatBedBath(h.bedrooms, h.bathrooms) });
    if (h.gender && h.gender !== "any") detailFields.push({ label: "Gender", value: `${h.gender.charAt(0).toUpperCase() + h.gender.slice(1)} only` });
    if (h.gender === "any") detailFields.push({ label: "Gender", value: "Any" });
    if (h.dietary && h.dietary !== "any") detailFields.push({ label: "Dietary", value: h.dietary });
    if (h.startDate) detailFields.push({ label: "Move-in", value: formatDate(h.startDate) });
    if (h.endDate) detailFields.push({ label: "Move-out", value: formatDate(h.endDate) });
    if (h.floor) detailFields.push({ label: "Floor", value: `${h.floor}` });
    if (h.parking?.available) detailFields.push({ label: "Parking", value: `${h.parking.type}${h.parking.level ? ` · ${h.parking.level}` : ""}` });
  }

  return (
    <div>
      {/* Breadcrumb */}
      <div className="px-space-7 py-space-4 text-caption text-text-tertiary tracking-[0.5px]">
        <Link href={h ? "/" : "/marketplace"} className="hover:text-text-primary transition-colors">
          {h ? "Housing" : "Marketplace"}
        </Link>
        <span className="mx-space-2">&rarr;</span>
        {listing.title}
      </div>

      {/* Photo gallery */}
      <div className="px-space-7">
        <PhotoGallery images={listing.images ?? []} title={listing.title} />
      </div>

      {/* Content */}
      <div className="px-space-7 grid grid-cols-1 desktop:grid-cols-[1fr_380px]">
        {/* Left: Details */}
        <div className="py-space-7 desktop:pr-space-8 desktop:border-r desktop:border-border-subtle">
          {/* Badges */}
          <div className="flex gap-space-2 mb-space-4 flex-wrap">
            {h && (
              <>
                {h.category && <Badge>{h.category.replace("-", " ")}</Badge>}
                {h.furnished && <Badge variant="success">Furnished</Badge>}
                {h.utilitiesIncluded && <Badge variant="brass">Utilities Included</Badge>}
              </>
            )}
            {it?.condition && (
              <Badge>{CONDITION_LABELS[it.condition] ?? it.condition}</Badge>
            )}
          </div>

          {/* Title */}
          <h1 className="font-bold text-h1 mb-space-2">{listing.title}</h1>
          <p className="text-body text-text-secondary mb-space-5">
            {h && (
              <>
                {h.bedrooms && h.bathrooms ? formatBedBath(h.bedrooms, h.bathrooms) : ""}
                {h.floor ? ` · Floor ${h.floor}` : ""}
              </>
            )}
            {it?.pickupFloor ? `Pickup: Floor ${it.pickupFloor}` : ""}
          </p>

          {/* Price */}
          <div className="flex items-baseline gap-space-4 mb-space-6 pb-space-6 border-b border-border-subtle">
            <span className="text-[32px] font-medium text-accent-cardinal">
              {h
                ? (h.rent != null ? formatPrice(h.rent) : "—")
                : it
                ? (it.price === 0 ? "Free" : formatPrice(it.price ?? 0))
                : "—"}
              {h && (
                <span className="text-body text-text-tertiary font-normal">/month</span>
              )}
            </span>
            {h?.negotiable && (
              <Badge variant="success">Negotiable</Badge>
            )}
          </div>

          {/* Housing detail grid */}
          {detailFields.length > 0 && (
            <div className="grid grid-cols-2 gap-0 mb-space-6 rounded-lg">
              {detailFields.map((field, i) => (
                <div
                  key={field.label}
                  className={`py-space-4 border-b border-border-subtle ${
                    i % 2 === 0 ? "pr-space-5" : "pl-space-5 border-l border-border-subtle"
                  }`}
                >
                  <div className="text-small font-medium text-text-secondary mb-space-2">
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
              <h2 className="font-semibold text-h3 mb-space-4 mt-space-6">
                About this listing
              </h2>
              <p className="text-body text-text-secondary leading-[1.8] max-w-[600px] whitespace-pre-line">
                {listing.description}
              </p>
            </>
          )}

          {/* Amenities */}
          {h && h.amenities?.length > 0 && (
            <>
              <h2 className="font-semibold text-h3 mb-space-4 mt-space-6">
                Building Amenities
              </h2>
              <div className="grid grid-cols-2 gap-space-2">
                {h.amenities.map((a: string) => (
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
            <div className="bg-surface-elevated p-space-5 rounded-lg">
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

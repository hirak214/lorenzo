"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { claimListing } from "@/lib/actions/claim-actions";
import { formatPrice } from "@/lib/utils";

interface ClaimListProps {
  matches: any[];
}

export function ClaimList({ matches }: ClaimListProps) {
  const router = useRouter();
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());
  const [claiming, setClaiming] = useState<string | null>(null);

  const visible = matches.filter((m) => !dismissed.has(m._id));

  const handleClaim = async (id: string) => {
    setClaiming(id);
    await claimListing(id);
    setClaiming(null);
    setDismissed((prev) => new Set(prev).add(id));
  };

  const handleDismiss = (id: string) => {
    setDismissed((prev) => new Set(prev).add(id));
  };

  if (visible.length === 0) {
    router.push("/");
    return null;
  }

  return (
    <div className="space-y-space-4">
      {visible.map((listing) => (
        <div key={listing._id} className="border border-border-default p-space-5">
          {listing.originalPosterName && (
            <div className="flex items-center gap-space-2 mb-space-3 pb-space-3 border-b border-border-subtle">
              <div className="w-8 h-8 bg-surface-sunken flex items-center justify-center text-small font-medium text-text-secondary">
                {listing.originalPosterName.charAt(0).toUpperCase()}
              </div>
              <span className="text-body font-medium">{listing.originalPosterName}</span>
              <Badge variant="brass" className="ml-auto">Original Poster</Badge>
            </div>
          )}
          <div className="flex justify-between items-start mb-space-3">
            <div>
              <h3 className="font-semibold text-h3">{listing.title}</h3>
              <p className="text-small text-text-secondary mt-space-1">
                {listing.type === "housing" && listing.housing
                  ? `${listing.housing.category} · ${formatPrice(listing.housing.rent)}/mo`
                  : listing.item
                  ? `${listing.item.category} · ${listing.item.price === 0 ? "Free" : formatPrice(listing.item.price)}`
                  : ""}
              </p>
            </div>
          </div>
          {listing.description && (
            <p className="text-small text-text-tertiary mb-space-4 line-clamp-2">
              {listing.description}
            </p>
          )}
          <div className="flex gap-space-3">
            <Button onClick={() => handleClaim(listing._id)} disabled={claiming === listing._id}>
              {claiming === listing._id ? "Claiming..." : "Claim This Listing"}
            </Button>
            <Button variant="secondary" onClick={() => handleDismiss(listing._id)}>
              Not Mine
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}

"use client";

import { useState, useEffect } from "react";
import { ListingCard } from "./listing-card";
import { Skeleton } from "@/components/ui/skeleton";
import type { IListing } from "@/lib/db/models/listing";
import type { IUser } from "@/lib/db/models/user";

type Density = "comfortable" | "compact";

interface ListingGridProps {
  listings: (IListing & { author: IUser | null })[];
  loading?: boolean;
}

export function ListingGrid({ listings, loading }: ListingGridProps) {
  const [density, setDensity] = useState<Density>("comfortable");

  useEffect(() => {
    const saved = localStorage.getItem("lorenzo-density") as Density | null;
    if (saved) setDensity(saved);
  }, []);

  const toggleDensity = (d: Density) => {
    setDensity(d);
    localStorage.setItem("lorenzo-density", d);
  };

  const gridCols =
    density === "comfortable"
      ? "grid-cols-1 tablet:grid-cols-2 desktop:grid-cols-3"
      : "grid-cols-1 tablet:grid-cols-2 desktop:grid-cols-4";

  if (loading) {
    return (
      <div className={`grid ${gridCols} gap-space-5 p-space-7`}>
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="border border-border-subtle" style={{ opacity: 1 - i * 0.15 }}>
            <Skeleton className="h-[200px]" />
            <div className="p-space-4">
              <div className="flex justify-between mb-space-2">
                <Skeleton className="w-[120px] h-5" />
                <Skeleton className="w-[70px] h-5" />
              </div>
              <Skeleton className="w-[180px] h-[14px] mb-space-3" />
              <div className="flex gap-space-2">
                <Skeleton className="w-[60px] h-5" />
                <Skeleton className="w-[60px] h-5" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div>
      {/* Density toggle — desktop only */}
      <div className="hidden desktop:flex justify-end px-space-7 pt-space-4">
        <div className="flex border border-border-default">
          <button
            onClick={() => toggleDensity("comfortable")}
            className={`px-space-2 py-space-2 text-small ${
              density === "comfortable"
                ? "bg-text-primary text-text-inverse"
                : "text-text-tertiary"
            }`}
            aria-label="Comfortable density"
          >
            ▦
          </button>
          <button
            onClick={() => toggleDensity("compact")}
            className={`px-space-2 py-space-2 text-small ${
              density === "compact"
                ? "bg-text-primary text-text-inverse"
                : "text-text-tertiary"
            }`}
            aria-label="Compact density"
          >
            ▤
          </button>
        </div>
      </div>

      <div className={`grid ${gridCols} gap-space-5 p-space-7 pt-space-4`}>
        {listings.map((listing) => (
          <ListingCard key={listing._id.toString()} listing={listing} />
        ))}
      </div>
    </div>
  );
}

import { Avatar } from "@/components/ui/avatar";
import { formatDate, timeAgo } from "@/lib/utils";

interface SellerCardProps {
  author: {
    name: string;
    image?: string;
    unitNumber?: string;
    floor?: number;
    role: string;
    residentSince?: string;
  };
  listingCreatedAt: string;
  activeListingsCount: number;
}

export function SellerCard({ author, listingCreatedAt, activeListingsCount }: SellerCardProps) {
  return (
    <div className="bg-surface-elevated p-space-5">
      <div className="flex gap-space-4 mb-space-4">
        <Avatar name={author.name} image={author.image} size="lg" />
        <div>
          <div className="text-h4 font-medium">{author.name}</div>
          <div className="text-caption uppercase tracking-[1px] text-text-tertiary mt-[2px]">
            {author.unitNumber && `Unit ${author.unitNumber}`}
            {author.floor && ` · Floor ${author.floor}`}
            {author.residentSince &&
              ` · Resident since ${formatDate(new Date(author.residentSince))}`}
          </div>
          {author.role === "resident" && (
            <>
              <div className="text-caption text-semantic-success flex items-center gap-[4px] mt-space-2">
                <span className="text-[8px]">●</span> Verified Lorenzo Resident
              </div>
              <div className="text-caption text-text-tertiary mt-[4px]">
                Identity confirmed via building invite code and Google account
              </div>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-space-3 pt-space-4 border-t border-border-subtle">
        <div>
          <div className="text-caption uppercase tracking-[1px] text-text-tertiary mb-[4px]">
            Listed
          </div>
          <div className="text-body font-medium">
            {timeAgo(new Date(listingCreatedAt))}
          </div>
        </div>
        <div>
          <div className="text-caption uppercase tracking-[1px] text-text-tertiary mb-[4px]">
            Active Listings
          </div>
          <div className="text-body font-medium">{activeListingsCount}</div>
        </div>
      </div>
    </div>
  );
}

"use client";

import { Button } from "@/components/ui/button";
import { buildWhatsAppUrl } from "@/lib/utils";

interface WhatsAppButtonProps {
  phone: string;
  name: string;
  title: string;
  listingId: string;
}

export function WhatsAppButton({ phone, name, title, listingId }: WhatsAppButtonProps) {
  const url = buildWhatsAppUrl(phone, name, title, listingId);

  return (
    <div>
      <a href={url} target="_blank" rel="noopener noreferrer" className="block">
        <Button variant="whatsapp" className="w-full mb-space-2">
          Contact on WhatsApp
        </Button>
      </a>
      <p className="text-caption text-text-tertiary text-center">
        Opens WhatsApp with a pre-filled message about this listing
      </p>
    </div>
  );
}

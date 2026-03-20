export function formatBedBath(bedrooms: number, bathrooms: number): string {
  return `${bedrooms}B${bathrooms}B`;
}

export function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
}

export function buildWhatsAppUrl(
  phone: string, name: string, title: string, listingId: string
): string {
  const cleanPhone = phone.replace(/\D/g, "");
  const message = `Hi ${name}, I'm interested in your ${title} listing on Lorenzo Marketplace (ID: ${listingId})`;
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

export function timeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

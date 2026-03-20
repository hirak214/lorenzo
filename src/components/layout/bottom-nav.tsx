"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function BottomNav() {
  const pathname = usePathname();

  const items = [
    { href: "/", label: "Housing", icon: "⌂", active: pathname === "/" },
    { href: "/marketplace", label: "Market", icon: "◻", active: pathname === "/marketplace" },
    { href: "/saved", label: "Saved", icon: "♡", active: pathname === "/saved" },
    { href: "/profile", label: "Profile", icon: "○", active: pathname === "/profile" },
  ];

  return (
    <nav className="flex tablet:hidden justify-around items-center py-space-3 pb-space-5 border-t border-border-subtle bg-surface-primary fixed bottom-0 left-0 right-0 z-10">
      {items.map((item) => (
        <Link key={item.href} href={item.href} className="flex flex-col items-center" aria-label={item.label}>
          <span className="text-[18px] mb-[2px]">{item.icon}</span>
          <span className={`text-[9px] uppercase tracking-[1px] ${item.active ? "text-text-primary font-medium" : "text-text-tertiary"}`}>
            {item.label}
          </span>
        </Link>
      ))}
    </nav>
  );
}

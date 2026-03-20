"use client";

import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";

interface MobileHeaderProps {
  user?: { name: string; image?: string } | null;
}

export function MobileHeader({ user }: MobileHeaderProps) {
  return (
    <header className="flex tablet:hidden items-center justify-between px-space-4 py-space-3">
      <Link href="/">
        <div className="font-display text-[24px] leading-none">Lorenzo</div>
        <div className="text-caption tracking-[0.5px] text-text-tertiary mt-[2px]">325 W Adams Blvd</div>
      </Link>
      {user ? (
        <Link href="/profile"><Avatar name={user.name} image={user.image} size="sm" /></Link>
      ) : (
        <Link href="/auth/signin" className="text-caption uppercase tracking-[1.5px] text-text-secondary">Sign In</Link>
      )}
    </header>
  );
}

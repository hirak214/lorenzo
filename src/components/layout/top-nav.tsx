"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect, useCallback, Suspense } from "react";
import { Avatar } from "@/components/ui/avatar";

function SearchBar() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const [query, setQuery] = useState(searchParams.get("q") ?? "");

  const handleSearch = useCallback(
    (value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set("q", value);
      } else {
        params.delete("q");
      }
      const target = pathname === "/marketplace" ? "/marketplace" : "/";
      router.push(`${target}?${params.toString()}`, { scroll: false });
    },
    [router, searchParams, pathname]
  );

  useEffect(() => {
    const timer = setTimeout(() => handleSearch(query), 300);
    return () => clearTimeout(timer);
  }, [query, handleSearch]);

  return (
    <div className="flex items-center gap-space-2 px-space-4 py-space-2 bg-surface-elevated border border-border-subtle rounded-md w-[220px] focus-within:w-[320px] focus-within:border-accent-cardinal focus-within:shadow-[0_0_0_3px_rgba(139,26,26,0.06)] transition-all">
      <span className="text-text-tertiary text-[14px] flex-shrink-0">⌕</span>
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search..."
        className="bg-transparent outline-none font-body text-[13px] text-text-primary w-full placeholder:text-text-tertiary"
      />
    </div>
  );
}

interface TopNavProps {
  user?: { name: string; image?: string; role?: string } | null;
}

export function TopNav({ user }: TopNavProps) {
  const pathname = usePathname();

  const links = [
    { href: "/", label: "Housing", active: pathname === "/" },
    { href: "/marketplace", label: "Marketplace", active: pathname === "/marketplace" },
    { href: "/saved", label: "Saved", active: pathname === "/saved" },
  ];

  return (
    <nav className="hidden tablet:flex items-center justify-between px-space-7 py-space-4 border-b border-border-subtle sticky top-0 bg-surface-primary z-10 max-w-page mx-auto">
      <div className="flex items-center gap-space-8">
        <Link href="/" className="block">
          <div className="font-display text-h3 text-text-primary leading-none">Lorenzo</div>
          <div className="text-caption tracking-[1px] text-text-tertiary mt-[2px]">325 W Adams Blvd</div>
        </Link>
        <div className="flex gap-space-6">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`text-caption uppercase tracking-[1.5px] pb-[4px] transition-colors ${
                link.active
                  ? "text-text-primary border-b-[1.5px] border-text-primary"
                  : "text-text-tertiary hover:text-text-primary"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-space-4">
        <Suspense fallback={null}>
          <SearchBar />
        </Suspense>
        {user?.role === "resident" && (
          <Link href="/new" className="bg-accent-cardinal text-text-inverse px-space-5 py-space-2 text-caption uppercase tracking-[1.5px] hover:bg-accent-cardinal-hover transition-colors">
            + New Listing
          </Link>
        )}
        {user ? (
          <Link href="/profile">
            <Avatar name={user.name} image={user.image} size="md" />
          </Link>
        ) : (
          <Link href="/auth/signin" className="text-caption uppercase tracking-[1.5px] text-text-secondary hover:text-text-primary transition-colors">
            Sign In
          </Link>
        )}
      </div>
    </nav>
  );
}

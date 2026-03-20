import Link from "next/link";

export function FAB() {
  return (
    <Link
      href="/new"
      className="fixed bottom-24 right-5 w-[52px] h-[52px] bg-accent-cardinal text-text-inverse flex items-center justify-center text-[28px] font-light shadow-lg z-20 tablet:hidden"
      aria-label="Create new listing"
    >
      +
    </Link>
  );
}

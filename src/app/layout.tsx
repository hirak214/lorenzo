import type { Metadata } from "next";
import { DM_Serif_Display, DM_Sans } from "next/font/google";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";
import { SessionProvider } from "@/components/layout/session-provider";
import { TopNav } from "@/components/layout/top-nav";
import { MobileHeader } from "@/components/layout/mobile-header";
import { BottomNav } from "@/components/layout/bottom-nav";
import { FAB } from "@/components/layout/fab";
import "./globals.css";

const dmSerifDisplay = DM_Serif_Display({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-dm-serif",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Lorenzo Marketplace",
  description: "Housing and marketplace for Lorenzo residents — 325 W Adams Blvd",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  const user = session?.user
    ? {
        name: session.user.name ?? "User",
        image: session.user.image ?? undefined,
        role: (session.user as any).role,
      }
    : null;

  return (
    <html lang="en" className={`${dmSerifDisplay.variable} ${dmSans.variable}`}>
      <body>
        <SessionProvider>
          <TopNav user={user} />
          <MobileHeader user={user} />
          <main className="max-w-page mx-auto pb-24 tablet:pb-0">
            {children}
          </main>
          <BottomNav />
          {user?.role === "resident" && <FAB />}
        </SessionProvider>
      </body>
    </html>
  );
}

import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";
import { getUnclaimedMatches } from "@/lib/actions/claim-actions";
import { ClaimList } from "./claim-list";

export default async function ClaimPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/auth/signin");
  if ((session.user as any).role !== "resident") redirect("/");

  const matches = await getUnclaimedMatches();

  if (matches.length === 0) redirect("/");

  return (
    <div className="px-space-7 py-space-8 max-w-[700px] mx-auto">
      <h1 className="font-display text-h1 mb-space-2">Claim Your Listings</h1>
      <p className="text-body text-text-secondary mb-space-8">
        We found listings from the WhatsApp group that might be yours. Claim them to manage them from your profile.
      </p>
      <ClaimList matches={matches} />
    </div>
  );
}

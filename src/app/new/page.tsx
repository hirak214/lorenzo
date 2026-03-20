import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";
import { getListingById } from "@/lib/actions/listing-actions";
import { ListingForm } from "@/components/listing/listing-form";

interface NewPageProps {
  searchParams: Promise<{ type?: string; edit?: string }>;
}

export default async function NewListingPage({ searchParams }: NewPageProps) {
  const session = await getServerSession(authOptions);
  if (!session?.user || (session.user as any).role !== "resident") {
    redirect("/auth/signin");
  }

  const params = await searchParams;
  let existingListing = null;

  if (params.edit) {
    existingListing = await getListingById(params.edit);
    if (!existingListing || existingListing.author?.email !== session.user.email) {
      redirect("/");
    }
  }

  return (
    <div className="px-space-7 py-space-8 max-w-[700px] mx-auto">
      <h1 className="font-display text-h1 mb-space-6">
        {existingListing ? "Edit Listing" : "New Listing"}
      </h1>
      <ListingForm existing={existingListing} />
    </div>
  );
}

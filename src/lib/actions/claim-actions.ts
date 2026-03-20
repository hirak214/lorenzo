"use server";

import { connectDB } from "@/lib/db/connect";
import { Listing } from "@/lib/db/models/listing";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";
import { revalidatePath } from "next/cache";

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function getUnclaimedMatches() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return [];

  await connectDB();
  const user = session.user as any;

  const firstName = escapeRegex(user.name?.split(" ")[0] ?? "");

  const matches = await Listing.find({
    isClaimed: false,
    status: "active",
    $or: [
      { originalPosterPhone: user.phone },
      { originalPosterName: { $regex: new RegExp(firstName, "i") } },
    ],
  }).lean();

  return JSON.parse(JSON.stringify(matches));
}

export async function claimListing(listingId: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return;

  await connectDB();
  const userId = (session.user as any).id;

  await Listing.findByIdAndUpdate(listingId, {
    author: userId,
    isClaimed: true,
  });

  revalidatePath("/claim");
  revalidatePath("/profile");
}

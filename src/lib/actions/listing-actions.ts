"use server";

import { connectDB } from "@/lib/db/connect";
import { Listing } from "@/lib/db/models/listing";
import { revalidatePath } from "next/cache";

export async function createListing(data: any) {
  await connectDB();
  const listing = await Listing.create({
    ...data,
    status: "active",
    isClaimed: true,
  });
  revalidatePath("/");
  revalidatePath("/marketplace");
  return JSON.parse(JSON.stringify(listing));
}

export async function updateListing(id: string, data: any) {
  await connectDB();
  const listing = await Listing.findByIdAndUpdate(id, data, { new: true });
  revalidatePath("/");
  revalidatePath(`/listing/${id}`);
  return listing ? JSON.parse(JSON.stringify(listing)) : null;
}

export async function updateListingStatus(id: string, status: "sold" | "removed") {
  await connectDB();
  await Listing.findByIdAndUpdate(id, { status });
  revalidatePath("/");
  revalidatePath(`/listing/${id}`);
  revalidatePath("/profile");
}

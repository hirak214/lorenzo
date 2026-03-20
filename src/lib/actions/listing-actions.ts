"use server";

import { connectDB } from "@/lib/db/connect";
import { Listing } from "@/lib/db/models/listing";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";
import { revalidatePath } from "next/cache";

export async function createListing(data: any) {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error("Unauthorized");
  const user = session.user as any;
  if (user.role !== "resident") throw new Error("Only residents can create listings");

  await connectDB();
  const listing = await Listing.create({
    ...data,
    author: user.id,
    status: "active",
    isClaimed: true,
  });
  revalidatePath("/");
  revalidatePath("/marketplace");
  return JSON.parse(JSON.stringify(listing));
}

export async function updateListing(id: string, data: any) {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error("Unauthorized");
  const userId = (session.user as any).id;

  await connectDB();
  const existing = await Listing.findById(id).lean() as any;
  if (!existing) throw new Error("Listing not found");
  if (existing.author?.toString() !== userId) throw new Error("Forbidden");

  const listing = await Listing.findByIdAndUpdate(id, data, { new: true });
  revalidatePath("/");
  revalidatePath(`/listing/${id}`);
  return listing ? JSON.parse(JSON.stringify(listing)) : null;
}

export async function updateListingStatus(id: string, status: "sold" | "removed") {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error("Unauthorized");
  const userId = (session.user as any).id;

  await connectDB();
  const existing = await Listing.findById(id).lean() as any;
  if (!existing) throw new Error("Listing not found");
  if (existing.author?.toString() !== userId) throw new Error("Forbidden");

  await Listing.findByIdAndUpdate(id, { status });
  revalidatePath("/");
  revalidatePath(`/listing/${id}`);
  revalidatePath("/profile");
}

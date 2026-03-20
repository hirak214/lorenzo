"use server";

import { connectDB } from "@/lib/db/connect";
import { User } from "@/lib/db/models/user";
import { Listing } from "@/lib/db/models/listing";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";
import { revalidatePath } from "next/cache";

export async function toggleFavorite(listingId: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return;

  await connectDB();
  const user = await User.findOne({ email: session.user.email });
  if (!user) return;

  const index = user.favorites.findIndex(
    (id: any) => id.toString() === listingId
  );

  if (index === -1) {
    user.favorites.push(listingId as any);
  } else {
    user.favorites.splice(index, 1);
  }

  await user.save();
  revalidatePath("/saved");
}

export async function updateProfile(data: {
  unitNumber?: string;
  floor?: number;
  phone?: string;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return;

  await connectDB();
  await User.findOneAndUpdate({ email: session.user.email }, data);
  revalidatePath("/profile");
}

export async function getSavedListings() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return [];

  await connectDB();
  const user = await User.findOne({ email: session.user.email });
  if (!user || user.favorites.length === 0) return [];

  const listings = await Listing.find({
    _id: { $in: user.favorites },
    status: "active",
  })
    .populate("author", "name email image role unitNumber floor phone residentSince")
    .lean();

  return JSON.parse(JSON.stringify(listings));
}

export async function getUserListings(userId: string) {
  await connectDB();
  const listings = await Listing.find({ author: userId, status: { $ne: "removed" } })
    .sort({ createdAt: -1 })
    .lean();
  return JSON.parse(JSON.stringify(listings));
}

"use server";

import { connectDB } from "@/lib/db/connect";
import { Listing } from "@/lib/db/models/listing";

export async function getActiveListings(type: "housing" | "item", category?: string) {
  await connectDB();

  const query: Record<string, any> = { status: "active", type };

  if (type === "housing" && category) {
    query["housing.category"] = category;
  }
  if (type === "item" && category) {
    query["item.category"] = category;
  }

  const listings = await Listing.find(query)
    .populate("author", "name email image role unitNumber floor phone residentSince")
    .sort({ createdAt: -1 })
    .lean();

  return JSON.parse(JSON.stringify(listings));
}

export async function getListingById(id: string) {
  await connectDB();

  const listing = await Listing.findById(id)
    .populate("author", "name email image role unitNumber floor phone residentSince")
    .lean();

  if (!listing) return null;

  return JSON.parse(JSON.stringify(listing));
}

export async function searchListings(query: string, type?: "housing" | "item") {
  await connectDB();

  const filter: Record<string, any> = {
    status: "active",
    $text: { $search: query },
  };

  if (type) filter.type = type;

  const listings = await Listing.find(filter)
    .populate("author", "name email image role unitNumber floor phone residentSince")
    .sort({ score: { $meta: "textScore" } })
    .lean();

  return JSON.parse(JSON.stringify(listings));
}

export async function countAuthorListings(authorId: string): Promise<number> {
  await connectDB();
  return Listing.countDocuments({ author: authorId, status: "active" });
}

export async function createListing(data: any) {
  await connectDB();
  const listing = await Listing.create({
    ...data,
    status: "active",
    isClaimed: true,
  });
  return JSON.parse(JSON.stringify(listing));
}

export async function updateListing(id: string, data: any) {
  await connectDB();
  const listing = await Listing.findByIdAndUpdate(id, data, { new: true });
  return listing ? JSON.parse(JSON.stringify(listing)) : null;
}

export async function updateListingStatus(id: string, status: "sold" | "removed") {
  await connectDB();
  await Listing.findByIdAndUpdate(id, { status });
}

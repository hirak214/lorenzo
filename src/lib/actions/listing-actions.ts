"use server";

import { connectDB } from "@/lib/db/connect";
import { Listing } from "@/lib/db/models/listing";

export interface ListingFilters {
  category?: string;
  sort?: string;
  priceMin?: string;
  priceMax?: string;
  // housing-specific
  spotType?: string;
  gender?: string;
  dietary?: string;
  furnished?: string;
  utilities?: string;
  parking?: string;
  // item-specific
  condition?: string;
  free?: string;
}

export async function getActiveListings(type: "housing" | "item", filters: ListingFilters = {}) {
  await connectDB();

  const query: Record<string, any> = { status: "active", type };
  const { category, sort, priceMin, priceMax, spotType, gender, dietary, furnished, utilities, parking, condition, free } = filters;

  // ---- Category ----
  if (type === "housing" && category) {
    query["housing.category"] = category;
  }
  if (type === "item" && category) {
    query["item.category"] = category;
  }

  // ---- Price range ----
  const priceField = type === "housing" ? "housing.rent" : "item.price";
  if (priceMin || priceMax) {
    query[priceField] = {};
    if (priceMin) query[priceField].$gte = Number(priceMin);
    if (priceMax) query[priceField].$lte = Number(priceMax);
  }

  // ---- Housing-specific ----
  if (type === "housing") {
    if (spotType) {
      const types = spotType.split(",").filter(Boolean);
      if (types.length > 0) query["housing.spotType"] = { $in: types };
    }
    if (gender) query["housing.gender"] = gender;
    if (dietary) query["housing.dietary"] = dietary;
    if (furnished === "true") query["housing.furnished"] = true;
    if (utilities === "true") query["housing.utilitiesIncluded"] = true;
    if (parking === "true") query["housing.parking.available"] = true;
  }

  // ---- Item-specific ----
  if (type === "item") {
    if (condition) {
      const conditions = condition.split(",").filter(Boolean);
      if (conditions.length > 0) query["item.condition"] = { $in: conditions };
    }
    if (free === "true") query["item.price"] = 0;
  }

  // ---- Sort ----
  let sortObj: Record<string, 1 | -1> = { createdAt: -1 }; // default: newest
  if (sort === "oldest") sortObj = { createdAt: 1 };
  else if (sort === "price-asc") sortObj = { [priceField]: 1 };
  else if (sort === "price-desc") sortObj = { [priceField]: -1 };

  const listings = await Listing.find(query)
    .populate("author", "name email image role unitNumber floor phone residentSince")
    .sort(sortObj)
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

/**
 * Fetch all active listing prices (unfiltered) for a given type.
 * Used by the price range histogram in the filter sidebar.
 */
export async function getAllPrices(type: "housing" | "item"): Promise<number[]> {
  await connectDB();

  const priceField = type === "housing" ? "housing.rent" : "item.price";
  const docs = await Listing.find(
    { status: "active", type },
    { [priceField]: 1, _id: 0 }
  ).lean();

  return docs.map((d: any) =>
    type === "housing" ? d.housing?.rent : d.item?.price
  ).filter((p: any): p is number => typeof p === "number" && p > 0);
}

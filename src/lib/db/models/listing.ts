import mongoose, { Schema, Document, Model } from "mongoose";
import type {
  ListingType, ListingStatus, HousingCategory, SpotType,
  GenderPreference, DietaryPreference, ParkingType, Amenity,
  ItemCategory, ItemCondition,
} from "@/types";

export interface IListing extends Document {
  author: mongoose.Types.ObjectId | null;
  type: ListingType;
  status: ListingStatus;
  title: string;
  description: string;
  images: string[];
  isClaimed: boolean;
  originalPosterName?: string;
  originalPosterPhone?: string;
  housing?: {
    category: HousingCategory;
    spotType: SpotType;
    bedrooms: number;
    bathrooms: number;
    rent: number;
    utilitiesIncluded: boolean;
    negotiable: boolean;
    gender: GenderPreference;
    dietary: DietaryPreference;
    furnished: boolean;
    floor: number;
    startDate: Date;
    endDate: Date;
    parking?: {
      available: boolean;
      type: ParkingType;
      level?: string;
      costPerMonth?: number;
    };
    amenities: Amenity[];
  };
  item?: {
    category: ItemCategory;
    price: number;
    condition: ItemCondition;
    pickupFloor?: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

const listingSchema = new Schema<IListing>(
  {
    author: { type: Schema.Types.ObjectId, ref: "User", default: null },
    type: { type: String, enum: ["housing", "item"], required: true },
    status: { type: String, enum: ["active", "sold", "removed"], default: "active" },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    images: [String],
    isClaimed: { type: Boolean, default: true },
    originalPosterName: String,
    originalPosterPhone: String,
    housing: {
      category: { type: String, enum: ["sublease", "lease-transfer", "roommate-search"] },
      spotType: { type: String, enum: ["private", "shared", "hall"] },
      bedrooms: Number,
      bathrooms: Number,
      rent: Number,
      utilitiesIncluded: Boolean,
      negotiable: Boolean,
      gender: { type: String, enum: ["male", "female", "any"] },
      dietary: { type: String, enum: ["vegetarian", "non-vegetarian", "any"] },
      furnished: Boolean,
      floor: Number,
      startDate: Date,
      endDate: Date,
      parking: {
        available: Boolean,
        type: { type: String, enum: ["fixed", "tandem", "none"] },
        level: String,
        costPerMonth: Number,
      },
      amenities: [String],
    },
    item: {
      category: {
        type: String,
        enum: ["furniture", "electronics", "clothing", "kitchen", "books", "free-stuff", "other"],
      },
      price: Number,
      condition: { type: String, enum: ["new", "like-new", "good", "fair"] },
      pickupFloor: Number,
    },
  },
  { timestamps: true }
);

listingSchema.index({ title: "text", description: "text" });
listingSchema.index({ type: 1, status: 1 });
listingSchema.index({ author: 1 });

export const Listing: Model<IListing> =
  mongoose.models.Listing || mongoose.model<IListing>("Listing", listingSchema);

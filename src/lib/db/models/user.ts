import mongoose, { Schema, Document, Model } from "mongoose";
import type { UserRole } from "@/types";

export interface IUser extends Document {
  name: string;
  email: string;
  image?: string;
  role: UserRole;
  unitNumber?: string;
  floor?: number;
  phone?: string;
  inviteCode?: string;
  residentSince?: Date;
  favorites: mongoose.Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    image: String,
    role: { type: String, enum: ["resident", "browser"], default: "browser" },
    unitNumber: String,
    floor: Number,
    phone: String,
    inviteCode: String,
    residentSince: Date,
    favorites: [{ type: Schema.Types.ObjectId, ref: "Listing" }],
  },
  { timestamps: true }
);

userSchema.index({ email: 1 }, { unique: true });

export const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>("User", userSchema);

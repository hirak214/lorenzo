import mongoose, { Schema, Document, Model } from "mongoose";

export interface IInviteCode extends Document {
  code: string;
  createdBy: mongoose.Types.ObjectId;
  usedBy: mongoose.Types.ObjectId[];
  maxUses?: number;
  expiresAt?: Date;
  active: boolean;
}

const inviteCodeSchema = new Schema<IInviteCode>(
  {
    code: { type: String, required: true, unique: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    usedBy: [{ type: Schema.Types.ObjectId, ref: "User" }],
    maxUses: Number,
    expiresAt: Date,
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

inviteCodeSchema.index({ code: 1 }, { unique: true });

export const InviteCode: Model<IInviteCode> =
  mongoose.models.InviteCode || mongoose.model<IInviteCode>("InviteCode", inviteCodeSchema);

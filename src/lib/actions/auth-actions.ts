"use server";

import { connectDB } from "@/lib/db/connect";
import { User } from "@/lib/db/models/user";
import { InviteCode } from "@/lib/db/models/invite-code";

export async function validateInviteCode(code: string): Promise<boolean> {
  await connectDB();
  const invite = await InviteCode.findOne({ code: code.toUpperCase(), active: true });
  if (!invite) return false;
  if (invite.expiresAt && invite.expiresAt < new Date()) return false;
  if (invite.maxUses && invite.usedBy.length >= invite.maxUses) return false;
  return true;
}

export async function completeRegistration(
  email: string,
  data: {
    role: "resident" | "browser";
    unitNumber?: string;
    floor?: number;
    phone?: string;
    inviteCode?: string;
    residentSince?: Date;
  }
) {
  await connectDB();

  if (data.role === "resident" && data.inviteCode) {
    const invite = await InviteCode.findOne({
      code: data.inviteCode.toUpperCase(),
      active: true,
    });
    if (!invite) throw new Error("Invalid invite code");

    const user = await User.findOneAndUpdate(
      { email },
      {
        role: "resident",
        unitNumber: data.unitNumber,
        floor: data.floor,
        phone: data.phone,
        inviteCode: data.inviteCode.toUpperCase(),
        residentSince: data.residentSince ?? new Date(),
      },
      { new: true }
    );

    if (user) {
      invite.usedBy.push(user._id);
      await invite.save();
    }

    return user ? JSON.parse(JSON.stringify(user)) : null;
  }

  // Browser role — just update
  const user = await User.findOneAndUpdate(
    { email },
    { role: "browser" },
    { new: true }
  );

  return user ? JSON.parse(JSON.stringify(user)) : null;
}

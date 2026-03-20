"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { validateInviteCode, completeRegistration } from "@/lib/actions/auth-actions";

type Step = "role" | "resident-details";

export default function RegisterPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [step, setStep] = useState<Step>("role");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [inviteCode, setInviteCode] = useState("");
  const [unitNumber, setUnitNumber] = useState("");
  const [floor, setFloor] = useState("");
  const [phone, setPhone] = useState("");

  if (!session?.user?.email) {
    router.push("/auth/signin");
    return null;
  }

  const handleBrowser = async () => {
    setSubmitting(true);
    await completeRegistration(session.user!.email!, { role: "browser" });
    router.push("/");
  };

  const handleResident = async () => {
    setError("");
    setSubmitting(true);

    const valid = await validateInviteCode(inviteCode);
    if (!valid) {
      setError("Invalid or expired invite code.");
      setSubmitting(false);
      return;
    }

    await completeRegistration(session.user!.email!, {
      role: "resident",
      inviteCode,
      unitNumber,
      floor: floor ? Number(floor) : undefined,
      phone,
    });

    router.push("/claim");
  };

  if (step === "role") {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="max-w-md w-full">
          <h1 className="font-display text-h1 mb-space-2 text-center">Join Lorenzo</h1>
          <p className="text-body text-text-secondary text-center mb-space-8">
            How would you like to use the marketplace?
          </p>
          <div className="space-y-space-3">
            <button
              onClick={() => setStep("resident-details")}
              className="w-full p-space-6 border border-border-default text-left hover:shadow-md transition-all"
            >
              <div className="font-display text-h3 mb-space-1">I live at Lorenzo</div>
              <div className="text-small text-text-secondary">
                Post listings, manage your profile, and connect with neighbors. Requires an invite code.
              </div>
            </button>
            <button
              onClick={handleBrowser}
              disabled={submitting}
              className="w-full p-space-6 border border-border-default text-left hover:shadow-md transition-all"
            >
              <div className="font-display text-h3 mb-space-1">I&apos;m looking for housing</div>
              <div className="text-small text-text-secondary">
                Browse listings, save favorites, and contact residents via WhatsApp.
              </div>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="max-w-sm w-full">
        <h1 className="font-display text-h1 mb-space-2">Resident Details</h1>
        <p className="text-body text-text-secondary mb-space-6">
          Verify your residency to start posting listings.
        </p>

        <div className="space-y-space-4">
          <Input label="Invite Code" value={inviteCode} onChange={(e) => setInviteCode(e.target.value)} placeholder="e.g. LORENZO-2026" />
          <Input label="Unit Number" value={unitNumber} onChange={(e) => setUnitNumber(e.target.value)} placeholder="e.g. 612" />
          <Input label="Floor" type="number" value={floor} onChange={(e) => setFloor(e.target.value)} placeholder="e.g. 6" />
          <Input label="Phone (for WhatsApp)" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+1 213-555-0123" />
        </div>

        {error && <p className="text-small text-semantic-error mt-space-3">{error}</p>}

        <div className="flex gap-space-3 mt-space-6">
          <Button variant="secondary" onClick={() => setStep("role")}>Back</Button>
          <Button onClick={handleResident} disabled={submitting || !inviteCode || !unitNumber}>
            {submitting ? "Verifying..." : "Complete Registration"}
          </Button>
        </div>
      </div>
    </div>
  );
}

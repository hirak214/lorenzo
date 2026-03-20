"use client";

import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";

export default function SignInPage() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center max-w-sm">
        <h1 className="font-display text-h1 mb-space-2">Welcome</h1>
        <p className="text-body text-text-secondary mb-space-8">
          Sign in to save listings, post your own, and connect with Lorenzo residents.
        </p>
        <Button
          onClick={() => signIn("google", { callbackUrl: "/auth/register" })}
          className="w-full mb-space-3"
        >
          Continue with Google
        </Button>
        <p className="text-caption text-text-tertiary mt-space-4">
          By signing in, you agree to our community guidelines.
        </p>
      </div>
    </div>
  );
}
